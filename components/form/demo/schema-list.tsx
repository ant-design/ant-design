import React from 'react';
import { Button, Flex, Form, Input, message } from 'antd';
import { z } from 'zod';

const schema = z.object({
  members: z
    .array(z.object({ email: z.email('Enter a valid email address') }))
    .min(1, 'Add at least one member')
    .superRefine((members, ctx) => {
      const seen = new Set<string>();
      members.forEach(({ email }, index) => {
        const address = email.toLowerCase();
        if (seen.has(address)) {
          ctx.addIssue({ code: 'custom', path: [index, 'email'], message: 'Duplicate email' });
        }
        seen.add(address);
      });
    }),
});

const App: React.FC = () => {
  const [messageApi, contextHolder] = message.useMessage();

  return (
    <Form
      name="schema-list"
      style={{ maxWidth: 440 }}
      schema={schema}
      initialValues={{ members: [{ email: 'alex@example.com' }, { email: 'Alex@example.com' }] }}
      onFinish={() => messageApi.success('Ready to send invitations')}
    >
      {contextHolder}
      <Form.List name="members">
        {(fields, { add, remove }, { errors }) => (
          <>
            {fields.map(({ key, name }) => (
              <Flex key={key} gap="small" align="start">
                <Form.Item name={[name, 'email']} style={{ flex: 1 }}>
                  <Input aria-label={`Member ${name + 1} email`} placeholder="Email address" />
                </Form.Item>
                <Button onClick={() => remove(name)}>Remove</Button>
              </Flex>
            ))}
            <Form.Item>
              <Button type="dashed" block onClick={() => add({ email: '' })}>
                Add member
              </Button>
              <Form.ErrorList errors={errors} />
            </Form.Item>
          </>
        )}
      </Form.List>
      <Button type="primary" htmlType="submit">
        Check invitations
      </Button>
    </Form>
  );
};

export default App;
