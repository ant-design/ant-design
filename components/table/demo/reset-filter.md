## zh-CN

使用受控属性对筛选和排序状态进行控制。

点击复制图标时，通过 `ref.getCurrentDataSource()` 按当前排序复制符合筛选条件的姓名。仅复制当前页时，传入 `{ currentPage: true }`。

> 1. columns 中定义了 filteredValue 和 sortOrder 属性即视为受控模式。
> 2. 只支持同时对一列进行排序，请保证只有一列的 sortOrder 属性是生效的。
> 3. 务必指定 `column.key`。

## en-US

Control filters and sorters by `filteredValue` and `sortOrder`.

Click the copy icon to copy the filtered names in their current order using `ref.getCurrentDataSource()`. Pass `{ currentPage: true }` to copy only the current page.

> 1. Defining `filteredValue` or `sortOrder` means that it is in the controlled mode.
> 2. Make sure `sortOrder` is assigned for only one column.
> 3. `column.key` is required.
