---
category: Components
group: Data Entry
title: Checkbox
description: Collect user's choices.
cover: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*DzgiRbW3khIAAAAAAAAAAAAADrJ8AQ/original
coverDark: https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*G3MjTYXL6AIAAAAAAAAAAAAADrJ8AQ/original
demo:
  cols: 2
---

## When To Use

- Used for selecting multiple values from several options.
- If you use only one checkbox, it is the same as using Switch to toggle between two states. The difference is that Switch will trigger the state change directly, but Checkbox just marks the state as changed and this needs to be submitted.

## Examples

<!-- prettier-ignore -->
<code src="./demo/basic.tsx">Basic</code>
<code src="./demo/disabled.tsx">Disabled</code>
<code src="./demo/controller.tsx">Controlled Checkbox</code>
<code src="./demo/group.tsx">Checkbox Group</code>
<code src="./demo/check-all.tsx">Check all</code>
<code src="./demo/layout.tsx">Use with Grid</code>
<code src="./demo/style-class.tsx" version="6.0.0">Custom semantic dom styling</code>
<code src="./demo/debug-line.tsx" debug>Same line</code>
<code src="./demo/debug-disable-popover.tsx" debug>Disabled to show Tooltip</code>
<code src="./demo/debug-group-width.tsx" debug>Group same width</code>
<code src="./demo/custom-line-width.tsx" debug>customize lineWidth</code>

## API

Common props ref：[Common props](/docs/react/common-props)

#### Checkbox

| Property | Description | Type | Default | Version | [Global Config](/components/config-provider#component-config) |
| --- | --- | --- | --- | --- | --- |
| checked | Specifies whether the checkbox is selected | boolean | false |  | × |
| classNames | Customize class for each semantic structure inside the component. Supports object or function. | Record<[SemanticDOM](#semantic-dom), string> \| (info: { props })=> Record<[SemanticDOM](#semantic-dom), string> | - |  | 6.0.0 |
| defaultChecked | Specifies the initial state: whether or not the checkbox is selected | boolean | false |  | × |
| disabled | If disable checkbox | boolean | false |  | × |
| indeterminate | The indeterminate checked state of checkbox | boolean | false |  | × |
| onChange | The callback function that is triggered when the state changes | (e: CheckboxChangeEvent) => void | - |  | × |
| onBlur | Called when leaving the component | function() | - |  | × |
| onFocus | Called when entering the component | function() | - |  | × |
| styles | Customize inline style for each semantic structure inside the component. Supports object or function. | Record<[SemanticDOM](#semantic-dom), CSSProperties> \| (info: { props })=> Record<[SemanticDOM](#semantic-dom), CSSProperties> | - |  | 6.0.0 |

#### Checkbox.Group

| Property | Description | Type | Default | Version |
| --- | --- | --- | --- | --- |
| classNames | Customize class for each semantic structure inside the component. Supports object or function. | Record<[SemanticDOM](#semantic-group), string> \| (info: { props })=> Record<[SemanticDOM](#semantic-group), string> | - | 6.7.0 |
| defaultValue | Default selected value | (string \| number \| boolean)\[] | \[] |  |
| disabled | If disable all checkboxes | boolean | false |  |
| name | The `name` property of all `input[type="checkbox"]` children | string | - |  |
| options | Specifies options | ([CheckboxOptionType](#option) \| string \| number)\[] | \[] |  |
| styles | Customize inline style for each semantic structure inside the component. Supports object or function. | Record<[SemanticDOM](#semantic-group), CSSProperties> \| (info: { props })=> Record<[SemanticDOM](#semantic-group), CSSProperties> | - | 6.7.0 |
| value | Used for setting the currently selected value | (string \| number \| boolean)\[] | \[] |  |
| onChange | The callback function that is triggered when the state changes | (checkedValue: T[]) => void | - |  |

##### CheckboxOptionType {#option}

| Property | Description | Type | Default | Version |
| --- | --- | --- | --- | --- |
| className | The className of the Checkbox option | `string` | - | 5.25.0 |
| disabled | Whether the Checkbox option is disabled. Follows the `disabled` of Checkbox.Group if not set | `boolean` | - | - |
| id | The `id` attribute of the Checkbox option | `string` | - | - |
| label | The content displayed for the Checkbox option | `React.ReactNode` | - | - |
| required | Whether the Checkbox option is required | `boolean` | false | - |
| style | The style of the Checkbox option | `React.CSSProperties` | - | - |
| title | The `title` attribute of the Checkbox option | `string` | - | - |
| value | The value of the Checkbox option | `string` \| `number` \| `boolean` | - | - |
| onChange | Callback when the checked state of the Checkbox option changes | `(e: CheckboxChangeEvent) => void` | - | - |

### Methods

#### Checkbox

| Name          | Description                                      | Version |
| ------------- | ------------------------------------------------ | ------- |
| blur()        | Remove focus                                     |         |
| focus()       | Get focus                                        |         |
| input         | Returns the native input element of the Checkbox |         |
| nativeElement | Returns the DOM node of the Checkbox             | 5.17.3  |

## Semantic DOM

### Checkbox

<code src="./demo/_semantic.tsx" simplify="true"></code>

### Checkbox.Group {#semantic-group}

<code src="./demo/_semantic_group.tsx" simplify="true"></code>

## Design Token

<ComponentTokenTable component="Checkbox"></ComponentTokenTable>

## FAQ

### Why not work in Form.Item? {#faq-form-item-limitations}

Form.Item default bind value to `value` property, but Checkbox value property is `checked`. You can use `valuePropName` to change bind property.

```tsx | pure
<Form.Item name="fieldA" valuePropName="checked">
  <Checkbox />
</Form.Item>
```
