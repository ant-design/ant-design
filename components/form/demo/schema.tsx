import React, { useState } from 'react';
import { Alert, Button, Flex, Form, Input, Radio } from 'antd';
import type { AlertProps, FormProps } from 'antd';
import { z } from 'zod';

const capacity = { Oak: 2, Maple: 6 };

const booking = z
  .object({
    title: z.string(),
    room: z.enum(['Oak', 'Maple']),
    time: z.string(),
    members: z
      .array(z.object({ email: z.email('Enter a valid email address') }))
      .min(1, 'Add at least one attendee'),
  })
  .superRefine(({ room, members }, ctx) => {
    if (members.length > capacity[room]) {
      ctx.addIssue({
        code: 'custom',
        path: ['room'],
        message: `${room} seats up to ${capacity[room]} people`,
      });
    }

    const seen = new Set<string>();
    members.forEach(({ email }, index) => {
      const address = email.toLowerCase();
      if (seen.has(address)) {
        ctx.addIssue({
          code: 'custom',
          path: ['members', index, 'email'],
          message: 'Duplicate email',
        });
      }
      seen.add(address);
    });
  });

type Booking = z.infer<typeof booking>;

// Extend the local schema with an availability check.
const schema: FormProps<Booking>['schema'] = {
  '~standard': {
    version: 1,
    vendor: 'booking',
    async validate(value) {
      const result = booking.safeParse(value);
      if (!result.success) {
        return { issues: result.error.issues };
      }

      const { room, time } = result.data;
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
      name="schema"
      layout="vertical"
      style={{ maxWidth: 480 }}
      initialValues={{
        title: 'Design review',
        room: 'Oak',
        time: '10:00',
        members: [{ email: 'alex@example.com' }, { email: 'sam@example.com' }],
      }}
      schema={schema}
      onSubmitCapture={() => setChecking(true)}
      onValuesChange={() => setResult(undefined)}
      onReset={() => setResult(undefined)}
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
      <Flex gap="middle" wrap>
        <Form.Item name="room" label="Room">
          <Radio.Group>
            {Object.entries(capacity).map(([room, seats]) => (
              <Radio.Button key={room} value={room}>
                {room} ({seats})
              </Radio.Button>
            ))}
          </Radio.Group>
        </Form.Item>
        <Form.Item name="time" label="Time">
          <Radio.Group options={['10:00', '11:00', '14:00']} optionType="button" />
        </Form.Item>
      </Flex>
      <Form.List name="members">
        {(fields, { add, remove }, { errors }) => (
          <Form.Item label="Attendees">
            {fields.map(({ key, name }) => (
              <Flex key={key} gap="small" align="start">
                <Form.Item name={[name, 'email']} style={{ flex: 1, minWidth: 0 }}>
                  <Input aria-label={`Attendee ${name + 1} email`} placeholder="Attendee email" />
                </Form.Item>
                <Button aria-label={`Remove attendee ${name + 1}`} onClick={() => remove(name)}>
                  Remove
                </Button>
              </Flex>
            ))}
            <Button type="dashed" block onClick={() => add({ email: '' })}>
              Add attendee
            </Button>
            <Form.ErrorList errors={errors} />
          </Form.Item>
        )}
      </Form.List>
      {result && (
        <Form.Item>
          <Alert showIcon {...result} />
        </Form.Item>
      )}
      <Flex gap="small">
        <Button type="primary" htmlType="submit" loading={checking}>
          Check availability
        </Button>
        <Button htmlType="reset">Reset</Button>
      </Flex>
    </Form>
  );
};

export default App;
