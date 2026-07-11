# Changelog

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

## [1.0.0] - 2024

- 初始版本发布
- 提供场景树面板、虚拟滚动、节点可见性控制、数据集切换等功能
