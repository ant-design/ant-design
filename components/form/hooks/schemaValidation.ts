import type { FormInstance, FormProps, NamePath, ValidateErrorEntity } from '@rc-component/form';
import type { StandardSchemaV1 } from '@standard-schema/spec';

import { isPlainObject } from '../../_util/is';

type ValidateOptions = Parameters<FormInstance['validateFields']>[1];

export default function createSchemaValidation(form: FormInstance) {
  let sequence = 0;
  let schema: StandardSchemaV1 | undefined;
  let onFinishFailed: FormProps['onFinishFailed'];
  let onFinish: FormProps['onFinish'];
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

  async function validate(current: StandardSchemaV1, options?: ValidateOptions) {
    const request = ++sequence;
    const store = form.getFieldsValue(true);
    const values = form.getFieldsValue();
    if (!options?.validateOnly) {
      clear();
    }
    const [issues, failure] = await Promise.all([
      getIssues(current, values),
      form.validateFields(options).then(
        () => null,
        (error: ValidateErrorEntity) => error,
      ),
    ]);
    if (
      failure?.outOfDate ||
      request !== sequence ||
      store !== form.getFieldsValue(true) ||
      current !== schema
    ) {
      const stale = { values, errorFields: [], outOfDate: true };
      return Promise.reject(stale);
    }
    if (!issues?.length && !failure) {
      return values;
    }
    const fields = new Map(
      failure?.errorFields.map((field) => [JSON.stringify(field.name), field]),
    );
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
        displayed.set(errors, displayed.get(previous) ?? previous);
      }
    }
    const errorFields = Array.from(fields.values());
    if (!options?.validateOnly && displayed.size) {
      form.setFields(errorFields.filter(({ errors }) => displayed.has(errors)));
    }
    const error = { message: errorFields[0].errors[0], values, errorFields, outOfDate: false };
    return Promise.reject(error);
  }

  return {
    configure(next?: StandardSchemaV1, failure?: typeof onFinishFailed, success?: typeof onFinish) {
      schema = next;
      onFinishFailed = failure;
      onFinish = success;
      if (!schema) {
        clear();
      }
    },
    validateFields(names?: NamePath[] | ValidateOptions, options?: ValidateOptions) {
      if (Array.isArray(names)) {
        sequence += 1;
        return form.validateFields(names, options);
      }
      const config = names ?? options;
      if (!schema || config?.dirty) {
        sequence += 1;
        return form.validateFields(config);
      }
      return validate(schema, config);
    },
    submit() {
      if (!schema) {
        form.submit();
        return;
      }
      validate(schema).then(onFinish, onFinishFailed);
    },
  };
}
