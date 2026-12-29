## zh-CN

使用支持 [Standard Schema](https://standardschema.dev/) 的校验库，例如 Zod 或 Valibot。下例将两次输入不一致的错误显示在确认邮箱字段上。

提交或整表校验时，`schema` 与字段的 `rules` 一起生效，返回值保留用户的原始输入。指定字段或使用 `dirty: true` 时只执行字段规则。没有路径的错误可在 `onFinishFailed` 的 `errorFields` 中读取。

## en-US

Use a [Standard Schema](https://standardschema.dev/) library such as Zod or Valibot. This example displays a mismatch on the confirmation field.

Submitting or validating the entire form runs both `schema` and field `rules` and returns the original input values. Validating named fields or using `dirty: true` runs only field rules. Issues without a path are available in `errorFields` in `onFinishFailed`.
