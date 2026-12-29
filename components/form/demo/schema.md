## zh-CN

使用支持 [Standard Schema](https://standardschema.dev/) 的校验库，例如 Zod 或 Valibot。此示例需要安装 `zod@^4`。两次输入不一致时，`path: ['confirm']` 会将错误显示在确认邮箱字段上。修改后再次提交即可更新校验结果。

提交或整表校验时，`schema` 与字段的 `rules` 一起生效，返回值保留用户的原始输入。指定字段或使用 `dirty: true` 时只执行字段规则。没有路径的错误可在 `onFinishFailed` 的 `errorFields` 中读取。

异步校验使用开始时的 `schema`。如果表单在校验期间重新渲染，提交结果会交给最新的回调。移除 `schema` 或卸载表单后，尚未完成的提交不会触发回调。

## en-US

Use a [Standard Schema](https://standardschema.dev/) library such as Zod or Valibot. This example requires `zod@^4`. If the addresses differ, `path: ['confirm']` displays the error on the confirmation field. Submit again after editing to revalidate.

Submitting or validating the entire form runs both `schema` and field `rules` and returns the original input values. Validating named fields or using `dirty: true` runs only field rules. Issues without a path are available in `errorFields` in `onFinishFailed`.

Async validation uses the `schema` in effect when it starts. If the form re-renders during validation, the latest callbacks receive the submission result. Removing the `schema` or unmounting the form cancels pending submission callbacks.
