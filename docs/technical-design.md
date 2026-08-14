# cesium-scene-tree 技术设计文档

**版本**：2.1.5  
**日期**：2026-08  
**状态**：已实现

---

## 1. 架构概览

### 1.1 模块依赖关系

```
┌──────────────────────────────────────────────┐
│                 SceneTree（主类）              │
│  · 管理所有 TilesetData                      │
│  · 监听 Cesium primitives 事件               │
│  · 暴露公共 API / 协调各模块                  │
└─────────────┬──────────────┬─────────────────┘
              │              │
   ┌──────────▼──────┐  ┌───▼───────────────────┐
   │  TilesetData    │  │       PanelUI          │
   │ (per-tileset)   │  │   (悬浮面板管理)        │
   │ · db / children │  │ · 拖拽 / Resize        │
   │ · dbIdToFeatures│  │ · 折叠 / 展开          │
   │ · hiddenDbIds   │  │ · 数据集下拉            │
   │ · expandedDbIds │  └───────────┬────────────┘
   └─────────────────┘              │
                               ┌───▼─────────────────┐
                               │      TreeView        │
                               │   (虚拟滚动树视图)    │
                               │ · flatList 维护       │
                               │ · DOM 行复用池        │
                               │ · 展开/折叠/选中/缩放  │
                               └─────────────────────┘
```

### 1.2 技术选型

| 项目 | 选型 |
|------|------|
| 语言 | 纯 JavaScript（ES2022，class 语法） |
| 打包 | Rollup → IIFE（浏览器直接引用） |
| 样式 | CSS 字符串硬编码在 JS 中，`<style>` 标签动态注入 `<head>` |
| 依赖 | 仅 Cesium（peerDependency >= 1.110.0） |

---

## 2. 工程结构

```
cesium-scene-tree/
├── src/
│   └── cesium-scene-tree.js      ← 全部源码（单文件）
├── dist/
│   └── cesium-scene-tree.js      ← Rollup 产物（IIFE）
├── docs/
│   ├── requirements.md
│   └── technical-design.md
├── package.json
├── rollup.config.js
└── README.md
```

---

## 3. 类设计

### 3.1 SceneTree（主类）

**职责**：生命周期管理、Cesium 事件监听、跨模块协调。

```javascript
class SceneTree {
  // 私有字段
  _viewer              // Cesium.Viewer 引用
  _config              // 配置选项 { onNodeSelect }
  _tilesetDataMap      // Map<Cesium3DTileset, TilesetData>
  _panelUI             // PanelUI 实例
  _activeTileset       // 当前选中的 Cesium3DTileset（或 null）
  _primitiveAddedBind  // 事件处理函数引用（用于 removeEventListener）
  _primitiveRemovedBind

  constructor(viewer, options)
  destroy()                          // 清理 DOM、事件、所有 TilesetData

  // 内部方法
  _init()
  _injectCSS()                       // 注入样式到 <head>（幂等，以标记避免重复注入）
  _scanExistingPrimitives()          // 初始化时扫描已有 tileset
  _onPrimitiveAdded(primitive)
  _onPrimitiveRemoved(primitive)
  _tryAddTileset(tileset)            // 检查所有 tileset，设置 hasSceneTree 标志后注册
  _removeTileset(tileset)
  _selectTileset(tileset)            // 切换活跃 tileset（触发加载/渲染）
  _loadAndRender(tilesetData)        // fetch index.json → 渲染树
  _getTilesetBasePath(tileset)       // 提取 tileset URL 的目录部分
  _getTilesetLabel(tilesetData)      // 获取下拉显示名称
  _zoomToNode(tilesetData, dbId)     // 缩放定位
  _onNodeClick(tilesetData, dbId)    // 节点选中（自动联动 infoAccessor + 触发回调）
  _onNodeDeselect(tilesetData)       // 节点取消选中（自动清除 infoAccessor 选中状态）
  _onVisibilityToggle(tilesetData, dbId, visible)  // 显隐切换
  _processTileFeatures(tile, cb)     // 遍历 tile 内所有 feature（含 innerContents）
}
```

### 3.2 TilesetData

**职责**：存储单个 tileset 的所有运行时状态。

```javascript
class TilesetData {
  tileset          // Cesium3DTileset 引用
  label            // 下拉显示名称：优先取 asset.extras.title；否则取 URL 最后路径段（若为 tileset.json 则取上一级段或域名）；index.json 加载成功后替换为根节点名称

  // index.json 加载状态
  db               // 解析后的 db 对象（null = 未加载）
  indexLoaded      // boolean
  indexLoading     // boolean
  indexError       // string | null

  // 预计算结构（buildChildrenMap 后填充）
  children         // Map<dbId, dbId[]>

  // 树 UI 状态（跨数据集切换持久化）
  expandedDbIds    // Set<dbId>，记录用户展开过的节点
  showInfoNodes    // boolean，是否显示信息节点（默认 false）
  hasSceneTree     // boolean，tileset.asset?.extras?.engine?.info === true 时为 true

  // 显隐状态
  hiddenDbIds      // Set<dbId>

  // feature 映射（tileLoad/Unload 维护）
  dbIdToFeatures   // Map<dbId, Cesium3DTileFeature[]>

  constructor(tileset)

  buildChildrenMap()
  // 遍历 db.parentIds，构建 children Map
  // 时间复杂度：O(n)，n = 节点总数

  collectDescendants(dbId)
  // BFS 收集 dbId 的所有子孙 dbId（含自身）
  // 返回 number[]
  // 时间复杂度：O(subtreeSize)

  setVisible(dbId, visible)
  // 1. collectDescendants(dbId)
  // 2. 批量更新 hiddenDbIds Set
  // 3. 对 dbIdToFeatures 中已加载的 feature 立即设置 feature.show
  // 注：信息节点（boundingBoxes[dbId] === null）不对应任何 feature，
  //      对这类节点调用 setVisible 仅更新 hiddenDbIds，无 feature.show 操作
  // 参考实现：TilesetVisibilityControl.hide/show + _onLoadFeature 的模式

  getVisibilityState(dbId)
  // 递归计算节点的 checkbox 状态
  // 返回 { checked: boolean, indeterminate: boolean }
  // 叶节点：直接查 hiddenDbIds
  // 非叶节点：递归检查直接子节点，提前退出优化

  onFeatureLoad(feature)
  // tileLoad 时调用：读取 feature.getProperty('DbId') → 更新 dbIdToFeatures
  // 若 dbId 在 hiddenDbIds 中 → feature.show = false（即新加载 tile 自动应用当前隐藏状态）

  onFeatureUnload(feature)
  // tileUnload 时调用：从 dbIdToFeatures 中找到并移除对应 feature（使用 splice）
}
```

### 3.3 PanelUI

**职责**：悬浮面板的全部 DOM 管理（创建、拖拽、缩放、折叠/展开、下拉）。

```javascript
class PanelUI {
  _sceneTree       // SceneTree 引用
  _container       // viewer.container（挂载点）
  _isExpanded      // boolean

  // DOM 元素
  _toggleBtn       // div.cst-toggle-btn（折叠态按钮）
  _panel           // div.cst-panel（面板根元素）
  _header          // div.cst-panel-header
  _title           // span.cst-panel-title
  _closeBtn        // button.cst-panel-close
  _select          // select.cst-dataset-select
  _configBtn       // button.ba-cst-config-btn（⚙ 配置按钮）
  _configPanel     // div.ba-cst-config-panel（右侧弹出配置面板）
  _msseSlider      // input[type=range]（maximumScreenSpaceError 滑动条，1~32）
  _msseValue       // span（当前值数字显示）
  _activeTilesetData // 当前选中的 TilesetData，配置面板读写参数时使用
  _body            // div.cst-panel-body（TreeView 挂载点）
  _resizeHandle    // div.cst-resize-handle

  _treeView        // TreeView 实例（懒创建）

  constructor(sceneTree, container)

  expand()
  collapse()                          // 同时关闭配置面板
  updateDropdown(tilesetDataList, activeTilesetData)  // 存储 _activeTilesetData，刷新配置面板
  showLoading()
  showError(message)
  showTree(tilesetData)       // 通知 TreeView 渲染指定 TilesetData
  _toggleConfigPanel()        // 切换配置面板显隐（⚙ 按钮和面板 × 按钮共用）
  _onMsseChange()             // 滑动条 input 事件 → 更新 tileset.maximumScreenSpaceError
  _onMcobChange()             // 下拉框 change 事件 → 更新 tileset.maximumCacheOverflowBytes
  _updateConfigPanel()        // 从当前 tileset 读取参数值刷新控件

  _createDOM()
  _setupDrag()                // mousedown on _header → mousemove/mouseup on document
  _setupResize()              // mousedown on _resizeHandle → mousemove/mouseup on document
  _clampPosition()            // 确保面板不超出 container 边界
  _onToggleBtnClick()
  _onCloseBtnClick()
  _onSelectChange()
}
```

**DOM 树结构**：

```
viewer.container（position:relative）
  ├── div.cst-toggle-btn          ← 折叠态图标按钮（position:absolute; z-index:1000）
  └── div.cst-panel               ← 展开态面板（position:absolute; z-index:1000）
        ├── div.cst-panel-header  ← 拖拽区域（cursor:move）
        │     ├── span.cst-panel-title   "场景树"
        │     └── button.cst-panel-close "×"
        ├── div.cst-panel-toolbar
        │     ├── select.cst-dataset-select
        │     └── button.ba-cst-config-btn "⚙"
        ├── div.cst-panel-body    ← TreeView 挂载点（overflow:hidden; flex:1）
        │     └── [TreeView DOM]
        ├── div.ba-cst-config-panel ← 配置面板（position:absolute; left:100%）
        │     ├── div.ba-cst-config-panel-header
        │     │     ├── div.ba-cst-config-panel-title
        │     │     └── button.ba-cst-config-panel-close "×"
        │     ├── div.ba-cst-config-item  [maximumScreenSpaceError]
        │     │     └── [label + range slider + value span]
        │     └── div.ba-cst-config-item  [maximumCacheOverflowBytes]
        │           └── [label + select]
        └── div.cst-resize-handle ← 右下角（position:absolute; cursor:se-resize）
```

### 3.4 TreeView（虚拟滚动树）

**职责**：维护可见节点的内存列表，实现虚拟滚动渲染。

```javascript
class TreeView {
  // 常量（与 CSS 必须严格一致）
  ROW_HEIGHT = 28        // px，行高
  INDENT_WIDTH = 16      // px，每层缩进宽度
  BUFFER_ROWS = 5        // 视口外缓冲行数

  // 状态
  _container             // div.cst-panel-body（宿主容器）
  _sceneTree             // SceneTree 引用
  _tilesetData           // 当前 TilesetData
  _flatList              // VirtualNode[]，当前展开状态的有序节点列表
  _selectedDbId          // number，当前选中节点（-1 = 无）
  _rafPending            // boolean，RAF 节流标志

  // 虚拟滚动 DOM
  _scroller              // div（overflow-y:auto; width:100%; height:100%）
  _spacer                // div（height = flatList.length * ROW_HEIGHT，撑开滚动空间）
  _rowContainer          // div（position:relative; width:100%）

  // DOM 行复用
  _renderedRows          // Map<index, HTMLElement>，当前视口内已渲染的行
  _rowPool               // HTMLElement[]，回收备用行池
  _resizeObserver        // ResizeObserver，监听 _scroller 尺寸变化 → RAF 触发 _renderViewport

  constructor(container, sceneTree)

  render(tilesetData)          // 切换数据集，重建 flatList，触发全量渲染
  refreshVisibleRows()         // 刷新 flatList 中所有节点的 checkbox 数据，再将变化写入当前已渲染的 DOM 行（显隐操作后调用）

  _buildFlatList(tilesetData)  // 根据 expandedDbIds 构建初始 flatList（DFS）
  _makeVirtualNode(dbId, depth)// 构造 VirtualNode 对象
  _expandNode(index)           // 展开 flatList[index] 节点
  _collapseNode(index)         // 折叠 flatList[index] 节点（移除其后代）
  _onScroll()                  // scroll 事件 → RAF 节流 → _renderViewport
  _renderViewport()            // 核心渲染：回收旧行、渲染新行
  _getVisibleRange()           // 返回 { start, end }（需渲染的行索引范围）
  _getOrCreateRow()            // 从 _rowPool 取或新建 DOM 行
  _updateRow(el, node, index)  // 将 VirtualNode 数据写入 DOM 行元素
  _recycleRow(el)              // 将 DOM 行回收到 _rowPool
}
```

---

## 4. 核心数据结构

### 4.1 VirtualNode

```javascript
// 虚拟滚动列表中每个节点的内存表示
{
  dbId:          number,   // 节点 ID
  depth:         number,   // 缩进层级（根节点 = 0）
  name:          string,   // 显示名称（来自 db.names[dbId]，空时为 '<无名称>'）
  type:          number,   // db.types[dbId]
  hasChildren:   boolean,  // children Map 中是否有该节点的子项
  expanded:      boolean,  // 当前是否已展开（仅对 hasChildren=true 有意义）
  checked:       boolean,  // 复选框勾选状态
  indeterminate: boolean,  // 复选框半选状态
  hasBBox:       boolean,  // db.boundingBoxes[dbId] 是否非 null（决定定位按钮是否可用）
  isInfoNode:    boolean,  // hasBBox === false，即该节点及其全部子节点均无几何实体
}
```

### 4.2 flatList 语义

`flatList` 是当前展开状态下所有**可见节点**的深度优先前序有序列表：
- 只包含已展开父节点的子节点
- 折叠节点的子孙**不出现**在 flatList 中
- 当 `tilesetData.showInfoNodes === false`（默认）时，`isInfoNode === true` 的节点及其子孙**不出现**在 flatList 中；打开 `showInfoNodes` 后将信息节点插入其父节点展开地址后

```
示例树（B 折叠，C 展开）：
  A (depth:0, expanded)
    B (depth:1, collapsed)
    C (depth:1, expanded)
      D (depth:2)
      E (depth:2)
    F (depth:1, collapsed)

flatList = [ A,  B,  C,  D,  E,  F ]
index    = [ 0,  1,  2,  3,  4,  5 ]
```

**关键性质**：节点 X 的所有可见后代，在 flatList 中连续排列于 X 之后，
且其 `depth` 均大于 X 的 `depth`。折叠算法利用此性质无需查询 children Map。

---

## 5. 关键算法

### 5.1 虚拟滚动渲染

**尺寸计算**：

```
总滚动高度（spacer.style.height） = flatList.length × ROW_HEIGHT  px

rawStart   = Math.floor(scrollTop / ROW_HEIGHT)
startIndex = Math.max(0, rawStart - BUFFER_ROWS)
endIndex   = Math.min(
               flatList.length - 1,
               rawStart + Math.ceil(viewportHeight / ROW_HEIGHT) + BUFFER_ROWS
             )
```

**行定位**（绝对定位）：

```css
.cst-row {
  position: absolute;
  left: 0; right: 0;
  height: 28px;          /* = ROW_HEIGHT，必须与 JS 常量一致 */
}
/* top 由 JS 动态设置：el.style.top = index * ROW_HEIGHT + 'px' */
```

**渲染流程（`_renderViewport`）**：

```
1. 计算 { start, end } = _getVisibleRange()
2. 遍历 _renderedRows（当前在 DOM 的行）：
     若该行 index ∉ [start, end] → _recycleRow(el)，从 _renderedRows 移除
3. 遍历 [start .. end]：
     若 _renderedRows 已有该 index → 跳过（行已正确渲染）
     否则 → el = _getOrCreateRow()
             _updateRow(el, flatList[index], index)
             _rowContainer.appendChild(el)
             _renderedRows.set(index, el)
4. 更新 _spacer.style.height（flatList 长度变化时）
```

**滚动节流（RAF）**：

```javascript
_onScroll() {
  if (this._rafPending) return;
  this._rafPending = true;
  requestAnimationFrame(() => {
    this._rafPending = false;
    this._renderViewport();
  });
}
```

### 5.2 节点展开（`_expandNode(index)`）

```javascript
_expandNode(index) {
  const node = this._flatList[index];
  if (!node.hasChildren || node.expanded) return;

  node.expanded = true;
  this._tilesetData.expandedDbIds.add(node.dbId);

  // 递归构建要插入的子节点列表
  // 若子节点在 expandedDbIds 中，递归展开（恢复之前的展开状态）
  const insertNodes = [];
  const buildSubNodes = (parentDbId, depth) => {
    const childIds = this._tilesetData.children.get(parentDbId) || [];
    for (const cid of childIds) {
      const cnode = this._makeVirtualNode(cid, depth);
      insertNodes.push(cnode);
      if (cnode.hasChildren && this._tilesetData.expandedDbIds.has(cid)) {
        cnode.expanded = true;
        buildSubNodes(cid, depth + 1);
      }
    }
  };
  buildSubNodes(node.dbId, node.depth + 1);

  // 在 index+1 处批量插入
  this._flatList.splice(index + 1, 0, ...insertNodes);

  this._spacer.style.height = this._flatList.length * this.ROW_HEIGHT + 'px';
  this._renderViewport();
}
```

### 5.3 节点折叠（`_collapseNode(index)`）

```javascript
_collapseNode(index) {
  const node = this._flatList[index];
  if (!node.hasChildren || !node.expanded) return;

  node.expanded = false;
  this._tilesetData.expandedDbIds.delete(node.dbId);

  // 利用 depth 属性：连续移除 index+1 之后所有 depth > node.depth 的节点
  // 深度优先序保证这些节点都是 node 的可见后代（含多层嵌套）
  let count = 0;
  const baseDepth = node.depth;
  while (
    index + 1 + count < this._flatList.length &&
    this._flatList[index + 1 + count].depth > baseDepth
  ) {
    count++;
  }
  this._flatList.splice(index + 1, count);

  this._spacer.style.height = this._flatList.length * this.ROW_HEIGHT + 'px';
  this._renderViewport();
}
```

> **正确性说明**：flatList 采用深度优先前序排列，节点 X 的所有可见后代在
> X 之后连续排列，且 depth 均大于 X 的 depth。因此移除从 index+1 开始的、
> depth > baseDepth 的连续节点，恰好移除 X 的全部可见后代，时间复杂度 O(k)，
> k 为被移除的可见后代数量。

### 5.4 显隐级联（TilesetData）

```javascript
// BFS 收集子孙（含自身）
collectDescendants(dbId) {
  const result = [];
  const queue = [dbId];
  while (queue.length) {
    const id = queue.shift();
    result.push(id);
    const ch = this.children.get(id);
    if (ch) for (const c of ch) queue.push(c);
  }
  return result;
}

// 设置显隐
// 模式与 TilesetVisibilityControl 一致：
//   hiddenDbIds 作为持久化层，已加载 feature 立即更新 feature.show，
//   后续 tileLoad 由 onFeatureLoad 检查 hiddenDbIds 再设置。
// 信息节点（boundingBoxes[id] === null）不存在任何 feature，
// dbIdToFeatures.get(id) 返回 undefined，循环自然跳过，无需特判。
setVisible(dbId, visible) {
  const targets = this.collectDescendants(dbId);
  for (const id of targets) {
    if (visible) this.hiddenDbIds.delete(id);
    else         this.hiddenDbIds.add(id);

    const features = this.dbIdToFeatures.get(id);
    if (features) {
      for (const f of features) f.show = visible;
    }
  }
}
```

### 5.5 复选框状态计算（TilesetData）

使用**递归 + 提前退出**策略，避免全量叶节点遍历。

```javascript
getVisibilityState(dbId) {
  const ch = this.children.get(dbId);

  // 叶节点：直接查 hiddenDbIds
  if (!ch || ch.length === 0) {
    return { checked: !this.hiddenDbIds.has(dbId), indeterminate: false };
  }

  // 非叶节点：检查直接子节点状态，发现混合即提前退出
  let anyChecked = false, anyUnchecked = false;
  for (const cid of ch) {
    const s = this.getVisibilityState(cid);
    if (s.indeterminate) return { checked: false, indeterminate: true };
    if (s.checked)  anyChecked   = true;
    else            anyUnchecked = true;
    if (anyChecked && anyUnchecked) return { checked: false, indeterminate: true };
  }

  return anyUnchecked
    ? { checked: false, indeterminate: false }   // 全部隐藏
    : { checked: true,  indeterminate: false };  // 全部显示
}
```

### 5.6 初始 flatList 构建（`_buildFlatList`）

```javascript
_buildFlatList(tilesetData) {
  this._flatList = [];
  const db = tilesetData.db;
  const rootDbId = db.rootDbId;
  const showInfoNodes = tilesetData.showInfoNodes;

  // 迭代 DFS（避免大树递归栈溢出）
  // stack 存储 { dbId, depth }，逆序 push 保证先进先出顺序
  const stack = [{ dbId: rootDbId, depth: 0 }];

  while (stack.length) {
    const { dbId, depth } = stack.pop();

    // 信息节点过滤：boundingBoxes[dbId] === null 时为信息节点
    // 若 showInfoNodes 为 false（默认），跳过该节点及其全部子孙
    const isInfoNode = db.boundingBoxes[dbId] === null;
    if (isInfoNode && !showInfoNodes) continue;

    const node = this._makeVirtualNode(dbId, depth);
    this._flatList.push(node);

    if (node.hasChildren && tilesetData.expandedDbIds.has(dbId)) {
      node.expanded = true;
      const childIds = tilesetData.children.get(dbId);
      // 逆序 push，确保 DFS 顺序正确
      for (let i = childIds.length - 1; i >= 0; i--) {
        stack.push({ dbId: childIds[i], depth: depth + 1 });
      }
    }
  }
}
```

### 5.7 缩放定位

```javascript
// SceneTree._zoomToNode
_zoomToNode(tilesetData, dbId) {
  const box = tilesetData.db.boundingBoxes[dbId];
  if (!box) return;  // 信息节点，无包围盒，直接返回

  const [minX, minY, minZ, maxX, maxY, maxZ] = box;

  // boundingBoxes 坐标系取决于导出时的地理配准模式：
  //   - ECEF 模式：坐标已是 ECEF 世界坐标，变换矩阵为单位阵，乘以后结果不变
  //   - ENU 站心坐标模式：坐标为模型本地坐标，必须乘以 tileset 变换矩阵才能得到真实 ECEF 范围
  // 统一处理：先构建本地球，再乘以 tileset.root.computedTransform，即可兼容两种模式
  //   （小工具逻辑请参考 cesium-info-accessor._getFeatureBoundingSphere）
  const sphere = Cesium.BoundingSphere.fromCornerPoints(
    new Cesium.Cartesian3(minX, minY, minZ),
    new Cesium.Cartesian3(maxX, maxY, maxZ)
  );
  Cesium.BoundingSphere.transform(sphere, tilesetData.tileset.root.computedTransform, sphere);

  const camera = this._viewer.scene.camera;
  camera.flyToBoundingSphere(sphere, {
    offset: new Cesium.HeadingPitchRange(camera.heading, camera.pitch, 0)
  });
}
```

**触发方式**：
- 点击行内的 `⊙` 缩放按钮
- **双击节点名称区域**（快捷操作）

双击实现方式：`nodeName.addEventListener('dblclick', ...)` 使用 220ms 延迟 timer 将单击与双击区分开，避免双击时误触发 `_selectNode`。

### 5.8 节点选中与 cesium-info-accessor 联动

#### 5.8.1 场景树 → 属性面板（正向联动）

`SceneTree._onNodeClick` 在节点被选中时，通过 `cesium-info-accessor` **v2.0 公开 API** 联动：

```javascript
_onNodeClick(tilesetData, dbId, name) {
  const ia = this._viewer.infoAccessor;
  if (ia && typeof ia.select === 'function') {
    if (!ia._tilesets.has(tilesetData.tileset)) ia.attach(tilesetData.tileset);

    const features    = tilesetData.dbIdToFeatures.get(dbId);
    const feature     = features && features.length > 0 ? features[0] : null;
    const repFeature  = feature || tilesetData.findAnyDescendantFeature(dbId);
    const descendants = feature ? null : tilesetData.collectDescendants(dbId);

    this._suppressPickSync = true;
    try {
      ia.select(tilesetData.tileset, dbId, {
        feature, repFeature, descendants, name
      });
    } finally {
      this._suppressPickSync = false;
    }
  }
}
```

**联动策略一览**：

| 节点类型 | 是否有直接 feature | 行为 |
|---------|----------------|------|
| 叶节点（有几何体） | 有（已加载到内存） | 调 `ia.select({feature})`：高亮着色 + 属性面板 |
| 父节点/组节点 | 无 | 调 `ia.select({repFeature, descendants})`：子孙批量着色 + 属性面板 |
| 任意节点 | feature 尚未加载 | 尝试找后代 feature；若后代也无则不触发属性面板（tile 未载入时的降级） |
| 取消选中 | — | 调 `ia.clearSelection()`，清除高亮与面板 |

#### 5.8.2 Cesium 画面点选 → 场景树（反向联动）

场景树优先订阅 `infoAccessor.selectionChanged`（v2.0+ 公开事件）；若 `infoAccessor` 不可用则回退至 `viewer.selectedEntityChanged`。

**反向联动规则**：

1. **面板折叠时忽略**：若 `_panelUI._isExpanded === false`，直接返回，不做任何响应。
2. 若 `tileset` 不是当前显示的数据集，调用 `_switchDatasetAndSelect(td, dbId)`：
   - 立即显示"正在切换数据集..."（`_cstt('switching_dataset')`）；
   - 以 80 ms 为周期轮询 `tilesetData.indexLoaded`，超时上限 **60 秒**；
   - 超时后显示超时提示，不再等待；
   - 加载失败时显示错误信息。
3. 数据集就绪后调用 `_selectNodeInTree(td, dbId)` 展开路径并滚动至目标节点。

`_selectNodeInTree(tilesetData, dbId)` 执行步骤：

1. 调用 `tilesetData.getAncestors(dbId)` 获取从根到目标节点的祖先路径；
2. 对路径中所有祖先节点（不含目标节点本身）调用 `expandedDbIds.add`；
3. 若有节点被新展开，重建 `flatList` 并更新虚拟列表高度；
4. 在 `flatList` 中定位目标节点的索引，滚动视口使其居中；
5. 将该行标记为 `cst-row--selected` 并更新 `TreeView._selectedDbId`。

**防重入设计**：  
场景树在调用 `ia.select()` 前后各自切换 `_suppressPickSync = true/false`，`_onSelectionChanged` 检测该标志后直接返回，打破循环。

#### 5.8.3 i18n 多语言支持

两个包（`cesium-info-accessor` v2.0、`cesium-scene-tree`）均在模块加载时通过 `navigator.language` 检测语言（前缀 `zh` → 简体中文，否则英文），用内置字符串表替换所有用户可见文本。`cesium-info-accessor` 使用 `_iat(key)` 辅助函数，`cesium-scene-tree` 使用 `_cstt(key)` 辅助函数。



```javascript
_tryAddTileset(tileset) {
  if (this._tilesetDataMap.has(tileset)) return;

  const check = () => {
    if (this._tilesetDataMap.has(tileset)) return;

    const data = new TilesetData(tileset);
    // 所有 Cesium3DTileset 均加入管理；仅 BimAngle 数据集才有场景树
    data.hasSceneTree = tileset.asset?.extras?.engine?.info === true;

    if (data.hasSceneTree) {
      // 仅 BimAngle 数据集需要 feature 可见性管理
      const onLoad   = tile => this._processTileFeatures(tile, f => data.onFeatureLoad(f));
      const onUnload = tile => this._processTileFeatures(tile, f => data.onFeatureUnload(f));
      tileset.tileLoad.addEventListener(onLoad);
      tileset.tileUnload.addEventListener(onUnload);
      data._onLoadBind   = onLoad;
      data._onUnloadBind = onUnload;
    }

    this._tilesetDataMap.set(tileset, data);
    this._panelUI.updateDropdown(
      [...this._tilesetDataMap.values()],
      this._activeTileset ? this._tilesetDataMap.get(this._activeTileset) : null
    );

    // 首个数据集自动选中
    if (!this._activeTileset) this._selectTileset(tileset);
  };

  if (tileset.ready) {
    check();
  } else {
    // 兼容旧 API（new Cesium3DTileset({url})），等待 readyPromise
    Promise.resolve(tileset.readyPromise).then(check).catch(() => {});
  }
}
```

### 6.2 _loadAndRender 判断逻辑

```javascript
async _loadAndRender(tilesetData) {
  // 普通 3D Tiles：无场景树，直接显示提示
  if (!tilesetData.hasSceneTree) {
    this._panelUI.showStatus('该数据集不含场景树信息');
    return;
  }
  // BimAngle 数据集：正常 fetch index.json 并渲染树
  if (tilesetData.indexLoaded) { ... }
  ...
}
```

### 6.3 配置面板交互逻辑

- **打开/关闭**：`_toggleConfigPanel()` 切换 `ba-cst-config-panel--hidden` CSS 类，同时切换配置按钮的激活样式；配置面板右上角 × 按钮也调用同一方法
- **参数刷新**：每次 `updateDropdown` 调用时执行 `_updateConfigPanel()`，从 tileset 读取 `maximumScreenSpaceError`（就近取整到 1~32）和 `maximumCacheOverflowBytes`（选中最接近的预设档位）
- **实时更新**：滑动条 `input` 事件 → `_onMsseChange()`；下拉框 `change` 事件 → `_onMcobChange()`，均直接写入 tileset 属性
- **`maximumCacheOverflowBytes` 预设档位**：0.5 GB（536870912，默认）/ 1.0 GB / 2.0 GB / 不限制（Number.MAX_VALUE）
- **随面板关闭**：`collapse()` 中重置配置面板为隐藏状态

### 6.4 feature 遍历（复用 cesium-info-accessor 方案）

```javascript
_processTileFeatures(tile, callback) {
  const content = tile.content;
  const innerContents = content.innerContents;
  if (Cesium.defined(innerContents)) {
    for (const ic of innerContents) {
      for (let i = 0; i < ic.featuresLength; i++) callback(ic.getFeature(i));
    }
  } else {
    for (let i = 0; i < content.featuresLength; i++) callback(content.getFeature(i));
  }
}
```

### 6.3 index.json URL 推导

```javascript
_getTilesetBasePath(tileset) {
  const url = tileset.resource?.url || tileset.url || '';
  // 去除查询参数
  const cleanUrl = url.indexOf('?') >= 0 ? url.substring(0, url.indexOf('?')) : url;
  const lastSlash = cleanUrl.lastIndexOf('/');
  return lastSlash >= 0 ? cleanUrl.substring(0, lastSlash) : '.';
}
// index.json 完整 URL：basePath + '/info/index.json'
```

### 6.4 index.json 加载与解析

```javascript
async _loadAndRender(tilesetData) {
  // 已加载：直接渲染
  if (tilesetData.indexLoaded) {
    this._panelUI.showTree(tilesetData);
    return;
  }
  // 正在加载：等待（避免重复 fetch）
  if (tilesetData.indexLoading) return;

  tilesetData.indexLoading = true;
  this._panelUI.showLoading();

  try {
    const url = this._getTilesetBasePath(tilesetData.tileset) + '/info/index.json';
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status} ${resp.statusText}`);
    const json = await resp.json();

    tilesetData.db = json.db;
    tilesetData.buildChildrenMap();

    // 根节点默认展开
    tilesetData.expandedDbIds = new Set([tilesetData.db.rootDbId]);
    tilesetData.indexLoaded = true;
    tilesetData.indexError = null;

    // 更新下拉名称（使用 db 中的根节点名称）
    const rootName = json.db.names?.[json.db.rootDbId];
    if (rootName) tilesetData.label = rootName;
    this._panelUI.updateDropdown(
      [...this._tilesetDataMap.values()],
      tilesetData
    );

    this._panelUI.showTree(tilesetData);
  } catch (e) {
    tilesetData.indexError = e.message;
    this._panelUI.showError(`加载失败：${e.message}`);
  } finally {
    tilesetData.indexLoading = false;
  }
}
```

---

## 7. CSS / 视觉规范

### 7.1 设计原则

- 暗色主题，与 Cesium 默认 UI 风格一致
- CSS 类名统一使用 `cst-` 前缀，避免与宿主页面冲突
- 所有行高相关尺寸使用 `px`（`ROW_HEIGHT` JS 常量必须与 CSS `height` 严格同步）
- 不使用 CSS Variables（提高浏览器兼容性）

### 7.2 颜色规范

| 用途 | 颜色值 |
|------|--------|
| 面板背景 | `#1e1e2e` |
| 标题栏背景 | `#2a2a3d` |
| 主文字 | `#cdd6f4` |
| 辅助文字（禁用/提示） | `#6c7086` |
| 行悬停背景 | `#313244` |
| 行选中背景 | `#45475a` |
| 边框 | `#45475a` |
| 强调色（展开箭头、图标） | `#89b4fa` |
| 错误色 | `#f38ba8` |

### 7.3 树节点行 DOM 结构

```html
<div class="cst-row [cst-row--selected]"
     data-dbid="12345"
     style="position:absolute; top:336px; left:0; right:0; height:28px;">

  <!-- 缩进占位 -->
  <span class="cst-indent" style="display:inline-block; width:48px;"></span>

  <!-- 展开/折叠箭头（叶节点为空 span） -->
  <span class="cst-expand-icon cst-expand-icon--expanded">▼</span>

  <!-- 复选框 -->
  <input class="cst-checkbox" type="checkbox" checked>

  <!-- 节点类型图标 + 名称 -->
  <span class="cst-node-icon">📁</span>
  <span class="cst-node-name" title="完整名称">节点名称</span>

  <!-- 缩放定位按钮（hover 时显示，无 BBox 时 disabled） -->
  <button class="cst-zoom-btn" title="缩放到此节点">⊙</button>
</div>
```

### 7.4 节点类型图标

| db.types 值 | 图标 | 含义 |
|-------------|------|------|
| 5 | 🏗 | 模型 |
| 4 | 📦 | 复合 |
| 3 | 📁 | 集合 |
| 2 | 📄 | 层 |
| 0 / 1 | ⬡ | 叶节点（构件） |
| 其他 | — | 不显示图标 |

---

## 8. 公共 API 规范

### 8.1 SceneTreeMixin 函数

```javascript
function SceneTreeMixin(viewer, options) {
  if (viewer.hasOwnProperty('sceneTree')) return;
  const st = new SceneTree(viewer, options);
  Object.defineProperty(viewer, 'sceneTree', {
    get: () => st
  });
}
```

### 8.2 选项参数

```typescript
interface SceneTreeOptions {
  /**
   * 用户单击场景树节点时的回调。
   * 可在此联动 cesium-info-accessor 展示属性面板。
   *
   * @param tileset 节点所属的 Cesium3DTileset
   * @param dbId    被点击节点的 dbId
   * @param name    节点显示名称
   */
  onNodeSelect?: (
    tileset: Cesium.Cesium3DTileset,
    dbId: number,
    name: string
  ) => void;

  /**
   * 是否在场景树中显示信息节点（boundingBoxes[dbId] === null 的节点）。
   * 信息节点及其全部子孙均不对应任何几何实体。
   * @default false
   */
  showInfoNodes?: boolean;
}
```

### 8.3 SceneTree 实例成员

| 成员 | 类型 | 说明 |
|------|------|------|
| `destroy()` | method | 销毁插件：移除 DOM、解除所有事件监听、清空内部 Map |

### 8.4 模块导出

```javascript
// 浏览器全局（IIFE 产物）
window.SceneTree = SceneTree;
window.SceneTreeMixin = SceneTreeMixin;

// ESM（源码直接引用）
export { SceneTree, SceneTreeMixin };
```

---

## 9. 构建配置

### 9.1 package.json

```json
{
  "name": "@bimangle/cesium-scene-tree",
  "version": "1.0.0",
  "description": "A Cesium plugin providing a scene tree panel for BimAngle-exported 3D Tiles datasets.",
  "main": "dist/cesium-scene-tree.js",
  "scripts": {
    "build": "rollup -c",
    "prepare": "npm run build"
  },
  "keywords": ["cesium", "3dtiles", "scene-tree", "bim", "gis"],
  "author": "BimAngle",
  "license": "MIT",
  "publishConfig": { "access": "public" },
  "peerDependencies": {
    "cesium": "^1.110.0"
  },
  "devDependencies": {
    "@rollup/plugin-commonjs": "^22.0.2",
    "@rollup/plugin-node-resolve": "^13.3.0",
    "rollup": "^2.79.2"
  },
  "files": ["dist", "src", "docs", "LICENSE", "README.md"]
}
```

### 9.2 rollup.config.js

```javascript
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';

export default {
  input: 'src/cesium-scene-tree.js',
  output: {
    file: 'dist/cesium-scene-tree.js',
    format: 'iife',
    name: 'CesiumSceneTree',
    globals: { cesium: 'Cesium' }
  },
  external: ['cesium'],
  plugins: [resolve(), commonjs()]
};
```

---

## 10. 使用示例

### 10.1 浏览器直接引用

```html
<script src="Cesium.js"></script>
<script src="cesium-info-accessor.js"></script>  <!-- 可选 -->
<script src="cesium-scene-tree.js"></script>
<script>
const { SceneTreeMixin } = window.CesiumSceneTree;

const viewer = new Cesium.Viewer('cesiumContainer');

// 先挂载 cesium-info-accessor（可选）
viewer.extend(InfoAccessorMixin, { autoAttach: true });

// 再挂载 cesium-scene-tree
// 选中节点时自动联动 infoAccessor 高亮 + 属性面板，无需其他配置
viewer.extend(SceneTreeMixin, {
  // 可选自定义回调
  onNodeSelect: (tileset, dbId, name) => {
    console.log('Selected node:', name, 'dbId:', dbId);
  },
  // showInfoNodes: true  // 取消注释可显示信息节点
});

// 加载 3D Tiles（所有 Cesium3DTileset 均自动加入场景树面板；
// BimAngle 数据集自动加载场景树，其他数据集显示"无场景树信息"提示）
Cesium.Cesium3DTileset.fromUrl('/data/tileset.json')
  .then(ts => viewer.scene.primitives.add(ts));

// 双击节点名称区域 = 缩放到该节点（无需额外配置）
</script>
```

### 10.2 NPM / ES Modules

```javascript
import { SceneTreeMixin } from '@bimangle/cesium-scene-tree';
import * as Cesium from 'cesium';

const viewer = new Cesium.Viewer('cesiumContainer');
viewer.extend(SceneTreeMixin, {
  onNodeSelect: (tileset, dbId, name) => {
    console.log('Selected:', name);
  }
});
```

---

## 11. 注意事项与风险清单

| 编号 | 事项 | 建议处理方式 |
|------|------|-------------|
| R-01 | **index.json 超大文件**（本示例 22 万行）| `JSON.parse` 耗时约 1~3 秒；当前版本在主线程同步解析；如性能不可接受，可后续改用 Web Worker |
| R-02 | **ROW_HEIGHT 同步**| JS 常量 `ROW_HEIGHT = 28` 与 CSS `height: 28px` 必须严格一致，任一变更须同步另一处，否则虚拟滚动行位置错位 |
| R-03 | **collectDescendants 性能**| 对 6 万节点的顶层节点调用一次约数毫秒（JS BFS）；若频繁操作，可对 `hiddenDbIds` 变更做批处理（requestIdleCallback） |
| R-04 | **Cesium3DTileset readyPromise**| Cesium 1.110+ 推荐 `fromUrl()` 异步创建（ready 时加入 primitives），旧 `new Cesium3DTileset()` 需等待 `readyPromise` |
| R-05 | **CORS 限制**| fetch `index.json` 受浏览器同源策略约束；开发时需服务器配置 CORS 响应头 |
| R-06 | **包围盒坐标系处理** | `boundingBoxes` 坐标并非总是 ECEF。ENU 站心坐标模式下存储的是本地坐标，必须乘以 `tileset.root.computedTransform` 转换为 ECEF。无论哪种模式，统一先构建本地球再乘以 transform，就能正确定位 |
| R-07 | **splice 性能**| `_flatList.splice` 对大型展开树（数万可见节点）可能有性能瓶颈；可考虑替换为链表或分段数组 |
| R-08 | **信息节点识别** | 仅凭 `boundingBoxes[dbId] === null` 判断是否为信息节点；若某节点的所有子孙都是信息节点但该节点本身有包围盒，则该节点在几何层可见而子孙不可定位，这是数据本身的设计决定，无需额外处理 |
| R-09 | **infoAccessor 私有 API 调用** | `_setSelected` / `_clearSelected` 是 `cesium-info-accessor` 的内部私有方法。目前通过指名调用实现联动，同时做防御性 `typeof` 检查避免破坏。若未来版本中 `cesium-info-accessor` 提供公开 API，将替换为公开 API 调用 |

