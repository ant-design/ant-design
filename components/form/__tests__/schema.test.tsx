import React from 'react';
import { z } from 'zod';

import Form from '..';
import type { FormInstance, FormProps } from '..';
import { act, fireEvent, render, renderHook, waitFor } from '../../../tests/utils';

describe('Form schema', () => {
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
    const renderForm = (enabled: boolean) => (
      <Form form={form} schema={enabled ? schema : undefined} initialValues={{ code: '' }}>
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
    });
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
    let resolve!: () => void;
    const validator = jest.fn(
      () =>
        new Promise<void>((done) => {
          resolve = done;
        }),
    );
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

  it('ignores stale async results and clears errors on successful revalidation', async () => {
    let resolve!: () => void;
    const pending = new Promise<void>((done) => {
      resolve = done;
    });
    const invalid = { issues: [{ path: [{ key: 'code' }], message: 'Invalid' }] };
    const validate = jest
      .fn()
      .mockReturnValueOnce(pending.then(() => invalid))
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
