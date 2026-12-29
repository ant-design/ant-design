## zh-CN

字段的 `rules` 检查会议主题是否为空，`schema` 同时检查会议室和时段。示例通过 Standard Schema 接口模拟异步查询。Oak 的 10:00 已被预订，换个时间再试。

预约冲突不属于单个字段。用 `onFinishFailed` 读取路径为空的错误，在表单中统一展示。等待结果时切换时段，旧结果会标记为 `outOfDate`，不会显示在新选择上。

## en-US

Field `rules` require a meeting title. Use the Standard Schema interface to connect a booking service. This example simulates a delayed response. Oak is booked at 10:00. Try a different time.

The conflict applies to the whole booking. Read the issue with an empty path in `onFinishFailed` and show it in an alert. Change the time during the check to see how `outOfDate` prevents an old result from appearing for the new selection.
