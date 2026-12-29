## zh-CN

拖动右下角改变容器宽度。设置 `responsiveMode="container"` 后，`Row` 的间距、对齐方式和 `Col` 的响应式属性都按当前行与父元素中较小的内容宽度切换。每个嵌套的 `Row` 可独立选择响应模式。

容器模式下，`Row` 和 `Col` 共用 `screenSM`、`screenMD` 等断点。视口模式下，`Col` 的媒体查询使用 `screenSMMin`、`screenMDMin` 等最小宽度。

## en-US

Drag the bottom-right corner to resize the container. With `responsiveMode="container"`, gutters, alignment and column settings follow the smaller of the row's and its parent's content widths. Each nested `Row` can choose its own mode.

In container mode, `Row` and `Col` share breakpoints such as `screenSM` and `screenMD`. In screen mode, `Col` media queries use minimum widths such as `screenSMMin` and `screenMDMin`.
