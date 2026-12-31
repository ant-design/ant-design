import type { FormInstance, FormProps, NamePath, ValidateErrorEntity } from '@rc-component/form';
import { isEqual } from '@rc-component/util';
import type { StandardSchemaV1 } from '@standard-schema/spec';

import { isPlainObject } from '../../_util/is';
import { noop } from '../../_util/warning';

type ValidateOptions = Parameters<FormInstance['validateFields']>[1];

interface SchemaConfig {
  schema: StandardSchemaV1;
  onFinish: NonNullable<FormProps['onFinish']>;
  onFinishFailed: NonNullable<FormProps['onFinishFailed']>;
}

export default function createSchemaValidation(form: FormInstance) {
  let sequence = 0;
  let active: SchemaConfig | undefined;
  const displayed = new Map<string[], string[]>();

  function clear() {
    if (!displayed.size) {
      return;
    }
    // Restore only our own messages, even if Form.List moved the field.
    const stale = form
      .getFieldsError()
      .filter(({ errors }) => displayed.has(errors))
      .map(({ name, errors }) => ({ name, errors: displayed.get(errors) }));
    displayed.clear();
    if (stale.length) {
      form.setFields(stale);
    }
  }

  async function getIssues(current: StandardSchemaV1, values: unknown) {
    try {
      return (await current['~standard'].validate(values)).issues;
    } catch (error) {
      return [{ path: [], message: error instanceof Error ? error.message : String(error) }];
    }
  }

  async function validate(current: SchemaConfig, options?: ValidateOptions) {
    const request = ++sequence;
    const store = form.getFieldsValue(true);
    const values = form.getFieldsValue();
    if (!options?.validateOnly) {
      clear();
    }
    const { schema } = current;
    const schemaResult = getIssues(schema, values);
    const ruleResult = form.validateFields(options).then(
      () => null,
      (error: ValidateErrorEntity) => error,
    );
    // Rules clear their own errors synchronously. Preserve other fields' existing errors.
    const initialFields = form.getFieldsError();
    const initialErrors = new Map(
      initialFields.map(({ name, errors }) => [JSON.stringify(name), errors]),
    );
    const [issues, failure] = await Promise.all([schemaResult, ruleResult]);
    // A parent can recreate an inline schema during field validation. Check its result once.
    const latest = current.schema;
    const isStale = () =>
      failure?.outOfDate ||
      request !== sequence ||
      current !== active ||
      store !== form.getFieldsValue(true);
    const changed =
      schema !== latest && !isStale() && !isEqual(issues, await getIssues(latest, values));
    const fields = new Map(
      failure?.errorFields.map((field) => [JSON.stringify(field.name), field]),
    );
    const currentFields = form.getFieldsError();
    if (
      isStale() ||
      changed ||
      latest !== current.schema ||
      // Preserved fields can mount or unmount without changing the store.
      currentFields.length !== initialFields.length ||
      // A blur rule or setFields can supersede this submission without changing a value.
      (!options?.validateOnly && form.isFieldsValidating()) ||
      currentFields.some(({ name, errors }) => {
        const key = JSON.stringify(name);
        return (
          !initialErrors.has(key) ||
          (!options?.validateOnly &&
            !isEqual(errors, fields.get(key)?.errors ?? initialErrors.get(key)))
        );
      })
    ) {
      const stale = { values, errorFields: [], outOfDate: true };
      return Promise.reject(stale);
    }
    if (!issues && !failure) {
      return values;
    }
    for (const issue of issues ?? []) {
      const name = (issue.path ?? []).map((segment) => {
        const key = isPlainObject(segment) ? segment.key : segment;
        return typeof key === 'symbol' ? String(key) : key;
      });
      const key = JSON.stringify(name);
      const previous = fields.get(key)?.errors ?? [];
      const errors = previous.concat(issue.message);
      fields.set(key, { name, errors });
      if (!options?.validateOnly && name.length) {
        displayed.set(errors, displayed.get(previous) ?? form.getFieldError(name));
      }
    }
    const errorFields = Array.from(fields.values());
    if (!options?.validateOnly && displayed.size) {
      form.setFields(errorFields.filter(({ errors }) => displayed.has(errors)));
    }
    const error = { message: errorFields[0]?.errors[0], values, errorFields, outOfDate: false };
    return Promise.reject(error);
  }

  return {
    clear,
    configure(next?: SchemaConfig) {
      // Keep the binding live across rerenders, but detach pending submissions on unmount.
      active = next && Object.assign(active ?? {}, next);
    },
    validateFields(names?: NamePath[] | ValidateOptions, options?: ValidateOptions) {
      if (Array.isArray(names) || (!active && names === undefined)) {
        sequence += 1;
        return form.validateFields(names, options);
      }
      const config = names ?? options;
      if (!active || config?.dirty) {
        sequence += 1;
        return form.validateFields(config);
      }
      const result = validate(active, config);
      // Like rc-form, expose the rejection to callers without requiring them to await it.
      result.catch(noop);
      return result;
    },
    submit() {
      const current = active;
      if (!current) {
        form.submit();
        return;
      }
      validate(current).then(
        (values) => {
          if (active === current) {
            try {
              current.onFinish(values);
            } catch (error) {
              console.error(error);
            }
          }
        },
        (error) => {
          if (active === current) {
            current.onFinishFailed(error);
          }
        },
      );
    },
  };
}
