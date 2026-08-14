# Changelog

## [2.1.5] - 2026-08

### 🐛 Bug Fixes

- **相对路径 URL 产生无意义数据集名称**：修复 tileset URL 为 `./tileset.json` 或 `../tileset.json` 等相对路径形式时，上一级路径段为 `.` 或 `..`，导致下拉框显示无意义字符的问题。现在对 `.`、`..` 及空字符串进行过滤，兜底返回 `tileset.json`。

---

## [2.1.4] - 2026-08

### ✨ Improvements

- **数据集下拉框名称优化**：改进阶段一（tileset 注册时）的名称确定规则，优先级如下：
  1. 读取 `tileset.asset.extras.title`，非空则直接使用；
  2. 否则从 URL 提取文件名；若文件名为 `tileset.json`，则取其上一级路径段作为名称（无上级路径时用域名兜底；纯相对路径且无任何斜杠时保留 `tileset.json`）。

---

## [2.1.3] - 2026-08

### 🐛 Bug Fixes

- **无场景树数据时提示文字不显示**：修复当数据集不含场景树信息时，面板体中应显示的「该数据集不含场景树信息」提示文字被 `TreeView` 的 `_scroller` 元素遮盖而不可见的问题。根本原因是 `_clearBody()` 刻意跳过保留 `_scroller`，导致其占满 `_body` 高度并将状态文字挤出可视区域。修复方式：`_clearBody()` 改为无条件清除所有子节点；`showTree()` 中已有重新挂载 `_scroller` 的逻辑，行为不受影响。

---

## [2.1.2] - 2026-08

### 🐛 Bug Fixes

- **面板调整大小后虚拟滚动不刷新**：修复手动拖拽调整场景树面板大小后，新增可视区域内的行不会自动填充的问题。在 `TreeView` 的 `_scroller` 上挂载 `ResizeObserver`，当容器尺寸变化时通过 RAF 节流触发 `_renderViewport()`，保证调整大小的同时实时补充渲染所有应显示的节点行。

---

## [2.1.1] - 2026-08

### 🐛 Bug Fixes

- **虚拟滚动勾选框状态不同步**：修复取消勾选父节点后，滚动条下方未渲染的子节点勾选框状态未同步更新的问题。`refreshVisibleRows()` 现在会先刷新 `flatList` 中**所有节点**的 `checked`/`indeterminate` 数据，再将变化应用到当前已渲染的 DOM 行，确保滚动进入视口时显示正确状态。

---

## [2.0.0] - 2025-07

### ⚠️ Breaking Changes

- **CSS 类名前缀变更**：所有 CSS 类名由 `cst-` 前缀统一更名为 `ba-cst-` 前缀，以符合 BimAngle 全局 CSS 命名规范，避免与宿主页面样式冲突。

  如果你的项目中有外部 CSS 直接引用了 `cst-*` 类名（如自定义主题覆盖），**必须同步更新**这些样式。

  完整类名对照表见 [README — CSS Class Reference](./README.md#css-class-reference--css-命名规范) 章节。

- **依赖变更**：新增依赖 `@bimangle/cesium-ui`。使用前需确保页面已加载 `cesium-ui/dist/cesium-ui.js`，或在 ESM 项目中安装该包。

- **切换按钮行为变更**：场景树的折叠/展开按钮不再作为独立浮动按钮渲染于 `viewer.container` 左上角，而是通过 `@bimangle/cesium-ui` 的工具栏机制注册为工具条中的一个按钮。按钮激活（高亮）状态与面板展开状态联动。

### Migration Guide

```html
<!-- v2: 必须先引入 cesium-ui -->
<script src="cesium-ui/dist/cesium-ui.js"></script>
<script src="cesium-scene-tree/dist/cesium-scene-tree.js"></script>
```

```javascript
// API 不变，SceneTreeMixin 内部会自动初始化 cesiumUI
SceneTreeMixin(viewer);
// 访问实例方式不变
viewer.sceneTree
```

---

## [1.0.0] - 2026-07

- 初始版本发布
- 提供场景树面板、虚拟滚动、节点可见性控制、数据集切换等功能
