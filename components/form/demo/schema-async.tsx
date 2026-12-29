import React, { useState } from 'react';
import { Alert, Button, Form, Input, Radio } from 'antd';
import type { AlertProps, FormProps } from 'antd';

interface Booking {
  title: string;
  room: string;
  time: string;
}

const schema: FormProps<Booking>['schema'] = {
  '~standard': {
    version: 1,
    vendor: 'booking',
    async validate(value) {
      // Simulate a room availability request.
      const { room, time } = value as Booking;
      await new Promise((resolve) => setTimeout(resolve, 800));
      if (room === 'Oak' && time === '10:00') {
        return { issues: [{ message: 'Oak is booked at 10:00. Choose another room or time.' }] };
      }
      return { value };
    },
  },
};

const App: React.FC = () => {
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<AlertProps>();

  return (
    <Form<Booking>
      name="schema-async"
      layout="vertical"
      style={{ maxWidth: 440 }}
      initialValues={{ title: 'Design review', room: 'Oak', time: '10:00' }}
      schema={schema}
      onSubmitCapture={() => setChecking(true)}
      onValuesChange={() => setResult(undefined)}
      onFinish={({ room, time }) => {
        setChecking(false);
        setResult({ type: 'success', title: `${room} is available at ${time}.` });
      }}
      onFinishFailed={({ errorFields, outOfDate }) => {
        setChecking(false);
        const issue = errorFields.find(({ name }) => !name.length);
        if (!outOfDate && issue) {
          setResult({ type: 'error', title: issue.errors[0] });
        }
      }}
    >
      <Form.Item name="title" label="Meeting title" rules={[{ required: true, whitespace: true }]}>
        <Input />
      </Form.Item>
      <Form.Item name="room" label="Room">
        <Radio.Group options={['Oak', 'Maple']} optionType="button" />
      </Form.Item>
      <Form.Item name="time" label="Time">
        <Radio.Group options={['10:00', '11:00', '14:00']} optionType="button" />
      </Form.Item>
      {result && (
        <Form.Item>
          <Alert showIcon {...result} />
        </Form.Item>
      )}
      <Button type="primary" htmlType="submit" loading={checking}>
        Check availability
      </Button>
    </Form>
  );
};

export default App;
