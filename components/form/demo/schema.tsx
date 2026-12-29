import React from 'react';
import { Button, Form, Input } from 'antd';
import { z } from 'zod';

const schema = z
  .object({
    email: z.email('Enter a valid email address'),
    confirm: z.string(),
  })
  .refine(({ email, confirm }) => email === confirm, {
    path: ['confirm'],
    message: 'Email addresses do not match',
  });

const App: React.FC = () => (
  <Form
    name="schema"
    layout="vertical"
    style={{ maxWidth: 400 }}
    initialValues={{ email: '', confirm: '' }}
    schema={schema}
    onFinish={console.log}
  >
    <Form.Item name="email" label="Email">
      <Input />
    </Form.Item>
    <Form.Item name="confirm" label="Confirm email">
      <Input />
    </Form.Item>
    <Button type="primary" htmlType="submit">
      Submit
    </Button>
  </Form>
);

export default App;
