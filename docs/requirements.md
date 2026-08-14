# cesium-scene-tree 产品需求文档

**版本**：2.1  
**日期**：2026-07  
**状态**：已实现

---

## 1. 产品概述

`cesium-scene-tree` 是一个 Cesium 场景树扩展插件，用于在 Cesium Viewer 中加载和管理 BimAngle 导出的 3D Tiles 数据集时提供场景树界面。

### 1.1 核心能力

- 自动识别 BimAngle 3D Tiles 数据集
- 提供可折叠/展开、可拖拽/可调整大小的悬浮场景树面板
- 展示完整的节点层级结构（含叶节点）
- 节点显示/隐藏（含子孙级联）
- 节点缩放定位（fly to）
- 与 `cesium-info-accessor` 联动（属性面板）
- 同时管理多个 3D Tiles 数据集

### 1.2 产品定位

本插件为独立 npm 包，无运行时第三方依赖，仅依赖 Cesium。可与 `cesium-info-accessor` 配合使用，但不强制要求。

---

## 2. 术语定义

| 术语 | 定义 |
|------|------|
| Tileset | Cesium 3D Tiles 数据集，对应一个 `tileset.json` 文件 |
| dbId | 场景树节点的整数 ID，对应 `index.json` db 各数组的索引下标 |
| index.json | BimAngle 3D Tiles 数据集的场景树描述文件，路径为 `{tilesetBase}/info/index.json` |
| 叶节点 | `db.types[dbId]` 为 0 或 1 的节点，对应实际 3D 几何构件 |
| 结构节点 | `db.types[dbId]` 为 2（层）/3（集合）/4（复合）/5（模型）的节点 |
| 信息节点 | `db.boundingBoxes[dbId]` 为 `null` 的节点；该节点及其所有子节点均不对应任何真实几何实体，仅承载属性信息 |
| feature | Cesium 中 `Cesium3DTileFeature` 实例，通过 `feature.getProperty('DbId')` 获取 dbId |
| 虚拟滚动 | 只渲染视口内可见的 DOM 行，通过绝对定位模拟完整滚动高度的技术 |

---

## 3. 功能需求

### FR-01 数据集自动检测

- **触发时机 A**：插件初始化时扫描 `viewer.scene.primitives` 中已有的 `Cesium3DTileset` 实例
- **触发时机 B**：监听 `viewer.scene.primitives.primitiveAdded` 事件，对新加入的 tileset 自动检测
- **识别条件**：`tileset.asset?.extras?.engine?.info === true`
  - 若 tileset 尚未 ready（旧 API），等待 `readyPromise` 后再检查
- **注册行为**：满足条件的 tileset 注册到插件内部，显示在下拉列表中
- **移除行为**：监听 `primitiveRemoved` 事件，从列表中移除对应条目
- **不满足条件的 tileset**：不做任何处理，对用户透明

### FR-02 悬浮面板折叠/展开

- 插件在 `viewer.container` 内创建一个悬浮面板
- **折叠态**（初始）：显示为固定在视图左上角的小型图标按钮
- **展开态**：显示完整的场景树界面
- 点击图标按钮 → 切换到展开态
- 展开态标题栏右侧有收起按钮 → 切换回折叠态
- 折叠/展开需有简短的 CSS 过渡动画

### FR-03 面板拖拽与调整大小

- 展开态面板可通过**标题栏**拖拽改变位置
- 可通过**右下角 resize handle** 拖拽改变面板大小
- 面板最小尺寸：宽 240px × 高 200px
- 面板默认尺寸：宽 280px × 高 420px
- 面板位置/大小不得超出 `viewer.container` 的边界
- 面板 `z-index` 应高于 Cesium 默认 UI

### FR-04 数据集切换

- 面板顶部工具栏内提供 `<select>` 下拉选择器，列出所有已检测到的 tileset
- 每条目显示名称：优先使用 `db.names[db.rootDbId]`（index.json 加载后），加载前显示 tileset URL 中的文件名部分
- 切换数据集后，树区域更新为对应数据集的场景树
- 当前无已检测数据集时，下拉显示"暂无数据集"，树区域显示提示信息

### FR-05 场景树懒加载

- **加载时机**：场景树面板**首次展开**时，或**首次切换到**某个 tileset 时，才开始 fetch `info/index.json`
- **加载中状态**：树区域显示加载动画（spinner）和"正在加载场景树..."文字
- **加载失败**：显示错误信息和"重试"按钮
- **加载成功**：解析 db，预计算 `children Map`，然后渲染场景树
- 已加载的 index.json 数据缓存在内存中（切换数据集再切回时不重复 fetch）

### FR-06 场景树全节点展示

- 场景树展示 `index.json` 中的节点，节点按 `parentIds` 定义的层级以树形排列
- 根节点（`db.rootDbId`）为树顶层
- 节点显示名称：`db.names[dbId]`；若为 null 或空，显示 `<无名称>`
- 有子节点的节点左侧显示展开/折叠箭头；叶节点无箭头

**信息节点过滤**：

- `db.boundingBoxes[dbId]` 为 `null` 的节点为**信息节点**，该节点及其所有子节点均不对应任何几何实体
- 默认情况下，信息节点**不显示**在场景树中
- 可通过初始化选项 `showInfoNodes: true` 启用信息节点的显示
- 当信息节点显示时，在节点行上以辅助色文字或特定图标加以区分，提示用户该节点无几何实体

### FR-07 节点展开/折叠

- 初始状态：**仅根节点展开**（显示其直接子节点），其余节点均折叠
- 点击箭头切换展开/折叠状态
- 切换数据集再切回时，恢复该数据集上次的展开/折叠状态
- 展开/折叠通过**虚拟滚动列表**实现（更新内存中的可见节点数组，不是 display:none）

### FR-08 节点显示/隐藏

- 每行节点左侧显示复选框（checkbox）
- 初始状态：所有节点勾选（可见）
- 用户勾选/取消触发显隐操作

**级联规则**：

| 操作 | 效果 |
|------|------|
| 隐藏节点 X | X 及 X 的所有子孙节点均隐藏 |
| 显示节点 X | X 及 X 的所有子孙节点均显示 |
| 祖先节点的复选框 | 全部子孙可见 → 勾选；全部隐藏 → 取消；部分可见 → 半选（indeterminate） |

**实现层面**：通过设置对应 `feature.show` 属性控制 Cesium 3D Tiles 构件的可见性：
- 操作时已加载的 feature 立即更新
- 后续 `tileLoad` 事件加载的新 feature 按当前隐藏状态自动设置
- 信息节点（包围盒为 null）不对应任何 feature，无需进行显隐操作，其显示/隐藏仅影响场景树 UI 中的行，不涉及 3D 场景

### FR-09 节点缩放定位

- 每行节点右侧显示定位图标按钮（hover 时显示）
- 点击后相机飞行到该节点的包围盒（`camera.flyToBoundingSphere`）
- 使用 `db.boundingBoxes[dbId]` 中的坐标（格式：`[minX,minY,minZ,maxX,maxY,maxZ]`）
- `db.boundingBoxes[dbId]` 为 `null` 时：节点为信息节点，定位按钮不显示（或置灰禁用）
- **坐标系说明**：包围盒坐标并不总是 ECEF 世界坐标。当用户导出 3D Tiles 时若选择了**站心坐标（ENU）地理配准模式**，包围盒中存储的是模型本地坐标，需结合 tileset 的变换矩阵才能得到真实的 ECEF 世界坐标范围（参见 FR-09 技术说明）

### FR-10 节点选中与联动

- 单击节点名称区域 → 选中该节点（高亮背景）
- 再次单击 → 取消选中
- **自动联动 `cesium-info-accessor`**（若已挂载）：
  - 选中有直接几何体的叶节点：触发构件高亮着色（selectedColor）并打开属性面板
  - 选中无直接几何体的父节点/组节点：不做着色，但仍打开属性面板显示该节点的属性信息（通过其后代的 feature 推导请求路径）
  - 取消选中时：自动清除 `cesium-info-accessor` 的选中状态
  - 联动条件：`viewer.infoAccessor` 存在即可；不再要求该节点自身的 feature 已加载到内存
- 选中时触发回调：`options.onNodeSelect(tileset, dbId, name)`
- 回调供用户自定义额外联动逻辑（如调用其他插件）

### FR-11 Cesium 画面点选 → 场景树反向联动

- 用户在 Cesium 画面中点选构件，`cesium-info-accessor` 显示属性面板后，场景树应自动：
  1. **如果场景树面板处于折叠状态，忽略本次联动动作，不做任何响应。**
  2. 如果当前显示的不是对应 tileset 的场景树，**先切换到对应 tileset**，并在面板体显示"正在切换数据集..."（简体中文环境）或"Switching dataset..."（其他语言）提示信息；
  3. 切换等待超时上限为 **60 秒**；超时后显示超时提示，不再等待；
  4. 展开从根到该节点的完整路径（确保节点可见）；
  5. 滚动虚拟列表，使该节点行进入视口；
  6. 高亮选中该节点行。
- 若 `viewer.infoAccessor` 不存在，或点选的不是 BimAngle 3D Tiles 构件，则不触发反向联动。
- 反向联动与正向联动之间通过防重入标志避免循环触发。
- **实现方式**：优先订阅 `infoAccessor.selectionChanged`（v2.0+ 公开事件）；若不可用则回退至 `viewer.selectedEntityChanged`。

### FR-12 多语言（i18n）支持

- 所有用户可见字符串至少支持**简体中文**和**英文**两种语言。
- 语言检测：在模块加载时通过 `navigator.language` 判断，前缀为 `zh` 则使用简体中文，否则使用英文。
- 受影响的字符串包括：
  - 数据集下拉框空状态文本
  - 场景树加载提示
  - 加载失败提示
  - 重试按钮文本
  - 数据集切换中提示
  - 切换超时提示
  - 切换失败提示


---

## 4. 非功能需求

### NF-01 性能

- 场景树面板内同时存在的**树节点 DOM 行**数量上限约 50 个（由虚拟滚动保证）
- 展开/折叠操作**视觉响应**时间 < 100ms
- 隐藏/显示操作（含级联）对 ≤ 10,000 叶节点时 < 200ms

### NF-02 兼容性

- Cesium >= 1.110.0
- 现代浏览器：Chrome 90+、Firefox 88+、Edge 90+

### NF-03 依赖约束

- 零运行时第三方依赖（Cesium 为 peerDependency）
- CSS 以字符串形式内联在 JS 中，用户**只需引入一个 JS 文件**
- 不依赖 `cesium-info-accessor`（通过回调松耦合）

### NF-04 可集成性

- 通过 `options.onNodeSelect` 回调支持与任意外部插件集成
- 暴露 `destroy()` 方法以便在 SPA 场景中清理资源

### FR-13 支持所有 3D Tiles 数据集

- **识别条件变更**：插件现在将所有 `Cesium3DTileset` 实例都加入管理列表，不再仅限于 `tileset.asset?.extras?.engine?.info === true` 的数据集
- **BimAngle 数据集**（`engine.info === true`）：行为同以前，加载场景树、支持节点显隐/缩放/联动
- **普通 3D Tiles**（`engine.info !== true`）：加入下拉列表，切换后面板体区显示"该数据集不含场景树信息"提示；支持参数配置（见 FR-14）
- 普通 3D Tiles 不注册 `tileLoad` / `tileUnload` 事件（无 feature 管理需求）

### FR-14 3D Tiles 参数配置面板

- 在数据集下拉框右侧新增一个 **⚙ 配置按钮**
- 点击配置按钮，在场景树面板右侧弹出配置上下文菜单面板（再次点击关闭）
- 场景树主面板折叠时，配置面板同步关闭
- 配置面板初期包含以下参数：

| 参数 | 控件类型 | 取值范围 | 说明 |
|------|----------|----------|------|
| maximumScreenSpaceError | 滑动条（range）+ 数值显示 | 1 ~ 32，步长 1 | 控制 3D Tiles 渲染精度，值越小精度越高 |
| maximumCacheOverflowBytes | 下拉框（select） | 0.5 GB / 1.0 GB / 2.0 GB / 不限制 | 控制 3D Tiles 临时缓冲内存上限 |

- 配置面板右上角有 × 关闭按钮，效果等同再次点击 ⚙ 按钮

- 切换数据集时，配置面板参数值自动刷新为新数据集当前值
- 参数修改实时生效（无需确认按钮），不持久化

---

## 5. index.json 数据格式参考

当前支持版本：**1.4**（含 `"schema": "3D Tiles"` 字段）

```json
{
  "version": "1.4",
  "created": "...",
  "schema": "3D Tiles",
  "db": {
    "rootDbId": 1,
    "externalIds": [null, "CBM/project.cbm", "CBM/...", "", ""],
    "parentIds":  [-1,   -1,                  1,      1,   3 ],
    "names":      [null, "项目名称",           "子集合", "层A", "构件1"],
    "categories": [null, "Document",          "Category", "..."],
    "types":      [-1,   5,                   4,       2,   0 ],
    "propPackIds":[-1,   0,                   0,       0,   0 ],
    "boundingBoxes": [null, [x1,y1,z1,x2,y2,z2], null, "..."]
  }
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| `db.rootDbId` | int | 根节点 dbId（通常为 1） |
| `db.externalIds[i]` | string\|null | dbId=i 的外部标识 |
| `db.parentIds[i]` | int | dbId=i 的父节点 dbId；根节点值为 -1 |
| `db.names[i]` | string\|null | dbId=i 的显示名称 |
| `db.types[i]` | int | 节点类型（见下表） |
| `db.propPackIds[i]` | int | 属性包 ID，用于属性文件寻址（由 info-accessor 处理） |
| `db.boundingBoxes[i]` | number[6]\|null | `[minX,minY,minZ,maxX,maxY,maxZ]`；坐标系取决于导出时选择的地理配准模式：ECEF 模式下为 ECEF 世界坐标（米），ENU 站心坐标模式下为模型本地坐标，需结合 tileset 变换矩阵转换为 ECEF |

**节点类型（db.types）**：

| 值 | 含义 | 说明 |
|----|------|------|
| -1 | 无效 | 跳过，不渲染 |
| 0 | 叶节点 | 实际几何构件 |
| 1 | 叶节点 | 实际几何构件（另一种标记） |
| 2 | 层（Layer） | 逻辑分层 |
| 3 | 集合（Collection） | 节点分组 |
| 4 | 复合（Composite） | 子模型/子文件 |
| 5 | 模型（Model） | 顶层模型节点 |

---

## 6. 典型使用场景

### 场景 A：单数据集场景树浏览

1. 用户在 Cesium viewer 中加载一个 BimAngle 3D Tiles 数据集
2. 调用 `viewer.extend(SceneTreeMixin)` 初始化插件
3. 视图左上角出现场景树图标按钮
4. 用户点击按钮，面板展开，开始懒加载 index.json
5. 场景树显示数据集完整层级（含约 6 万构件节点，虚拟滚动保障流畅）
6. 用户取消某个集合节点的复选框，3D 场景中对应构件消失
7. 用户点击某节点旁的定位图标，相机飞向该节点

### 场景 B：多数据集切换

1. 用户同时加载两个 BimAngle 3D Tiles 数据集
2. 插件自动检测，下拉框出现两个选项
3. 用户通过下拉框切换查看不同数据集的场景树
4. 切回第一个数据集时，之前的展开/折叠状态被保留

### 场景 C：联动属性面板（自动）

1. 用户同时挂载 `SceneTreeMixin` 和 `InfoAccessorMixin`
2. 用户在场景树中点击某个**叶节点**（有直接几何体）
3. 插件自动调用 `cesium-info-accessor` 的选中逻辑，构件高亮显示（绿色）并打开属性面板
4. 取消选中时，构件颜色复原，属性面板关闭
5. 用户也可通过 `onNodeSelect` 回调实现自定义逻辑

### 场景 D：双击节点快速缩放

1. 用户在场景树中双击某节点的名称区域
2. 相机飞行定位到该节点的包围盒（等效于点击缩放按钮）
3. 若节点为信息节点（无包围盒），双击不触发缩放

### 场景 E：选中父节点显示属性面板

1. 用户同时挂载 `SceneTreeMixin` 和 `InfoAccessorMixin`
2. 用户在场景树中点击某个**父节点/组节点**（无直接几何体，但有子孙节点）
3. 插件不做着色，但仍打开属性面板显示该节点的属性信息
4. 属性面板标题显示节点名称，内容从 info JSON 文件中加载

### 场景 F：Cesium 画面点选反向联动场景树

1. 用户同时挂载 `SceneTreeMixin` 和 `InfoAccessorMixin`，场景树面板已展开
2. 用户在 Cesium 3D 画面中点选某个构件
3. `cesium-info-accessor` 完成属性面板展示
4. 场景树自动展开从根到该构件节点的完整路径，并将该行滚动到视口内高亮选中
5. 若场景树当前显示的不是对应 tileset，先自动切换到对应 tileset 再完成以上操作

### 场景 G：加载普通 3D Tiles 并配置渲染参数

1. 用户加载任意 3D Tiles 数据集（无 BimAngle engine.info 标记）
2. 场景树面板下拉列表中出现该数据集
3. 点选该数据集后，面板体区显示"该数据集不含场景树信息"提示
4. 用户点击下拉框右侧 ⚙ 按钮，场景树面板右侧弹出配置面板
5. 配置面板显示"最大屏幕空间误差"滑动条，当前值为 tileset 的实际值
6. 用户拖动滑动条，`tileset.maximumScreenSpaceError` 实时更新，影响渲染精度

