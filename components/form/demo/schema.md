## zh-CN

`schema` 接受符合 [Standard Schema](https://standardschema.dev/) 规范的校验器。只需本地校验时，直接传入 Zod 或 Valibot 的 schema 即可。本例使用 `zod@^4` 校验参会名单，再模拟查询会议室是否可用。

- 直接提交，Oak 的 10:00 已被预订。改到 11:00 再提交即可通过。在查询期间切换时段，旧结果会标记为 `outOfDate`。
- 新增第三位参会人，Oak 只有两个座位，错误显示在会议室选项下。换成 Maple，再试试重复邮箱或清空名单。重复邮箱定位到对应行，列表错误由 `Form.ErrorList` 展示。
- 清空会议主题，字段的 `rules` 仍会检查必填项。没有字段路径的预约冲突由 `onFinishFailed` 统一展示。

提交或调用 `validateFields()` 时，`schema` 与字段规则并行校验，成功后返回原始输入值。指定字段或使用 `dirty: true` 时仅执行字段规则。

校验期间替换 `schema` 时，Form 会用新规则复核一次。若校验结果不同，或复核期间再次替换规则，本次结果会标记为 `outOfDate`。涉及远程请求时，建议保持 `schema` 引用稳定，避免重复请求。

## en-US

`schema` accepts a [Standard Schema](https://standardschema.dev/) validator. For local checks, pass a Zod or Valibot schema directly. This example uses `zod@^4` to validate the attendees before simulating a room availability check.

- Submit the prefilled form. Oak is booked at 10:00. Switch to 11:00 and submit again. Changing the time during a check marks the previous result as `outOfDate`.
- Add a third attendee. Oak only seats two, so the room field shows an error. Switch to Maple, then try a duplicate email or remove everyone. Duplicates appear on the affected row. `Form.ErrorList` displays the list error.
- Clear the meeting title to trigger the required field rule. The booking conflict has no field path, so `onFinishFailed` displays it in an alert.

Submitting or calling `validateFields()` runs `schema` and field rules in parallel and returns the original input values. Validating named fields or using `dirty: true` runs only field rules.

If `schema` changes during validation, Form checks the values once more against the new schema. A different result or another schema change during this check marks the submission as `outOfDate`. Keep the schema reference stable to avoid duplicate network requests.
