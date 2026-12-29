---
version: alpha
name: Ant Design
description: Ant Design v6 default light theme for enterprise applications, with design tokens and patterns for tables, forms, and dashboards.
colors:
  primary: '#1677FF'
  primary-hover: '#4096FF'
  primary-active: '#0958D9'
  primary-bg: '#E6F4FF'
  primary-bg-hover: '#BAE0FF'
  success: '#52C41A'
  warning: '#FAAD14'
  error: '#FF4D4F'
  info: '#1677FF'
  blue: '#1677FF'
  blue-7: '#0958D9'
  purple: '#722ED1'
  cyan: '#13C2C2'
  green: '#52C41A'
  magenta: '#EB2F96'
  red: '#F5222D'
  orange: '#FA8C16'
  yellow: '#FADB14'
  volcano: '#FA541C'
  geekblue: '#2F54EB'
  gold: '#FAAD14'
  lime: '#A0D911'
  surface: '#FFFFFF'
  surface-container: '#FAFAFA'
  surface-layout: '#F5F5F5'
  surface-elevated: '#FFFFFF'
  on-surface: '#1F1F1F'
  on-surface-variant: '#595959'
  on-surface-disabled: '#BFBFBF'
  outline: '#D9D9D9'
  outline-variant: '#F0F0F0'
typography:
  display-lg:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif"
    fontSize: 38px
    fontWeight: '600'
    lineHeight: 46px
  headline-lg:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif"
    fontSize: 30px
    fontWeight: '600'
    lineHeight: 38px
  headline-md:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif"
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif"
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-lg:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif"
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  title-md:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif"
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 22px
  body-lg:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif"
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif"
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif"
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 20px
  code:
    fontFamily: "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace"
    fontSize: 0.85em
    fontWeight: '400'
    lineHeight: 1.5714
rounded:
  none: 0px
  sm: 2px
  md: 4px
  DEFAULT: 6px
  lg: 8px
  xl: 16px
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  control-height-sm: 24px
  control-height: 32px
  control-height-lg: 40px
motion:
  tooltip-enter:
    duration: 100ms
    timingFunction: cubic-bezier(0.08, 0.82, 0.17, 1)
  button-state-change:
    duration: 200ms
    timingFunction: cubic-bezier(0.645, 0.045, 0.355, 1)
  dropdown-enter:
    duration: 200ms
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
  dropdown-exit:
    duration: 200ms
    timingFunction: cubic-bezier(0.755, 0.05, 0.855, 0.06)
  drawer-slide:
    duration: 300ms
    timingFunction: ease
components:
  layout:
    backgroundColor: '{colors.surface-layout}'
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '#FFFFFF'
    typography: '{typography.body-md}'
    rounded: '{rounded.DEFAULT}'
    height: '{spacing.control-height}'
    padding: 0 15px
  button-primary-hover:
    backgroundColor: '{colors.primary-hover}'
  button-primary-active:
    backgroundColor: '{colors.primary-active}'
  button-default:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.on-surface}'
    typography: '{typography.body-md}'
    rounded: '{rounded.DEFAULT}'
    height: '{spacing.control-height}'
    padding: 0 15px
  button-default-hover:
    textColor: '{colors.primary-hover}'
  button-default-active:
    textColor: '{colors.primary-active}'
  input-field:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.on-surface}'
    typography: '{typography.body-md}'
    rounded: '{rounded.DEFAULT}'
    height: '{spacing.control-height}'
    padding: 4px 11px
  input-field-focus:
    backgroundColor: '{colors.surface}'
  input-placeholder:
    textColor: '{colors.on-surface-disabled}'
  select-field:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.on-surface}'
    typography: '{typography.body-md}'
    rounded: '{rounded.DEFAULT}'
    height: '{spacing.control-height}'
    padding: 4px 11px
  card:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.on-surface}'
    rounded: '{rounded.lg}'
    padding: '{spacing.lg}'
  modal:
    backgroundColor: '{colors.surface-elevated}'
    textColor: '{colors.on-surface}'
    rounded: '{rounded.lg}'
    padding: 20px 24px
  menu-item-selected:
    backgroundColor: '{colors.primary-bg}'
    textColor: '{colors.primary}'
    typography: '{typography.body-md}'
    rounded: '{rounded.lg}'
    height: 40px
  tabs-tab-active:
    textColor: '{colors.primary}'
    typography: '{typography.body-md}'
  table-header:
    backgroundColor: '{colors.surface-container}'
    textColor: '{colors.on-surface}'
    typography: '{typography.title-md}'
    padding: '{spacing.md}'
  table-cell:
    textColor: '{colors.on-surface}'
    typography: '{typography.body-md}'
    padding: '{spacing.md}'
  table-row-hover:
    backgroundColor: '{colors.surface-container}'
  table-row-selected:
    backgroundColor: '{colors.primary-bg}'
  table-row-selected-hover:
    backgroundColor: '{colors.primary-bg-hover}'
  tag:
    backgroundColor: '#F5F5F5'
    textColor: '{colors.on-surface}'
    typography: '{typography.body-sm}'
    rounded: '{rounded.md}'
    padding: 0 7px
  tooltip:
    backgroundColor: 'rgba(0, 0, 0, 0.85)'
    textColor: '#FFFFFF'
    typography: '{typography.body-md}'
    rounded: '{rounded.DEFAULT}'
    padding: 6px 8px
  dropdown-item-hover:
    backgroundColor: '#F5F5F5'
    textColor: '{colors.on-surface}'
    rounded: '{rounded.md}'
    padding: 5px 12px
  alert-success:
    backgroundColor: '#F6FFED'
    textColor: '{colors.on-surface}'
    rounded: '{rounded.lg}'
    padding: 8px 12px
  alert-warning:
    backgroundColor: '#FFFBE6'
    textColor: '{colors.on-surface}'
    rounded: '{rounded.lg}'
    padding: 8px 12px
  alert-error:
    backgroundColor: '#FFF2F0'
    textColor: '{colors.on-surface}'
    rounded: '{rounded.lg}'
    padding: 8px 12px
  alert-info:
    backgroundColor: '#E6F4FF'
    textColor: '{colors.on-surface}'
    rounded: '{rounded.lg}'
    padding: 8px 12px
  badge-status-error:
    backgroundColor: '{colors.error}'
    rounded: '{rounded.full}'
    width: 6px
    height: 6px
  badge-status-success:
    backgroundColor: '{colors.success}'
    rounded: '{rounded.full}'
    width: 6px
    height: 6px
  badge-status-warning:
    backgroundColor: '{colors.warning}'
    rounded: '{rounded.full}'
    width: 6px
    height: 6px
  badge-status-processing:
    backgroundColor: '{colors.info}'
    rounded: '{rounded.full}'
    width: 6px
    height: 6px
  tag-blue:
    backgroundColor: '#E6F4FF'
    textColor: '{colors.blue-7}'
    typography: '{typography.body-sm}'
    rounded: '{rounded.md}'
    padding: 0 7px
---

## Overview

**Ant Design v6** helps people scan records, compare values, and act on them. In the default light theme, dark text and fine dividers organize a white work area. Blue draws the eye to the current selection and the next action. Keep enough rows visible to compare records at a glance.

Apply the four [design values](https://ant.design/docs/spec/values) to the task. On an orders page, put filters above the records they affect (**Natural**), show how many orders are selected (**Certain**), name the action “Export selected orders” (**Meaningful**), and reveal advanced filters as people need them (**Growing**).

The YAML describes the default light theme using names local to this file. In an existing product, follow the application's theme, component variants, and locale.

## Colors

- **Actions and selection.** A primary Button uses `colorPrimary` (`#1677FF`), `colorPrimaryHover` (`#4096FF`) on hover, and `colorPrimaryActive` (`#0958D9`) while pressed. A default Button stays white and changes its text and border together. A selected row uses the much lighter `colorPrimaryBg` (`#E6F4FF`).
- **Text.** Use black at 88% opacity for content, 65% for secondary information, 45% for descriptions, and 25% for placeholders and disabled controls. The neutral text colors in the YAML show their appearance on white. Use the runtime alpha values on tinted surfaces.
- **Borders.** Outline fields with a 1 px `colorBorder` (`#D9D9D9`) stroke. Use the lighter `colorBorderSecondary` (`#F0F0F0`) for card edges and row dividers.
- **Status and categories.** Pair success, warning, error, and info colors with a word or icon. Use preset hues for categories such as sales channels. Keep each category's color consistent across Tags, charts, and legends.

White text on the default primary blue and blue text on the selected Menu background fall below 4.5:1. For WCAG AA normal text, check each foreground and background pair, including hover and selected states, and adjust the theme where needed.

## Typography

Use the system UI font at **14 px with a 22 px line height** for body text, field labels, and table cells. Use regular weight (400) for values and semibold (600) for column headings and titles. Reserve 12/20 px for short labels such as Tags. Inline code uses the monospace stack at 85% of the surrounding font size.

For a typical console, start with a 20/28 px page title and 16/24 px section titles. Reserve the larger heading sizes for pages that need more levels. Align amounts to the end of the column, match the header alignment, and keep currency and decimal precision consistent.

## Layout

Use an **8 px rhythm** for page layout. Start with 8 px between related controls, 16 px between a toolbar and its results, and 24 px around a work area. Component sizes use a 4 px base unit. Insets account for borders, so a field with 11 px of padding and a 1 px border places text 12 px from the edge.

Use the 24-column Grid for proportional layouts. On a sales dashboard, put the date range above the metrics it controls. Give the trend chart 16 columns and the breakdown by channel 8. Stack them at full width on a narrow screen. In a table view, wrap filters and move secondary columns into row details to keep the text readable.

## Elevation & Depth

- **Page.** `surface-layout` maps to `colorBgLayout` (`#F5F5F5`) and separates work areas.
- **Content.** `surface` maps to `colorBgContainer` (white). A default Card has a fine border, 24 px body padding, and no shadow. Keep filters and results on the same surface. Use `surface-container` (`#FAFAFA`) for table headers and hovered rows.
- **Overlays.** `colorBgElevated` is also white. Use the component's shadow to show what floats above the page. A Modal uses `boxShadow` and a 45% black mask. A Drawer casts a directional shadow along its open edge.

For a static mockup, the default popup shadow is `0 6px 16px rgba(0,0,0,0.08), 0 3px 6px -4px rgba(0,0,0,0.12), 0 9px 28px 8px rgba(0,0,0,0.05)`.

## Shapes

Use **6 px** corners for standard Buttons, Inputs, Selects, and Tooltips. Tags and Dropdown items use 4 px. Cards, Modals, Popovers, and the outer top corners of a default Table use 8 px. Keep the inside edges of adjoining controls flush.

## Motion & Micro-interaction

Give feedback on the control that changed. A Tooltip zooms in over 100 ms, a Button changes color over 200 ms, and a Drawer slides in over 300 ms. A Dropdown eases out as it opens and in as it closes. Keep keyboard focus visible throughout. Respect reduced-motion preferences and keep state changes understandable with motion disabled.

## Voice & Content Strategy

Use sentence case in English. Name the object and the outcome. “Archive 3 orders” tells people what will happen before they confirm. Use the product locale for dates, numbers, and currency.

| Situation | Message | Action |
| --- | --- | --- |
| No orders created | No orders yet | Create order |
| Filters exclude all records | No orders match these filters | Clear filters |
| Request failed | Couldn’t load orders | Retry |
| Invalid quantity | Enter a quantity of at least 1 | Keep the value and focus the field |
| Save succeeded | Order saved | Return to the updated row |

## Components

### Browse and act on orders

1. **Orient the user.** Use Menu for destinations and Tabs for views within a destination. A selected item in a light inline Menu has a pale blue fill. Default horizontal Tabs use dark labels and mark the active tab with blue text and a 2 px underline.
2. **Set the scope.** Pair the “Orders” heading with a primary “Create order” Button. Place an order search Input, a status Select, and a date range picker above the Table. Use a default Button for secondary actions. Keep at most one primary Button per action group.
3. **Make rows comparable.** Use a pale gray header, white rows, and horizontal dividers. Lead with the order number, then customer, date, status, and amount. Pair each Badge dot with status text. Keep dates and short actions on one line. Use `-` for missing values and preserve real zeroes.
4. **Show selection.** Keep selected rows blue even on hover, when the fill deepens to `#BAE0FF`. Pair the highlight with a checked checkbox and place the selection count beside bulk actions. Put Pagination below the results.
5. **Keep context.** Use a text Button for “Edit” and a Dropdown for infrequent actions. Expand a row for a few extra details. Open a Drawer for an edit that needs the list in view. Preserve filters, page, and scroll position on return.

### Enter and validate data

Group related fields in a Form with persistent labels. Match standard single-line Input, Select, and Button heights at 32 px. Small and large controls are 24 and 40 px tall. A focused outlined Input keeps its 1 px border, changes it to primary blue, and adds a 2 px outer ring. No surrounding content moves.

Show the correction beside the invalid field. Keep entered values on failure. While saving, show loading on the submit Button and prevent a second submission. Use a brief success message for a completed save and a persistent Alert for an issue that still needs attention.

### Choose an overlay

Use Tooltip for a short hint, Popover for richer related content, and Modal for a decision that must be resolved before continuing. A standard desktop Modal starts 100 px from the top unless centered. Its container has 20 px vertical and 24 px horizontal padding. The body adds no further padding by default.

### Customize the theme

Pass a [theme configuration](https://ant.design/docs/react/customize-theme) to ConfigProvider. Set seeds such as `colorPrimary` under `token` to derive related states. Use `components` for a single component or nest ConfigProvider to limit the change to part of a page.

```tsx
<ConfigProvider
  theme={{ token: { colorPrimary: '#0958D9' }, components: { Table: { cellPaddingBlock: 12 } } }}
>
  <Orders />
</ConfigProvider>
```

The `theme` export from `antd` provides `theme.defaultAlgorithm` and alternatives. For a dense dark interface, set `algorithm: [theme.darkAlgorithm, theme.compactAlgorithm]` in the configuration. Read tokens with `theme.useToken()` in React or `theme.getDesignToken(config)` outside it.

Use `App.useApp()` inside an App wrapped by ConfigProvider for feedback that inherits the theme. Configure CSS variables through `cssVar`. With `zeroRuntime`, supply prebuilt or extracted component CSS.

## Do's and Don'ts

- **Do** check a narrow viewport, long translated labels, keyboard focus, and a selected row under the pointer.
- **Do** keep the existing table visible during a refresh when its data is still useful. Mark the results as loading.
- **Don't** turn every field or metric into a separate elevated Card. Group related values with alignment and spacing.
- **Don't** hide essential instructions in a Tooltip or use a colored dot as the only status indicator.
- **Don't** show an empty list while a request is pending or after it fails. Give each state its own feedback.
