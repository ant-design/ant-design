## zh-CN

批量邀请成员时，点击检查按钮试试预填的两个邮箱。它们只差字母大小写，第二行会提示重复。修改或删除该行后再次检查。

在数组的 `superRefine` 中指定 `[index, 'email']`，Zod 会补全为 `['members', index, 'email']`，与 `Form.List` 中输入框的完整路径对应。删除所有成员后再检查，列表自身的错误由 `Form.ErrorList` 展示。

## en-US

Check the two prefilled addresses. They differ only in case, so the second row shows a duplicate. Edit or remove it and check again.

Set the path to `[index, 'email']` in the array's `superRefine` callback. Zod adds the `members` prefix to match the input's full path in `Form.List`. Remove all members and check again to see `Form.ErrorList` display the list-level error.
