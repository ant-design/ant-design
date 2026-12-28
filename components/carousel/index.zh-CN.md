---
category: Components
group: 数据展示
title: Carousel
subtitle: 走马灯
description: 一组轮播的区域。
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*bPMSSqbaTMkAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*a-58QpYnqOsAAAAAAAAAAAAADrJ8AQ/original
demo:
  cols: 2
---

## 何时使用 {#when-to-use}

- 当有一组平级的内容。
- 当内容空间不足时，可以用走马灯的形式进行收纳，进行轮播展现。
- 常用于一组图片或卡片轮播。

## 代码演示 {#examples}

<!-- prettier-ignore -->
<code src="./demo/basic.tsx">基本</code>
<code src="./demo/placement.tsx">位置</code>
<code src="./demo/autoplay.tsx">自动切换</code>
<code src="./demo/fade.tsx">渐显</code>
<code src="./demo/arrows.tsx" version="5.17.0">切换箭头</code>
<code src="./demo/dot-duration.tsx" version="5.24.0">进度条</code>
<code src="./demo/component-token.tsx" debug>组件 Token</code>

## API

通用属性参考：[通用属性](/docs/react/common-props)

| 参数 | 说明 | 类型 | 默认值 | 版本 | [全局配置](/components/config-provider#component-config) |
| --- | --- | --- | --- | --- | --- |
| arrows | 是否显示箭头 | boolean | false | 5.17.0 | × |
| autoplay | 是否自动切换，如果为 object 可以指定 `dotDuration` 来展示指示点进度条 | boolean \| { dotDuration?: boolean } | false | dotDuration: 5.24.0 | × |
| autoplaySpeed | 自动切换的间隔（毫秒） | number | 3000 |  | × |
| adaptiveHeight | 高度自适应 | boolean | false |  | × |
| dotPlacement | 面板指示点位置，可选 `top` `bottom` `start` `end` | string | `bottom` |  | × |
| ~~dotPosition~~ | 面板指示点位置，可选 `top` `bottom` `left` `right` `start` `end`，请使用 `dotPlacement` 替换 | string | `bottom` |  | × |
| dots | 是否显示面板指示点，如果为 `object` 则可以指定 `dotsClass` | boolean \| { className?: string } | true |  | × |
| draggable | 是否启用拖拽切换 | boolean | false |  | × |
| fade | 使用渐变切换动效 | boolean | false |  | × |
| infinite | 是否无限循环切换（实现方式是复制两份 children 元素，如果子元素有副作用则可能会引发 bug） | boolean | true |  | × |
| speed | 切换动效的时间（毫秒） | number | 500 |  | × |
| easing | 动画效果 | string | `linear` |  | × |
| effect | 动画效果函数 | `scrollx` \| `fade` | `scrollx` |  | × |
| afterChange | 切换面板的回调 | (current: number) => void | - |  | × |
| beforeChange | 切换面板的回调 | (current: number, next: number) => void | - |  | × |
| waitForAnimate | 是否等待切换动画 | boolean | false |  | × |

更多 API 可参考：<https://react-slick.neostack.com/docs/api>

<!-- keep the legacy `#methods` anchor: this section was "Methods" (zh: 方法 {#methods}) before #60424 -->

<a id="methods"></a>

## Ref

| 名称 | 描述 | 类型 | 版本 |
| --- | --- | --- | --- |
| goTo(slideNumber, dontAnimate) | 切换到指定面板, dontAnimate = true 时，不使用动画 | (slide: number, dontAnimate?: boolean) |  |
| next() | 切换到下一面板 | - |  |
| prev() | 切换到上一面板 | - |  |
| autoPlay(playType) | 重新启动自动播放计时器。不传 `playType` 时会无条件重启，传入指定类型（`update`、`leave` 或 `blur`）时仅在当前自动播放状态允许恢复时才重启 | (playType?: 'update' \| 'leave' \| 'blur') | - |
| nativeElement | 返回 Carousel 的 DOM 节点 | HTMLDivElement |  |

## 主题变量（Design Token）{#design-token}

<ComponentTokenTable component="Carousel"></ComponentTokenTable>

## FAQ

### 如何自定义箭头？ {#faq-add-custom-arrows}

可参考 [#12479](https://github.com/ant-design/ant-design/issues/12479)。
