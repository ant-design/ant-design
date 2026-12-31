import React from 'react';
import { z } from 'zod';

import Form from '..';
import type { FormInstance, FormProps } from '..';
import { act, fireEvent, render, renderHook, waitFor } from '../../../tests/utils';

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe('Form schema', () => {
  it('keeps non-field state in a render function when resetting the form', () => {
    const [form] = renderHook(() => Form.useForm()).result.current;
    const { getByRole } = render(<Form form={form}>{() => <input type="checkbox" />}</Form>);
    fireEvent.click(getByRole('checkbox'));
    act(() => form.resetFields());
    expect(getByRole('checkbox')).toBeChecked();
  });

  it('accepts controlled field updates from validation but rejects a reset', async () => {
    const [form] = renderHook(() => Form.useForm()).result.current;
    const check = deferred<boolean>();
    const onFinish = jest.fn();
    const onFinishFailed = jest.fn();
    const Demo = ({ schema }: Pick<FormProps, 'schema'>) => {
      const [fields, setFields] = React.useState<FormProps['fields']>([
        { name: 'code', value: 'A' },
      ]);
      return (
        <Form
          form={form}
          fields={fields}
          initialValues={{ code: 'A' }}
          onFieldsChange={(_, all) => setFields([...all])}
          schema={schema}
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
        >
          <Form.Item name="code" rules={[{ required: true }]}>
            <input />
          </Form.Item>
          <button type="submit">Submit</button>
        </Form>
      );
    };
    const { getByRole, rerender, findByText } = render(
      <Demo schema={z.object({ code: z.string() })} />,
    );
    fireEvent.click(getByRole('button'));
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ code: 'A' }));
    rerender(<Demo schema={z.object({ code: z.string().refine(() => check.promise, 'Taken') })} />);
    fireEvent.click(getByRole('button'));
    await act(async () => check.resolve(false));
    expect(await findByText('Taken')).toBeInTheDocument();
    expect(onFinishFailed).toHaveBeenLastCalledWith(expect.objectContaining({ outOfDate: false }));

    const pending = deferred<boolean>();
    rerender(<Demo schema={z.object({}).refine(() => pending.promise)} />);
    fireEvent.click(getByRole('button'));
    act(() => form.resetFields());
    await act(async () => pending.resolve(true));
    expect(onFinishFailed).toHaveBeenLastCalledWith(expect.objectContaining({ outOfDate: true }));
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('reports a schema error for an empty number input with a NaN value', async () => {
    const [form] = renderHook(() => Form.useForm()).result.current;
    const { getByRole, findByText } = render(
      <Form
        form={form}
        schema={z.object({ qty: z.number('Enter a quantity') })}
        initialValues={{ qty: 1 }}
      >
        <Form.Item
          name="qty"
          getValueFromEvent={(event) => event.target.valueAsNumber}
          getValueProps={(value) => ({ value: Number.isNaN(value) ? '' : value })}
        >
          <input type="number" />
        </Form.Item>
      </Form>,
    );
    fireEvent.change(getByRole('spinbutton'), { target: { value: '' } });
    await act(async () => form.submit());
    expect(await findByText('Enter a quantity')).toBeInTheDocument();
  });

  it('accepts forms created before schema support when no schema is provided', async () => {
    const [form] = renderHook(() => Form.useForm()).result.current;
    Reflect.deleteProperty(form.__INTERNAL__, 'schemaValidation');
    const onFinish = jest.fn();
    render(<Form form={form} onFinish={onFinish} />);
    await act(async () => form.submit());
    expect(onFinish).toHaveBeenCalledWith({});
    expect(() => render(<Form form={form} schema={z.object({})} />)).toThrow(
      'Use a form instance that supports schema validation',
    );
  });

  it('shows schema errors and updated values with a render function', async () => {
    const [form] = renderHook(() => Form.useForm()).result.current;
    const schema = z.object({ code: z.string().min(2, 'Too short') });
    const demo = (enabled: boolean) => (
      <Form form={form} schema={enabled ? schema : undefined} initialValues={{ code: 'A' }}>
        {({ code }) => (
          <Form.Item name="code" label={`Code: ${code}`} preserve={false}>
            <input />
          </Form.Item>
        )}
      </Form>
    );
    const { findByText, getByRole, getByText, rerender } = render(demo(true));
    void form.validateFields();
    expect(await findByText('Too short')).toBeInTheDocument();
    fireEvent.change(getByRole('textbox'), { target: { value: 'ABC' } });
    expect(getByText('Code: ABC')).toBeInTheDocument();
    await act(async () => {
      await expect(form.validateFields()).resolves.toEqual({ code: 'ABC' });
    });
    expect(form.getFieldError('code')).toEqual([]);
    rerender(demo(false));
    expect(getByRole('textbox')).toHaveValue('ABC');
  });

  it('reports errors thrown by submit callbacks without treating them as validation failures', async () => {
    const error = new Error('Failed to save');
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    const onFinishFailed = jest.fn();
    const [form] = renderHook(() => Form.useForm()).result.current;
    render(
      <Form
        form={form}
        schema={z.object({})}
        onFinish={() => {
          throw error;
        }}
        onFinishFailed={onFinishFailed}
      />,
    );
    await act(async () => form.submit());
    expect(log).toHaveBeenCalledWith(error);
    expect(onFinishFailed).not.toHaveBeenCalled();
    log.mockRestore();
  });

  it.each(['ref', 'layout effect'])('validates a submission from a %s on mount', async (source) => {
    const onFinish = jest.fn();
    const onFinishFailed = jest.fn();
    const Submit = () => {
      const form = Form.useFormInstance();
      React.useLayoutEffect(form.submit, [form]);
      return null;
    };
    render(
      <Form
        ref={source === 'ref' ? (form) => form?.submit() : undefined}
        schema={z.object({ code: z.string().min(2, 'Too short') })}
        initialValues={{ code: 'A' }}
        onFinish={onFinish}
        onFinishFailed={onFinishFailed}
      >
        <Form.Item name="code">
          <input />
        </Form.Item>
        {source === 'layout effect' && <Submit />}
      </Form>,
    );
    await waitFor(() =>
      expect(onFinishFailed).toHaveBeenCalledWith(
        expect.objectContaining({ errorFields: [{ name: ['code'], errors: ['Too short'] }] }),
      ),
    );
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('does not submit when a replacement schema rejects the pending values', async () => {
    const check = deferred<boolean>();
    const onFinish = jest.fn();
    const onFinishFailed = jest.fn();
    const [form] = renderHook(() => Form.useForm()).result.current;
    const demo = (schema: FormProps['schema']) => (
      <Form
        form={form}
        initialValues={{ code: 'A' }}
        schema={schema}
        onFinish={onFinish}
        onFinishFailed={onFinishFailed}
      >
        <Form.Item name="code">
          <input />
        </Form.Item>
      </Form>
    );
    const { rerender } = render(demo(z.object({}).refine(() => check.promise)));
    form.submit();
    rerender(demo(z.object({ code: z.literal('B') })));
    await act(async () => check.resolve(true));
    expect(onFinish).not.toHaveBeenCalled();
    expect(onFinishFailed).toHaveBeenCalledWith(expect.objectContaining({ outOfDate: true }));
  });

  it('accepts equivalent inline schemas when field validation rerenders the parent', async () => {
    const onFinish = jest.fn();
    const Demo = () => {
      const [form] = Form.useForm();
      const [validating, setValidating] = React.useState(false);
      return (
        <Form
          form={form}
          schema={z.object({ code: z.string().min(2) })}
          initialValues={{ code: 'valid' }}
          onFieldsChange={() => setValidating(form.isFieldsValidating())}
          onFinish={onFinish}
        >
          <Form.Item name="code" rules={[{ required: true }]}>
            <input />
          </Form.Item>
          <button type="submit" disabled={validating}>
            Submit
          </button>
        </Form>
      );
    };
    const { getByRole } = render(<Demo />);
    fireEvent.click(getByRole('button'));
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ code: 'valid' }));
  });

  it('stops if the schema changes again during the replacement check', async () => {
    const [form] = renderHook(() => Form.useForm()).result.current;
    const check = deferred<{ value: unknown }>();
    const validate = jest.fn(() => check.promise);
    const demo = (schema: FormProps['schema']) => <Form form={form} schema={schema} />;
    const { rerender } = render(demo(z.object({})));
    const result = form.validateFields();
    rerender(demo({ '~standard': { version: 1, vendor: 'test', validate } }));
    await waitFor(() => expect(validate).toHaveBeenCalledTimes(1));
    rerender(demo(z.object({})));
    check.resolve({ value: {} });
    await expect(result).rejects.toMatchObject({ outOfDate: true });
  });

  it('uses the latest finish callbacks and provider registry and stops notifying on unmount', async () => {
    const [form] = renderHook(() => Form.useForm()).result.current;
    const schema = z.object({});
    const previous = jest.fn();
    const onFinish = jest.fn();
    const onFormFinish = jest.fn();
    const onFinishFailed = jest.fn();
    const demo = (finish: jest.Mock, provider: jest.Mock) => (
      <Form.Provider onFormFinish={provider}>
        <Form
          name="demo"
          form={form}
          schema={schema}
          onFinish={finish}
          onFinishFailed={onFinishFailed}
        />
      </Form.Provider>
    );
    const { rerender, unmount } = render(demo(previous, previous));
    form.submit();
    rerender(demo(onFinish, onFormFinish));
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({}));
    expect(onFormFinish).toHaveBeenCalledWith('demo', { forms: { demo: form }, values: {} });
    expect(previous).not.toHaveBeenCalled();
    await act(async () => {
      form.submit();
      unmount();
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinishFailed).not.toHaveBeenCalled();
  });

  it('rejects an empty issues list without reporting a successful submit', async () => {
    const [form] = renderHook(() => Form.useForm()).result.current;
    const onFinishFailed = jest.fn();
    const schema: FormProps['schema'] = {
      '~standard': { version: 1, vendor: 'test', validate: () => ({ issues: [] }) },
    };
    const { rerender } = render(<Form form={form} schema={schema} />);
    form.submit();
    rerender(<Form form={form} schema={schema} onFinishFailed={onFinishFailed} />);
    await waitFor(() =>
      expect(onFinishFailed).toHaveBeenCalledWith(
        expect.objectContaining({ errorFields: [], outOfDate: false }),
      ),
    );
  });

  it('restores server errors without replacing newer errors when removing the schema', async () => {
    const [form] = renderHook(() => Form.useForm()).result.current;
    const fields = ['first', 'second'].map((name) => (
      <Form.Item key={name} name={name}>
        <input />
      </Form.Item>
    ));
    const schema = z.object({ first: z.string(), second: z.string() });
    const { rerender } = render(
      <Form form={form} schema={schema}>
        {fields}
      </Form>,
    );
    act(() => form.setFields([{ name: 'first', errors: ['Server error'] }]));
    await act(async () => {
      await expect(form.validateFields()).rejects.toMatchObject({ outOfDate: false });
    });
    act(() => form.setFields([{ name: 'second', errors: ['New error'] }]));
    rerender(<Form form={form}>{fields}</Form>);
    expect(form.getFieldError('first')).toEqual(['Server error']);
    expect(form.getFieldError('second')).toEqual(['New error']);
  });

  it('rejects an outdated validation when a preserved field is unmounted', async () => {
    const [form] = renderHook(() => Form.useForm()).result.current;
    const schema = z.object({ code: z.string() });
    const { rerender } = render(
      <Form form={form} schema={schema} initialValues={{ code: 'A' }}>
        <Form.Item name="code">
          <input />
        </Form.Item>
      </Form>,
    );
    const validation = form.validateFields();
    rerender(<Form form={form} schema={schema} />);
    await expect(validation).rejects.toMatchObject({ outOfDate: true });
  });

  it('detects a field replacement during silent validation even when the values are preserved', async () => {
    const [form] = renderHook(() => Form.useForm()).result.current;
    const demo = (name: string) => (
      <Form form={form} schema={z.object({})} initialValues={{ a: 1, b: 1 }}>
        <Form.Item key={name} name={name}>
          <input />
        </Form.Item>
      </Form>
    );
    const { rerender } = render(demo('a'));
    const validation = form.validateFields({ validateOnly: true });
    rerender(demo('b'));
    await expect(validation).rejects.toMatchObject({ outOfDate: true });
  });

  it('validates nested fields on submit and preserves the original values for Form.Provider', async () => {
    const schema = z.object({
      users: z.array(z.object({ name: z.string().trim().min(1, 'Enter a name') })),
    });
    const onFinish = jest.fn();
    const onFinishFailed = jest.fn();
    const onFormFinish = jest.fn();
    const [sibling] = renderHook(() => Form.useForm()).result.current;
    const { container, getByRole, findByText } = render(
      <Form.Provider onFormFinish={onFormFinish}>
        <Form name="sibling" form={sibling} component={false} />
        <Form
          name="people"
          schema={schema}
          initialValues={{ users: [{ name: ' ' }] }}
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
        >
          <Form.List name="users">
            {(fields) =>
              fields.map(({ key, name }) => (
                <Form.Item key={key} name={[name, 'name']}>
                  <input />
                </Form.Item>
              ))
            }
          </Form.List>
        </Form>
      </Form.Provider>,
    );

    const form = container.querySelector('form')!;
    fireEvent.submit(form);
    expect(await findByText('Enter a name')).toBeInTheDocument();
    expect(onFinishFailed).toHaveBeenCalledWith(
      expect.objectContaining({
        errorFields: [{ name: ['users', 0, 'name'], errors: ['Enter a name'] }],
      }),
    );
    expect(onFinish).not.toHaveBeenCalled();
    expect(onFormFinish).not.toHaveBeenCalled();

    fireEvent.change(getByRole('textbox'), { target: { value: ' Ada ' } });
    fireEvent.submit(form);
    const values = { users: [{ name: ' Ada ' }] };
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith(values));
    expect(onFormFinish).toHaveBeenCalledTimes(1);
    expect(onFormFinish).toHaveBeenCalledWith('people', {
      values,
      forms: { people: expect.anything(), sibling },
    });
  });

  it('combines schema and rule errors and respects partial and silent validation', async () => {
    const [form] = renderHook(() => Form.useForm()).result.current;
    const schema = z.object({ code: z.string().min(3, 'Too short') });
    const onFinish = jest.fn();
    const renderForm = (enabled: boolean) => (
      <Form
        form={form}
        schema={enabled ? schema : undefined}
        initialValues={{ code: '' }}
        onFinish={onFinish}
      >
        <Form.Item name="code" rules={[{ required: true, message: 'Required' }]}>
          <input />
        </Form.Item>
      </Form>
    );
    const { rerender } = render(renderForm(true));
    const error = {
      errorFields: [{ name: ['code'], errors: ['Required', 'Too short'] }],
      outOfDate: false,
    };
    await expect(form.validateFields({ validateOnly: true })).rejects.toMatchObject(error);
    expect(form.getFieldError('code')).toEqual([]);
    await act(async () => {
      await expect(form.validateFields()).rejects.toMatchObject(error);
    });
    expect(form.getFieldError('code')).toEqual(['Required', 'Too short']);
    rerender(renderForm(false));
    expect(form.getFieldError('code')).toEqual(['Required']);
    rerender(renderForm(true));
    await act(async () => {
      form.setFieldValue('code', 'A');
      await expect(form.validateFields(['code'])).resolves.toEqual({ code: 'A' });
      await expect(form.validateFields({ dirty: true })).resolves.toEqual({ code: 'A' });
    });
    rerender(renderForm(false));
    await act(async () => form.submit());
    expect(onFinish).toHaveBeenCalledWith({ code: 'A' });
  });

  it('reports form-level issues and keeps field rule errors on programmatic submit', async () => {
    const ref = React.createRef<FormInstance>();
    const onFinishFailed = jest.fn();
    const schema = z.object({}).refine(() => false, 'Check the form');
    render(
      <Form ref={ref} schema={schema} onFinishFailed={onFinishFailed}>
        <Form.Item name="name" rules={[{ required: true, message: 'Required' }]}>
          <input />
        </Form.Item>
      </Form>,
    );

    ref.current!.submit();
    await waitFor(() =>
      expect(onFinishFailed).toHaveBeenCalledWith(
        expect.objectContaining({
          errorFields: [
            expect.objectContaining({ name: ['name'], errors: ['Required'] }),
            { name: [], errors: ['Check the form'] },
          ],
        }),
      ),
    );
  });

  it.each([new Error('Unavailable'), 'Unavailable'])(
    'reports a rejected schema validator as a form-level error (%p)',
    async (reason) => {
      const [form] = renderHook(() => Form.useForm()).result.current;
      const validate = jest.fn().mockRejectedValue(reason);
      render(
        <Form form={form} schema={{ '~standard': { version: 1, vendor: 'test', validate } }} />,
      );

      await expect(form.validateFields()).rejects.toMatchObject({
        errorFields: [{ name: [], errors: ['Unavailable'] }],
        outOfDate: false,
      });
    },
  );

  it('does not submit unchecked values when fields change during an async rule', async () => {
    const { promise, resolve } = deferred<void>();
    const validator = jest.fn(() => promise);
    const schema = z.object({ code: z.literal('A') });
    const [form] = renderHook(() => Form.useForm()).result.current;
    const onFinish = jest.fn();
    const onFinishFailed = jest.fn();
    const onFormFinish = jest.fn();
    render(
      <Form.Provider onFormFinish={onFormFinish}>
        <Form
          name="codes"
          form={form}
          schema={schema}
          initialValues={{ code: 'A' }}
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
        >
          <Form.Item name="code" rules={[{ validator }]}>
            <input />
          </Form.Item>
        </Form>
      </Form.Provider>,
    );
    form.submit();
    await waitFor(() => expect(validator).toHaveBeenCalled());
    await act(async () => {
      form.setFieldValue('code', 'B');
      resolve();
    });
    expect(validator).toHaveBeenCalledTimes(1);
    expect(onFinish).not.toHaveBeenCalled();
    expect(onFormFinish).not.toHaveBeenCalled();
    expect(onFinishFailed).toHaveBeenCalledWith(expect.objectContaining({ outOfDate: true }));
  });

  it.each(['pending', 'failed'])(
    'does not submit when a newer blur validation is %s',
    async (state) => {
      const [form] = renderHook(() => Form.useForm()).result.current;
      const check = deferred<boolean>();
      const blur = deferred<void>();
      const schema = z.object({}).refine(() => check.promise);
      const validator = jest
        .fn()
        .mockResolvedValueOnce(undefined)
        .mockImplementation(() =>
          state === 'failed' ? Promise.reject(new Error('Already taken')) : blur.promise,
        );
      const onFinish = jest.fn();
      const onFinishFailed = jest.fn();
      const { getByRole } = render(
        <Form form={form} schema={schema} onFinish={onFinish} onFinishFailed={onFinishFailed}>
          <Form.Item name="code" validateTrigger="onBlur" rules={[{ validator }]}>
            <input />
          </Form.Item>
        </Form>,
      );
      await act(async () => form.submit());
      await waitFor(() => expect(form.isFieldsValidating()).toBe(false));
      fireEvent.blur(getByRole('textbox'));
      await waitFor(() => expect(validator).toHaveBeenCalledTimes(2));
      if (state === 'failed') {
        await waitFor(() => expect(form.getFieldError('code')).toEqual(['Already taken']));
      }
      await act(async () => check.resolve(true));
      expect(onFinish).not.toHaveBeenCalled();
      expect(onFinishFailed).toHaveBeenCalledWith(expect.objectContaining({ outOfDate: true }));
      await act(async () => blur.resolve());
    },
  );

  it('does not replace a newer server error with an async schema issue', async () => {
    const [form] = renderHook(() => Form.useForm()).result.current;
    const check = deferred<boolean>();
    const schema = z.object({
      code: z.string().refine(() => check.promise, 'Invalid code'),
    });
    render(
      <Form form={form} schema={schema} initialValues={{ code: 'ABC' }}>
        <Form.Item name="code">
          <input />
        </Form.Item>
      </Form>,
    );
    const validation = form.validateFields();
    act(() => form.setFields([{ name: 'code', errors: ['Already taken'] }]));
    await act(async () => {
      check.resolve(false);
      await expect(validation).rejects.toMatchObject({ outOfDate: true });
    });
    expect(form.getFieldError('code')).toEqual(['Already taken']);
  });

  it('ignores stale async results and clears errors on successful revalidation', async () => {
    const { promise, resolve } = deferred<void>();
    const invalid = { issues: [{ path: [{ key: 'code' }], message: 'Invalid' }] };
    const validate = jest
      .fn()
      .mockReturnValueOnce(promise.then(() => invalid))
      .mockReturnValue(invalid);
    const schema: FormProps['schema'] = { '~standard': { version: 1, vendor: 'test', validate } };
    const ref = React.createRef<FormInstance>();
    render(
      <Form ref={ref} schema={schema} initialValues={{ code: 'A' }}>
        <Form.Item name="code">
          <input />
        </Form.Item>
      </Form>,
    );
    const form = ref.current!;
    await act(async () => {
      const first = form.validateFields();
      form.setFieldValue('code', 'B');
      resolve();
      await expect(first).rejects.toMatchObject({ outOfDate: true });
      expect(form.getFieldError('code')).toEqual([]);
      await expect(form.validateFields()).rejects.toMatchObject({ outOfDate: false });
      expect(form.getFieldError('code')).toEqual(['Invalid']);
      validate.mockResolvedValue({ value: {} });
      await expect(form.validateFields()).resolves.toEqual({ code: 'B' });
      expect(form.getFieldError('code')).toEqual([]);
    });
  });
});
