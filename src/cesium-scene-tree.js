/*!
 * cesium-scene-tree v2.1.5
 * Copyright 2017-2026 BimAngle. All rights reserved.
 * License: MIT
 */
'use strict';

/* global Cesium */

// ---------------------------------------------------------------------------
// CSS (inlined — injected once into <head>)
// ---------------------------------------------------------------------------
const CST_CSS = `
.ba-cst-panel {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 1000;
  width: 280px;
  height: 420px;
  min-width: 240px;
  min-height: 200px;
  background: #1e1e2e;
  border: 1px solid #45475a;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0,0,0,0.5);
  transition: opacity 0.15s, transform 0.15s;
}
.ba-cst-panel--hidden {
  opacity: 0;
  pointer-events: none;
  transform: scale(0.96);
}

.ba-cst-panel-header {
  background: #2a2a3d;
  border-bottom: 1px solid #45475a;
  padding: 0 8px;
  height: 34px;
  display: flex;
  align-items: center;
  cursor: move;
  flex-shrink: 0;
  user-select: none;
}
.ba-cst-panel-title {
  color: #cdd6f4;
  font-size: 13px;
  font-weight: 600;
  flex: 1;
}
.ba-cst-panel-close {
  background: none;
  border: none;
  color: #6c7086;
  font-size: 16px;
  cursor: pointer;
  padding: 0 4px;
  line-height: 1;
}
.ba-cst-panel-close:hover { color: #cdd6f4; }

.ba-cst-panel-toolbar {
  padding: 4px 8px;
  border-bottom: 1px solid #45475a;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}
.ba-cst-dataset-select {
  flex: 1;
  min-width: 0;
  background: #313244;
  border: 1px solid #45475a;
  border-radius: 4px;
  color: #cdd6f4;
  font-size: 12px;
  padding: 3px 6px;
  outline: none;
}
.ba-cst-config-btn {
  flex-shrink: 0;
  align-self: stretch;
  display: flex;
  align-items: center;
  background: #313244;
  border: 1px solid #45475a;
  border-radius: 4px;
  color: #89b4fa;
  font-size: 13px;
  cursor: pointer;
  padding: 0 6px;
}
.ba-cst-config-btn:hover { background: #45475a; }
.ba-cst-config-btn--active { background: #45475a; color: #cdd6f4; }

.ba-cst-config-panel {
  position: absolute;
  width: 200px;
  background: #1e1e2e;
  border: 1px solid #45475a;
  border-radius: 6px;
  padding: 10px 12px;
  z-index: 1001;
  box-shadow: 0 4px 16px rgba(0,0,0,0.5);
}
.ba-cst-config-panel--hidden { display: none; }
.ba-cst-config-panel-header {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
.ba-cst-config-panel-title {
  flex: 1;
  color: #cdd6f4;
  font-size: 12px;
  font-weight: 600;
}
.ba-cst-config-panel-close {
  background: none;
  border: none;
  color: #6c7086;
  font-size: 14px;
  cursor: pointer;
  padding: 0 2px;
  line-height: 1;
  flex-shrink: 0;
}
.ba-cst-config-panel-close:hover { color: #cdd6f4; }
.ba-cst-config-item { margin-bottom: 8px; }
.ba-cst-config-select {
  width: 100%;
  background: #313244;
  border: 1px solid #45475a;
  border-radius: 4px;
  color: #cdd6f4;
  font-size: 12px;
  padding: 3px 6px;
  outline: none;
}
.ba-cst-config-label {
  display: block;
  color: #a6adc8;
  font-size: 11px;
  margin-bottom: 4px;
}
.ba-cst-config-slider-row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.ba-cst-config-slider {
  flex: 1;
  accent-color: #89b4fa;
}
.ba-cst-config-value {
  color: #cdd6f4;
  font-size: 11px;
  width: 24px;
  text-align: right;
  flex-shrink: 0;
}

.ba-cst-panel-body {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.ba-cst-status-msg {
  color: #6c7086;
  font-size: 12px;
  text-align: center;
  padding: 20px 8px;
}
.ba-cst-error-msg {
  color: #f38ba8;
  font-size: 12px;
  text-align: center;
  padding: 12px 8px;
}
.ba-cst-retry-btn {
  display: block;
  margin: 6px auto 0;
  background: #313244;
  border: 1px solid #45475a;
  border-radius: 4px;
  color: #cdd6f4;
  font-size: 12px;
  padding: 4px 12px;
  cursor: pointer;
}
.ba-cst-retry-btn:hover { background: #45475a; }

.ba-cst-resize-handle {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 14px;
  height: 14px;
  cursor: se-resize;
  z-index: 2;
}
.ba-cst-resize-handle::after {
  content: '';
  position: absolute;
  right: 3px;
  bottom: 3px;
  width: 6px;
  height: 6px;
  border-right: 2px solid #6c7086;
  border-bottom: 2px solid #6c7086;
}

/* Virtual-scroll tree */
.ba-cst-scroller {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  box-sizing: border-box;
}
.ba-cst-scroller::-webkit-scrollbar { width: 6px; }
.ba-cst-scroller::-webkit-scrollbar-track { background: transparent; }
.ba-cst-scroller::-webkit-scrollbar-thumb { background: #45475a; border-radius: 3px; }

.ba-cst-row-container {
  position: relative;
  width: 100%;
}

.ba-cst-row {
  position: absolute;
  left: 0;
  right: 0;
  height: 28px;
  display: flex;
  align-items: center;
  padding-right: 4px;
  box-sizing: border-box;
  cursor: default;
}
.ba-cst-row:hover { background: #313244; }
.ba-cst-row--selected { background: #45475a !important; }
.ba-cst-row--info { opacity: 0.65; }

.ba-cst-indent {
  display: inline-block;
  flex-shrink: 0;
}
.ba-cst-expand-icon {
  width: 16px;
  flex-shrink: 0;
  text-align: center;
  color: #89b4fa;
  font-size: 10px;
  cursor: pointer;
  user-select: none;
}
.ba-cst-expand-icon--leaf { color: transparent; cursor: default; }

.ba-cst-checkbox {
  flex-shrink: 0;
  width: 14px;
  height: 14px;
  margin: 0 4px;
  cursor: pointer;
  accent-color: #89b4fa;
}

.ba-cst-node-icon {
  flex-shrink: 0;
  font-size: 12px;
  margin-right: 3px;
}

.ba-cst-node-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #cdd6f4;
  font-size: 12px;
}
.ba-cst-node-name--info { color: #6c7086; font-style: italic; }

.ba-cst-zoom-btn {
  flex-shrink: 0;
  background: none;
  border: none;
  color: #6c7086;
  font-size: 14px;
  cursor: pointer;
  padding: 0 2px;
  opacity: 0;
  transition: opacity 0.1s;
}
.ba-cst-row:hover .ba-cst-zoom-btn { opacity: 1; }
.ba-cst-zoom-btn:hover { color: #89b4fa; }
.ba-cst-zoom-btn--disabled { opacity: 0 !important; cursor: default; pointer-events: none; }
`;

// ---------------------------------------------------------------------------
// i18n — detect browser language once at load time
// ---------------------------------------------------------------------------
const _CST_ZH = (function () {
    if (typeof navigator === 'undefined') return false;
    const lang = (navigator.language || navigator.userLanguage || '').toLowerCase();
    return lang.startsWith('zh');
})();

const _CST_STRINGS = {
    zh: {
        toggle_btn_title: '显示场景树',
        no_dataset:       '暂无数据集',
        loading_tree:     '正在加载场景树...',
        load_failed:      '加载失败：',
        retry:            '重试',
        switching_dataset:'正在切换数据集...',
        switch_timeout:   '数据集切换超时，请重试。',
        switch_failed:    '数据集切换失败：',
        no_scene_tree:    '该数据集不含场景树信息',
        config_btn_title: '配置参数',
        msse_label:       '最大屏幕空间误差',
        mcob_label:       '临时缓冲上限',
    },
    en: {
        toggle_btn_title: 'Scene Tree',
        no_dataset:       'No dataset',
        loading_tree:     'Loading scene tree...',
        load_failed:      'Load failed: ',
        retry:            'Retry',
        switching_dataset:'Switching dataset...',
        switch_timeout:   'Dataset switch timed out, please try again.',
        switch_failed:    'Dataset switch failed: ',
        no_scene_tree:    'This dataset has no scene tree info',
        config_btn_title: 'Settings',
        msse_label:       'Max Screen Space Error',
        mcob_label:       'Overflow Cache Limit',
    },
};

function _cstt(key) {
    return _CST_ZH ? _CST_STRINGS.zh[key] : _CST_STRINGS.en[key];
}

// ---------------------------------------------------------------------------
// Constants (must match CSS)
// ---------------------------------------------------------------------------
const ROW_HEIGHT   = 28;
const INDENT_WIDTH = 16;
const BUFFER_ROWS  = 5;

// Node type icons (db.types)
const TYPE_ICONS = { 5: '🏗', 4: '📦', 3: '📁', 2: '📄', 1: '⬡', 0: '⬡' };


// ---------------------------------------------------------------------------
// TilesetData — per-tileset state
// ---------------------------------------------------------------------------
class TilesetData {
  constructor(tileset, showInfoNodes) {
    this.tileset        = tileset;
    this.label          = _tilesetUrlLabel(tileset);
    this.db             = null;
    this.indexLoaded    = false;
    this.indexLoading   = false;
    this.indexError     = null;
    this.children       = new Map();      // Map<dbId, dbId[]>
    this.expandedDbIds  = new Set();
    this.showInfoNodes  = showInfoNodes || false;
    this.hasSceneTree   = false;
    this.hiddenDbIds    = new Set();
    this.dbIdToFeatures = new Map();      // Map<dbId, Cesium3DTileFeature[]>

    // listeners stored for cleanup
    this._onLoadBind   = null;
    this._onUnloadBind = null;
  }

  buildChildrenMap() {
    const { parentIds } = this.db;
    this.children.clear();
    for (let i = 0; i < parentIds.length; i++) {
      const pid = parentIds[i];
      if (pid < 0) continue;
      let arr = this.children.get(pid);
      if (!arr) { arr = []; this.children.set(pid, arr); }
      arr.push(i);
    }
  }

  collectDescendants(dbId) {
    const result = [];
    const queue  = [dbId];
    while (queue.length) {
      const id = queue.shift();
      result.push(id);
      const ch = this.children.get(id);
      if (ch) for (const c of ch) queue.push(c);
    }
    return result;
  }

  // Aligned with TilesetVisibilityControl pattern:
  // hiddenDbIds is the persistent layer; already-loaded features are updated
  // immediately; future tileLoad features are handled by onFeatureLoad.
  setVisible(dbId, visible) {
    const targets = this.collectDescendants(dbId);
    for (const id of targets) {
      if (visible) this.hiddenDbIds.delete(id);
      else         this.hiddenDbIds.add(id);

      // Info-nodes have no features — Map.get returns undefined, loop skips naturally
      const features = this.dbIdToFeatures.get(id);
      if (features) {
        for (const f of features) f.show = visible;
      }
    }
  }

  // Recursive visibility state with early-exit optimisation
  getVisibilityState(dbId) {
    const ch = this.children.get(dbId);
    if (!ch || ch.length === 0) {
      return { checked: !this.hiddenDbIds.has(dbId), indeterminate: false };
    }
    let anyChecked = false, anyUnchecked = false;
    for (const cid of ch) {
      const s = this.getVisibilityState(cid);
      if (s.indeterminate) return { checked: false, indeterminate: true };
      if (s.checked)  anyChecked   = true;
      else            anyUnchecked = true;
      if (anyChecked && anyUnchecked) return { checked: false, indeterminate: true };
    }
    return anyUnchecked
      ? { checked: false, indeterminate: false }
      : { checked: true,  indeterminate: false };
  }

  onFeatureLoad(feature) {
    const dbId = _featureDbId(feature);
    if (dbId < 0) return;

    let arr = this.dbIdToFeatures.get(dbId);
    if (!arr) { arr = []; this.dbIdToFeatures.set(dbId, arr); }
    arr.push(feature);

    if (this.hiddenDbIds.has(dbId)) {
      feature.show = false;
    }
  }

  onFeatureUnload(feature) {
    const dbId = _featureDbId(feature);
    if (dbId < 0) return;
    const arr = this.dbIdToFeatures.get(dbId);
    if (!arr) return;
    const idx = arr.indexOf(feature);
    if (idx >= 0) arr.splice(idx, 1);
    if (arr.length === 0) this.dbIdToFeatures.delete(dbId);
  }

  // Returns an array of dbIds from root down to (and including) the given dbId.
  // Returns null if the dbId is not found in the tree.
  getAncestors(dbId) {
    if (!this.db) return null;
    const { parentIds } = this.db;
    const path = [];
    let current = dbId;
    const visited = new Set();
    while (current >= 0) {
      if (visited.has(current)) return null; // cycle guard
      visited.add(current);
      path.unshift(current);
      if (current === this.db.rootDbId) break;
      const pid = parentIds[current];
      if (pid === undefined || pid === null || pid < 0) break;
      current = pid;
    }
    return path;
  }

  // DFS to find the first descendant (including dbId itself) that has loaded features.
  findAnyDescendantFeature(dbId) {
    const queue = [dbId];
    while (queue.length) {
      const id = queue.shift();
      const features = this.dbIdToFeatures.get(id);
      if (features && features.length > 0) return features[0];
      const ch = this.children.get(id);
      if (ch) for (const c of ch) queue.push(c);
    }
    return null;
  }

  destroy() {
    if (this._onLoadBind && this.tileset.tileLoad) {
      this.tileset.tileLoad.removeEventListener(this._onLoadBind);
    }
    if (this._onUnloadBind && this.tileset.tileUnload) {
      this.tileset.tileUnload.removeEventListener(this._onUnloadBind);
    }
    this.dbIdToFeatures.clear();
    this.hiddenDbIds.clear();
  }
}

// ---------------------------------------------------------------------------
// TreeView — virtual-scroll tree renderer
// ---------------------------------------------------------------------------
class TreeView {
  constructor(container, sceneTree) {
    this._container    = container;
    this._sceneTree    = sceneTree;
    this._tilesetData  = null;
    this._flatList     = [];
    this._selectedDbId = -1;
    this._rafPending   = false;

    // Virtual-scroll DOM
    this._scroller      = null;
    this._spacer        = null;
    this._rowContainer  = null;
    this._renderedRows  = new Map(); // index -> HTMLElement
    this._rowPool       = [];

    this._createDOM();
  }

  _createDOM() {
    const scroller = document.createElement('div');
    scroller.className = 'ba-cst-scroller';
    scroller.addEventListener('scroll', () => this._onScroll());

    const rowContainer = document.createElement('div');
    rowContainer.className = 'ba-cst-row-container';

    const spacer = document.createElement('div');
    rowContainer.appendChild(spacer);
    scroller.appendChild(rowContainer);
    this._container.appendChild(scroller);

    this._scroller      = scroller;
    this._spacer        = spacer;
    this._rowContainer  = rowContainer;

    // Re-render when the panel is resized so that newly revealed rows
    // are filled in immediately without requiring any user interaction.
    this._resizeObserver = new ResizeObserver(() => {
      if (this._rafPending) return;
      this._rafPending = true;
      requestAnimationFrame(() => {
        this._rafPending = false;
        this._renderViewport();
      });
    });
    this._resizeObserver.observe(scroller);
  }

  // Switch dataset — rebuild flatList and re-render
  render(tilesetData) {
    this._tilesetData  = tilesetData;
    this._selectedDbId = -1;
    this._clearAllRows();
    this._buildFlatList(tilesetData);
    this._scroller.scrollTop = 0;
    this._spacer.style.height = this._flatList.length * ROW_HEIGHT + 'px';
    this._renderViewport();
  }

  // Refresh checkbox state after show/hide operations.
  // All nodes in flatList are updated so that off-screen nodes reflect
  // the correct state when they scroll into view; DOM updates are limited
  // to currently rendered rows only.
  refreshVisibleRows() {
    const td = this._tilesetData;
    if (!td) return;
    // Sync checked/indeterminate on every node in the flat list (including
    // those currently outside the viewport).
    for (const node of this._flatList) {
      const { checked, indeterminate } = td.getVisibilityState(node.dbId);
      node.checked       = checked;
      node.indeterminate = indeterminate;
    }
    // Apply to DOM only for the rows that are currently rendered.
    this._renderedRows.forEach((el, index) => {
      const node = this._flatList[index];
      if (!node) return;
      const cb = el.querySelector('.ba-cst-checkbox');
      if (cb) {
        cb.checked       = node.checked;
        cb.indeterminate = node.indeterminate;
      }
    });
  }

  // Build flatList via iterative DFS (avoids stack overflow on large trees)
  _buildFlatList(tilesetData) {
    this._flatList = [];
    const db            = tilesetData.db;
    const rootDbId      = db.rootDbId;
    const showInfoNodes = tilesetData.showInfoNodes;

    const stack = [{ dbId: rootDbId, depth: 0 }];
    while (stack.length) {
      const { dbId, depth } = stack.pop();

      // Filter info-nodes when showInfoNodes is false
      const isInfoNode = db.boundingBoxes ? db.boundingBoxes[dbId] === null : false;
      if (isInfoNode && !showInfoNodes) continue;

      const node = this._makeVirtualNode(dbId, depth, tilesetData);
      this._flatList.push(node);

      if (node.hasChildren && tilesetData.expandedDbIds.has(dbId)) {
        node.expanded = true;
        const childIds = tilesetData.children.get(dbId) || [];
        for (let i = childIds.length - 1; i >= 0; i--) {
          stack.push({ dbId: childIds[i], depth: depth + 1 });
        }
      }
    }
  }

  _makeVirtualNode(dbId, depth, tilesetData) {
    const td   = tilesetData || this._tilesetData;
    const db   = td.db;
    const bbox = db.boundingBoxes ? db.boundingBoxes[dbId] : undefined;
    const { checked, indeterminate } = td.getVisibilityState(dbId);
    return {
      dbId,
      depth,
      name:          (db.names && db.names[dbId]) || '<无名称>',
      type:          (db.types && db.types[dbId]) ?? -1,
      hasChildren:   td.children.has(dbId),
      expanded:      false,
      checked,
      indeterminate,
      hasBBox:       bbox !== null && bbox !== undefined,
      isInfoNode:    bbox === null,
    };
  }

  _expandNode(index) {
    const node = this._flatList[index];
    if (!node || !node.hasChildren || node.expanded) return;

    node.expanded = true;
    this._tilesetData.expandedDbIds.add(node.dbId);

    const showInfoNodes = this._tilesetData.showInfoNodes;
    const db            = this._tilesetData.db;
    const insertNodes   = [];

    const buildSub = (parentDbId, depth) => {
      const childIds = this._tilesetData.children.get(parentDbId) || [];
      for (const cid of childIds) {
        const isInfoNode = db.boundingBoxes ? db.boundingBoxes[cid] === null : false;
        if (isInfoNode && !showInfoNodes) continue;
        const cnode = this._makeVirtualNode(cid, depth);
        insertNodes.push(cnode);
        if (cnode.hasChildren && this._tilesetData.expandedDbIds.has(cid)) {
          cnode.expanded = true;
          buildSub(cid, depth + 1);
        }
      }
    };
    buildSub(node.dbId, node.depth + 1);

    this._flatList.splice(index + 1, 0, ...insertNodes);
    this._spacer.style.height = this._flatList.length * ROW_HEIGHT + 'px';
    this._clearAllRows();
    this._renderViewport();
  }

  _collapseNode(index) {
    const node = this._flatList[index];
    if (!node || !node.hasChildren || !node.expanded) return;

    node.expanded = false;
    this._tilesetData.expandedDbIds.delete(node.dbId);

    let count = 0;
    const baseDepth = node.depth;
    while (
      index + 1 + count < this._flatList.length &&
      this._flatList[index + 1 + count].depth > baseDepth
    ) { count++; }
    this._flatList.splice(index + 1, count);

    this._spacer.style.height = this._flatList.length * ROW_HEIGHT + 'px';
    this._clearAllRows();
    this._renderViewport();
  }

  _onScroll() {
    if (this._rafPending) return;
    this._rafPending = true;
    requestAnimationFrame(() => {
      this._rafPending = false;
      this._renderViewport();
    });
  }

  _renderViewport() {
    if (!this._tilesetData || this._flatList.length === 0) {
      this._clearAllRows();
      return;
    }
    const { start, end } = this._getVisibleRange();

    // Recycle out-of-range rows
    const toRecycle = [];
    this._renderedRows.forEach((el, idx) => {
      if (idx < start || idx > end) toRecycle.push(idx);
    });
    for (const idx of toRecycle) {
      this._recycleRow(this._renderedRows.get(idx));
      this._renderedRows.delete(idx);
    }

    // Render in-range rows
    for (let i = start; i <= end; i++) {
      if (this._renderedRows.has(i)) {
        // Refresh content unconditionally — flatList may have shifted after expand/collapse
        this._updateRow(this._renderedRows.get(i), this._flatList[i], i);
        continue;
      }
      const el = this._getOrCreateRow();
      this._updateRow(el, this._flatList[i], i);
      this._rowContainer.appendChild(el);
      this._renderedRows.set(i, el);
    }
  }

  _getVisibleRange() {
    const viewportH = this._scroller.clientHeight;
    const scrollTop = this._scroller.scrollTop;
    const rawStart  = Math.floor(scrollTop / ROW_HEIGHT);
    return {
      start: Math.max(0, rawStart - BUFFER_ROWS),
      end:   Math.min(this._flatList.length - 1,
                      rawStart + Math.ceil(viewportH / ROW_HEIGHT) + BUFFER_ROWS),
    };
  }

  _getOrCreateRow() {
    if (this._rowPool.length) return this._rowPool.pop();
    const el = document.createElement('div');
    el.className = 'ba-cst-row';

    const indent    = document.createElement('span');
    indent.className = 'ba-cst-indent';

    const expandIcon = document.createElement('span');
    expandIcon.className = 'ba-cst-expand-icon';
    expandIcon.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(el.dataset.index, 10);
      const node = this._flatList[idx];
      if (!node) return;
      if (node.expanded) this._collapseNode(idx);
      else               this._expandNode(idx);
    });

    const checkbox = document.createElement('input');
    checkbox.type      = 'checkbox';
    checkbox.className = 'ba-cst-checkbox';
    checkbox.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx  = parseInt(el.dataset.index, 10);
      const node = this._flatList[idx];
      if (!node) return;
      const visible = checkbox.checked;
      this._tilesetData.setVisible(node.dbId, visible);
      this._sceneTree._onVisibilityToggle(this._tilesetData, node.dbId, visible);
      this.refreshVisibleRows();
    });

    const nodeIcon = document.createElement('span');
    nodeIcon.className = 'ba-cst-node-icon';

    const nodeName = document.createElement('span');
    nodeName.className = 'ba-cst-node-name';
    // Use a short timer so that dblclick can cancel the pending single-click
    // action before it fires (avoids triggering _selectNode twice on dblclick).
    let _clickTimer = null;
    nodeName.addEventListener('click', (e) => {
      e.stopPropagation();
      clearTimeout(_clickTimer);
      _clickTimer = setTimeout(() => {
        const idx  = parseInt(el.dataset.index, 10);
        const node = this._flatList[idx];
        if (!node) return;
        this._selectNode(el, node);
      }, 220);
    });
    nodeName.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      clearTimeout(_clickTimer);
      const idx  = parseInt(el.dataset.index, 10);
      const node = this._flatList[idx];
      if (!node || !node.hasBBox) return;
      this._sceneTree._zoomToNode(this._tilesetData, node.dbId);
    });

    const zoomBtn = document.createElement('button');
    zoomBtn.className   = 'ba-cst-zoom-btn';
    zoomBtn.textContent = '⊙';
    zoomBtn.title       = '缩放到此节点（双击节点名称也可缩放）';
    zoomBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx  = parseInt(el.dataset.index, 10);
      const node = this._flatList[idx];
      if (!node || !node.hasBBox) return;
      this._sceneTree._zoomToNode(this._tilesetData, node.dbId);
    });

    el.appendChild(indent);
    el.appendChild(expandIcon);
    el.appendChild(checkbox);
    el.appendChild(nodeIcon);
    el.appendChild(nodeName);
    el.appendChild(zoomBtn);
    return el;
  }

  _updateRow(el, node, index) {
    el.dataset.index = index;
    el.style.top     = index * ROW_HEIGHT + 'px';

    el.classList.toggle('ba-cst-row--selected', node.dbId === this._selectedDbId);
    el.classList.toggle('ba-cst-row--info', node.isInfoNode);

    // indent
    const indent = el.querySelector('.ba-cst-indent');
    indent.style.width = (node.depth * INDENT_WIDTH) + 'px';

    // expand icon
    const expandIcon = el.querySelector('.ba-cst-expand-icon');
    if (node.hasChildren) {
      expandIcon.classList.remove('ba-cst-expand-icon--leaf');
      expandIcon.textContent = node.expanded ? '▼' : '▶';
    } else {
      expandIcon.classList.add('ba-cst-expand-icon--leaf');
      expandIcon.textContent = '▶';
    }

    // checkbox
    const checkbox = el.querySelector('.ba-cst-checkbox');
    checkbox.checked       = node.checked;
    checkbox.indeterminate = node.indeterminate;

    // node icon
    const nodeIcon = el.querySelector('.ba-cst-node-icon');
    nodeIcon.textContent = TYPE_ICONS[node.type] || '';

    // node name
    const nodeName = el.querySelector('.ba-cst-node-name');
    nodeName.textContent = node.name;
    nodeName.title       = node.name;
    nodeName.classList.toggle('ba-cst-node-name--info', node.isInfoNode);

    // zoom button
    const zoomBtn = el.querySelector('.ba-cst-zoom-btn');
    zoomBtn.classList.toggle('ba-cst-zoom-btn--disabled', !node.hasBBox);
  }

  _recycleRow(el) {
    if (el.parentNode) el.parentNode.removeChild(el);
    this._rowPool.push(el);
  }

  _selectNode(el, node) {
    // Toggle selection: clicking the already-selected node deselects it
    if (this._selectedDbId === node.dbId) {
      this._selectedDbId = -1;
      el.classList.remove('ba-cst-row--selected');
      this._sceneTree._onNodeDeselect(this._tilesetData);
      return;
    }
    // Deselect previous
    this._renderedRows.forEach((rowEl) => rowEl.classList.remove('ba-cst-row--selected'));
    this._selectedDbId = node.dbId;
    el.classList.add('ba-cst-row--selected');
    this._sceneTree._onNodeClick(this._tilesetData, node.dbId, node.name);
  }

  _clearAllRows() {
    this._renderedRows.forEach((el) => this._recycleRow(el));
    this._renderedRows.clear();
  }

  destroy() {
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    this._clearAllRows();
    this._rowPool.length = 0;
    if (this._scroller && this._scroller.parentNode) {
      this._scroller.parentNode.removeChild(this._scroller);
    }
  }
}

// ---------------------------------------------------------------------------
// PanelUI — floating panel DOM management
// ---------------------------------------------------------------------------
class PanelUI {
  constructor(sceneTree, container, cesiumUI) {
    this._sceneTree  = sceneTree;
    this._container  = container;
    this._cesiumUI   = cesiumUI;
    this._isExpanded = false;
    this._treeView   = null;
    this._retryTilesetData = null;

    this._btnHandle  = null;
    this._panel      = null;
    this._header     = null;
    this._title      = null;
    this._closeBtn   = null;
    this._select     = null;
    this._configBtn  = null;
    this._configPanel = null;
    this._msseSlider = null;
    this._msseValue  = null;
    this._mcobSelect = null;
    this._activeTilesetData = null;
    this._body       = null;
    this._resizeHandle = null;
    this._userMoved  = false;

    this._createDOM();
    this._setupDrag();
    this._setupResize();
  }

  _createDOM() {
    // Register button in cesiumUI toolbar
    this._btnHandle = this._cesiumUI.register({
      id:      'scene-tree',
      icon:    '🗂',
      title:   _cstt('toggle_btn_title'),
      onClick: () => this._onToggleBtnClick()
    });

    // Panel (expanded state, hidden initially)
    const panel = document.createElement('div');
    panel.className = 'ba-cst-panel ba-cst-panel--hidden';
    this._container.appendChild(panel);
    this._panel = panel;

    // Header
    const header = document.createElement('div');
    header.className = 'ba-cst-panel-header';
    panel.appendChild(header);
    this._header = header;

    const title = document.createElement('span');
    title.className   = 'ba-cst-panel-title';
    title.textContent = '场景树';
    header.appendChild(title);
    this._title = title;

    const closeBtn = document.createElement('button');
    closeBtn.className   = 'ba-cst-panel-close';
    closeBtn.textContent = '×';
    closeBtn.title       = '收起';
    closeBtn.addEventListener('click', () => this._onCloseBtnClick());
    header.appendChild(closeBtn);
    this._closeBtn = closeBtn;

    // Toolbar (dataset selector + config button)
    const toolbar = document.createElement('div');
    toolbar.className = 'ba-cst-panel-toolbar';
    panel.appendChild(toolbar);

    const select = document.createElement('select');
    select.className = 'ba-cst-dataset-select';
    select.addEventListener('change', () => this._onSelectChange());
    toolbar.appendChild(select);
    this._select = select;

    const configBtn = document.createElement('button');
    configBtn.className   = 'ba-cst-config-btn';
    configBtn.textContent = '⚙';
    configBtn.title       = _cstt('config_btn_title');
    configBtn.addEventListener('click', (e) => { e.stopPropagation(); this._toggleConfigPanel(); });
    toolbar.appendChild(configBtn);
    this._configBtn = configBtn;

    // Config panel (appears to the right of main panel)
    const configPanel = document.createElement('div');
    configPanel.className = 'ba-cst-config-panel ba-cst-config-panel--hidden';

    // Header row: title + close button
    const configHeader = document.createElement('div');
    configHeader.className = 'ba-cst-config-panel-header';

    const configTitle = document.createElement('div');
    configTitle.className   = 'ba-cst-config-panel-title';
    configTitle.textContent = _cstt('config_btn_title');
    configHeader.appendChild(configTitle);

    const configCloseBtn = document.createElement('button');
    configCloseBtn.className   = 'ba-cst-config-panel-close';
    configCloseBtn.textContent = '×';
    configCloseBtn.title       = _CST_ZH ? '关闭' : 'Close';
    configCloseBtn.addEventListener('click', () => this._toggleConfigPanel());
    configHeader.appendChild(configCloseBtn);
    configPanel.appendChild(configHeader);

    // maximumScreenSpaceError — slider
    const msseItem = document.createElement('div');
    msseItem.className = 'ba-cst-config-item';

    const msseLabel = document.createElement('label');
    msseLabel.className   = 'ba-cst-config-label';
    msseLabel.textContent = _cstt('msse_label');
    msseItem.appendChild(msseLabel);

    const msseRow = document.createElement('div');
    msseRow.className = 'ba-cst-config-slider-row';

    const msseSlider = document.createElement('input');
    msseSlider.type      = 'range';
    msseSlider.min       = '1';
    msseSlider.max       = '32';
    msseSlider.step      = '1';
    msseSlider.className = 'ba-cst-config-slider';
    msseRow.appendChild(msseSlider);

    const msseValue = document.createElement('span');
    msseValue.className = 'ba-cst-config-value';
    msseRow.appendChild(msseValue);

    msseSlider.addEventListener('input', () => this._onMsseChange());

    msseItem.appendChild(msseRow);
    configPanel.appendChild(msseItem);

    // maximumCacheOverflowBytes — select
    const mcobItem = document.createElement('div');
    mcobItem.className = 'ba-cst-config-item';

    const mcobLabel = document.createElement('label');
    mcobLabel.className   = 'ba-cst-config-label';
    mcobLabel.textContent = _cstt('mcob_label');
    mcobItem.appendChild(mcobLabel);

    const mcobSelect = document.createElement('select');
    mcobSelect.className = 'ba-cst-config-select';
    const mcobOptions = [
      { label: '0.5 GB', value: 536870912 },
      { label: '1.0 GB', value: 1073741824 },
      { label: '2.0 GB', value: 2147483648 },
      { label: _CST_ZH ? '不限制' : 'Unlimited', value: Number.MAX_VALUE },
    ];
    for (const opt of mcobOptions) {
      const el = document.createElement('option');
      el.value       = opt.value;
      el.textContent = opt.label;
      mcobSelect.appendChild(el);
    }
    mcobSelect.addEventListener('change', () => this._onMcobChange());
    mcobItem.appendChild(mcobSelect);
    configPanel.appendChild(mcobItem);

    this._container.appendChild(configPanel);   // 挂到 container，避免被 panel 的 overflow:hidden 裁剪
    this._configPanel = configPanel;
    this._msseSlider  = msseSlider;
    this._msseValue   = msseValue;
    this._mcobSelect  = mcobSelect;

    // Body (TreeView mount point)
    const body = document.createElement('div');
    body.className = 'ba-cst-panel-body';
    panel.appendChild(body);
    this._body = body;

    // Resize handle
    const resizeHandle = document.createElement('div');
    resizeHandle.className = 'ba-cst-resize-handle';
    panel.appendChild(resizeHandle);
    this._resizeHandle = resizeHandle;
  }

  _setupDrag() {
    let dragging = false, startX, startY, startLeft, startTop;

    this._header.addEventListener('mousedown', (e) => {
      if (e.target === this._closeBtn) return;
      dragging = true;
      this._userMoved = true;
      startX   = e.clientX;
      startY   = e.clientY;
      const rect = this._panel.getBoundingClientRect();
      const cRect = this._container.getBoundingClientRect();
      startLeft = rect.left - cRect.left;
      startTop  = rect.top  - cRect.top;
      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      this._panel.style.left = startLeft + dx + 'px';
      this._panel.style.top  = startTop  + dy + 'px';
      this._clampPosition();
      this._repositionConfigPanel();
    });

    document.addEventListener('mouseup', () => { dragging = false; });
  }

  _setupResize() {
    let resizing = false, startX, startY, startW, startH;

    this._resizeHandle.addEventListener('mousedown', (e) => {
      resizing = true;
      startX   = e.clientX;
      startY   = e.clientY;
      startW   = this._panel.offsetWidth;
      startH   = this._panel.offsetHeight;
      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!resizing) return;
      const newW = Math.max(240, startW + (e.clientX - startX));
      const newH = Math.max(200, startH + (e.clientY - startY));
      this._panel.style.width  = newW + 'px';
      this._panel.style.height = newH + 'px';
      this._clampPosition();
      this._repositionConfigPanel();
    });

    document.addEventListener('mouseup', () => { resizing = false; });
  }

  _clampPosition() {
    const cRect = this._container.getBoundingClientRect();
    const pRect = this._panel.getBoundingClientRect();
    let left = parseFloat(this._panel.style.left) || 0;
    let top  = parseFloat(this._panel.style.top)  || 0;
    const maxLeft = cRect.width  - pRect.width;
    const maxTop  = cRect.height - pRect.height;
    left = Math.max(0, Math.min(left, maxLeft));
    top  = Math.max(0, Math.min(top,  maxTop));
    this._panel.style.left = left + 'px';
    this._panel.style.top  = top  + 'px';
  }

  expand() {
    if (this._isExpanded) return;
    this._isExpanded = true;
    this._btnHandle.setActive(true);
    this._panel.classList.remove('ba-cst-panel--hidden');
    // Position panel next to toolbar (skip if user already moved it)
    if (!this._userMoved) {
      this.reposition();
    }
    this._cesiumUI.registerPanel(this._panel);
    // Lazy-create TreeView
    if (!this._treeView) {
      this._treeView = new TreeView(this._body, this._sceneTree);
    }
  }

  collapse() {
    if (!this._isExpanded) return;
    this._isExpanded = false;
    this._panel.classList.add('ba-cst-panel--hidden');
    this._btnHandle.setActive(false);
    this._cesiumUI.unregisterPanel(this._panel);
    // Close config panel when main panel collapses
    if (this._configPanel) {
      this._configPanel.classList.add('ba-cst-config-panel--hidden');
      if (this._configBtn) this._configBtn.classList.remove('ba-cst-config-btn--active');
    }
  }

  /**
   * Position panel next to toolbar strip, then cascade to avoid overlap.
   */
  reposition() {
    const panel     = this._panel;
    const stripRect = this._cesiumUI.getStripRect();
    const cRect     = this._container.getBoundingClientRect();

    let left, top;
    if (this._cesiumUI.direction === 'vertical') {
      top  = stripRect.top   - cRect.top;
      left = stripRect.right - cRect.left + 6;
    } else {
      top  = stripRect.bottom - cRect.top  + 6;
      left = stripRect.left   - cRect.left;
    }

    const pos = this._cesiumUI.findFreePosition(left, top, panel);
    panel.style.left = pos.left + 'px';
    panel.style.top  = pos.top  + 'px';
  }

  updateDropdown(tilesetDataList, activeTilesetData) {
    const select = this._select;
    const prevValue = select.value;
    select.innerHTML = '';
    if (tilesetDataList.length === 0) {
      const opt = document.createElement('option');
      opt.value       = '';
      opt.textContent = _cstt('no_dataset');
      opt.disabled    = true;
      select.appendChild(opt);
      this._activeTilesetData = null;
      if (this._configBtn) this._configBtn.disabled = true;
      return;
    }
    if (this._configBtn) this._configBtn.disabled = false;
    for (const td of tilesetDataList) {
      const opt = document.createElement('option');
      opt.value       = td.label;
      opt.textContent = td.label;
      opt.dataset.key = tilesetDataList.indexOf(td);
      select.appendChild(opt);
    }
    // Restore selection or select active
    if (activeTilesetData) {
      select.value = activeTilesetData.label;
    } else if (prevValue) {
      select.value = prevValue;
    }
    // Store list reference for onSelectChange
    this._tilesetDataList   = tilesetDataList;
    this._activeTilesetData = activeTilesetData || null;
    this._updateConfigPanel();
  }

  showLoading() {
    this._clearBody();
    const msg = document.createElement('div');
    msg.className   = 'ba-cst-status-msg';
    msg.textContent = _cstt('loading_tree');
    this._body.appendChild(msg);
  }

  showStatus(message) {
    this._clearBody();
    const msg = document.createElement('div');
    msg.className   = 'ba-cst-status-msg';
    msg.textContent = message;
    this._body.appendChild(msg);
  }

  showError(message, retryTilesetData) {
    this._clearBody();
    this._retryTilesetData = retryTilesetData;
    const errDiv = document.createElement('div');
    errDiv.className   = 'ba-cst-error-msg';
    errDiv.textContent = message;
    this._body.appendChild(errDiv);

    const retryBtn = document.createElement('button');
    retryBtn.className   = 'ba-cst-retry-btn';
    retryBtn.textContent = _cstt('retry');
    retryBtn.addEventListener('click', () => {
      if (this._retryTilesetData) {
        this._retryTilesetData.indexLoaded  = false;
        this._retryTilesetData.indexLoading = false;
        this._retryTilesetData.indexError   = null;
        this._sceneTree._loadAndRender(this._retryTilesetData);
      }
    });
    this._body.appendChild(retryBtn);
  }

  showTree(tilesetData) {
    this._clearBody();
    if (!this._treeView) {
      this._treeView = new TreeView(this._body, this._sceneTree);
    } else {
      // Re-attach body if it was cleared
      if (!this._body.contains(this._treeView._scroller)) {
        this._body.appendChild(this._treeView._scroller);
      }
    }
    this._treeView.render(tilesetData);
  }

  _clearBody() {
    // Remove all children unconditionally. showTree() re-attaches the
    // treeView scroller when needed, so status/error messages are never
    // obscured by a lingering scroller element.
    while (this._body.firstChild) {
      this._body.removeChild(this._body.firstChild);
    }
  }

  _onToggleBtnClick() {
    if (this._isExpanded) {
      this.collapse();
    } else {
      this.expand();
      this._sceneTree._onPanelExpanded();
    }
  }

  _onCloseBtnClick() {
    this.collapse();
  }

  _toggleConfigPanel() {
    if (!this._configPanel) return;
    const hidden = this._configPanel.classList.toggle('ba-cst-config-panel--hidden');
    this._configBtn.classList.toggle('ba-cst-config-btn--active', !hidden);
    if (!hidden) this._repositionConfigPanel();
  }

  _repositionConfigPanel() {
    if (!this._configPanel || this._configPanel.classList.contains('ba-cst-config-panel--hidden')) return;
    const pRect = this._panel.getBoundingClientRect();
    const cRect = this._container.getBoundingClientRect();
    this._configPanel.style.left = (pRect.right - cRect.left + 6) + 'px';
    this._configPanel.style.top  = (pRect.top  - cRect.top)       + 'px';
  }

  _onMsseChange() {
    const v = parseInt(this._msseSlider.value, 10);
    this._msseValue.textContent = v;
    if (this._activeTilesetData) {
      this._activeTilesetData.tileset.maximumScreenSpaceError = v;
    }
  }

  _onMcobChange() {
    if (!this._activeTilesetData) return;
    const v = parseFloat(this._mcobSelect.value);
    this._activeTilesetData.tileset.maximumCacheOverflowBytes = v;
  }

  _updateConfigPanel() {
    if (!this._msseSlider) return;
    const td = this._activeTilesetData;
    if (!td) return;

    // maximumScreenSpaceError
    const rawMsse = td.tileset.maximumScreenSpaceError;
    const msse    = rawMsse != null ? Math.min(32, Math.max(1, Math.round(rawMsse))) : 16;
    this._msseSlider.value      = msse;
    this._msseValue.textContent = msse;

    // maximumCacheOverflowBytes — pick closest preset
    const rawMcob  = td.tileset.maximumCacheOverflowBytes;
    const presets  = [536870912, 1073741824, 2147483648, Number.MAX_VALUE];
    let   bestIdx  = 0;
    let   bestDiff = Infinity;
    for (let i = 0; i < presets.length; i++) {
      const diff = Math.abs(presets[i] - rawMcob);
      if (diff < bestDiff) { bestDiff = diff; bestIdx = i; }
    }
    this._mcobSelect.selectedIndex = bestIdx;
  }

  _onSelectChange() {
    if (!this._tilesetDataList) return;
    const idx = this._select.selectedIndex;
    if (idx < 0 || idx >= this._tilesetDataList.length) return;
    const td = this._tilesetDataList[idx];
    this._sceneTree._selectTileset(td.tileset);
  }

  destroy() {
    if (this._treeView) this._treeView.destroy();
    if (this._btnHandle) this._btnHandle.remove();
    if (this._configPanel && this._configPanel.parentNode) {
      this._configPanel.parentNode.removeChild(this._configPanel);
    }
    if (this._panel && this._panel.parentNode) {
      this._panel.parentNode.removeChild(this._panel);
    }
  }
}

// ---------------------------------------------------------------------------
// SceneTree — main class
// ---------------------------------------------------------------------------
class SceneTree {
  constructor(viewer, options) {
    this._viewer          = viewer;
    this._config          = Object.assign({ showInfoNodes: false }, options || {});
    this._tilesetDataMap  = new Map();  // Map<Cesium3DTileset, TilesetData>
    this._activeTileset   = null;
    this._panelUI         = null;
    // Prevents circular trigger when scene-tree itself sets viewer.selectedEntity
    this._suppressPickSync = false;

    this._primitiveAddedBind      = this._onPrimitiveAdded.bind(this);
    this._primitiveRemovedBind    = this._onPrimitiveRemoved.bind(this);
    this._selectedEntityChangedBind = this._onSelectedEntityChanged.bind(this);
    this._selectionChangedBind    = this._onSelectionChanged.bind(this);

    this._init();
  }

  _init() {
    if (typeof CesiumUIMixin !== 'function' && !this._viewer.cesiumUI) {
      console.error('[cesium-scene-tree] @bimangle/cesium-ui is required. Please include it before cesium-scene-tree.');
      return;
    }
    _injectCSS();

    // Ensure viewer.container is position:relative for absolute children
    const containerStyle = this._viewer.container.style;
    if (!containerStyle.position || containerStyle.position === 'static') {
      containerStyle.position = 'relative';
    }

    // Ensure cesiumUI is initialized
    CesiumUIMixin(this._viewer);
    this._panelUI = new PanelUI(this, this._viewer.container, this._viewer.cesiumUI);

    const primitives = this._viewer.scene.primitives;
    if (primitives.primitiveAdded) {
      primitives.primitiveAdded.addEventListener(this._primitiveAddedBind);
    }
    if (primitives.primitiveRemoved) {
      primitives.primitiveRemoved.addEventListener(this._primitiveRemovedBind);
    }

    // Reverse sync: Cesium scene pick -> scene tree selection
    // Prefer infoAccessor.selectionChanged (public API v2.0+); fall back to selectedEntityChanged.
    const ia = this._viewer.infoAccessor;
    if (ia && ia.selectionChanged) {
      ia.selectionChanged.addEventListener(this._selectionChangedBind);
      this._infoAccessorForCleanup = ia;
    } else if (this._viewer.selectedEntityChanged) {
      this._viewer.selectedEntityChanged.addEventListener(this._selectedEntityChangedBind);
    }

    this._scanExistingPrimitives();
  }

  _scanExistingPrimitives() {
    const primitives = this._viewer.scene.primitives;
    const len = primitives.length;
    for (let i = 0; i < len; i++) {
      this._tryAddTileset(primitives.get(i));
    }
  }

  _onPrimitiveAdded(primitive) {
    this._tryAddTileset(primitive);
  }

  _onPrimitiveRemoved(primitive) {
    this._removeTileset(primitive);
  }

  _tryAddTileset(primitive) {
    if (!_isTileset(primitive)) return;
    const tileset = primitive;
    if (this._tilesetDataMap.has(tileset)) return;

    const check = () => {
      if (this._tilesetDataMap.has(tileset)) return;

      const td = new TilesetData(tileset, this._config.showInfoNodes);
      td.hasSceneTree = tileset.asset?.extras?.engine?.info === true;

      if (td.hasSceneTree) {
        td._onLoadBind   = (tile) => _processTileFeatures(tile, (f) => td.onFeatureLoad(f));
        td._onUnloadBind = (tile) => _processTileFeatures(tile, (f) => td.onFeatureUnload(f));
        tileset.tileLoad.addEventListener(td._onLoadBind);
        tileset.tileUnload.addEventListener(td._onUnloadBind);
      }

      this._tilesetDataMap.set(tileset, td);
      this._panelUI.updateDropdown(
        [...this._tilesetDataMap.values()],
        this._activeTileset ? this._tilesetDataMap.get(this._activeTileset) : null
      );

      if (!this._activeTileset) this._selectTileset(tileset);
    };

    if (tileset.ready) {
      check();
    } else {
      Promise.resolve(tileset.readyPromise).then(check).catch(() => {});
    }
  }

  _removeTileset(primitive) {
    if (!_isTileset(primitive)) return;
    const tileset = primitive;
    const td = this._tilesetDataMap.get(tileset);
    if (!td) return;

    td.destroy();
    this._tilesetDataMap.delete(tileset);

    if (this._activeTileset === tileset) {
      this._activeTileset = null;
      // Switch to first remaining tileset if any
      const first = [...this._tilesetDataMap.keys()][0];
      if (first) {
        this._selectTileset(first);
      } else {
        this._panelUI.updateDropdown([], null);
        this._panelUI.showLoading(); // show empty state via "暂无数据集"
      }
    } else {
      this._panelUI.updateDropdown(
        [...this._tilesetDataMap.values()],
        this._tilesetDataMap.get(this._activeTileset) || null
      );
    }
  }

  _selectTileset(tileset) {
    this._activeTileset = tileset;
    const td = this._tilesetDataMap.get(tileset);
    if (!td) return;
    this._panelUI.updateDropdown([...this._tilesetDataMap.values()], td);
    if (this._panelUI._isExpanded) {
      this._loadAndRender(td);
    }
  }

  // Called when panel is first expanded
  _onPanelExpanded() {
    if (this._activeTileset) {
      const td = this._tilesetDataMap.get(this._activeTileset);
      if (td) this._loadAndRender(td);
    }
  }

  async _loadAndRender(tilesetData) {
    if (!tilesetData.hasSceneTree) {
      this._panelUI.showStatus(_cstt('no_scene_tree'));
      return;
    }

    if (tilesetData.indexLoaded) {
      this._panelUI.showTree(tilesetData);
      return;
    }
    if (tilesetData.indexLoading) return;

    tilesetData.indexLoading = true;
    this._panelUI.showLoading();

    try {
      const url  = _tilesetBasePath(tilesetData.tileset) + '/info/index.json';
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status} ${resp.statusText}`);
      const json = await resp.json();

      tilesetData.db = json.db;
      tilesetData.buildChildrenMap();
      tilesetData.expandedDbIds = new Set([tilesetData.db.rootDbId]);
      tilesetData.indexLoaded   = true;
      tilesetData.indexError    = null;

      // Update dropdown label with root node name
      const rootName = json.db.names?.[json.db.rootDbId];
      if (rootName) tilesetData.label = rootName;
      this._panelUI.updateDropdown(
        [...this._tilesetDataMap.values()],
        tilesetData
      );

      this._panelUI.showTree(tilesetData);
    } catch (e) {
      tilesetData.indexError   = e.message;
      tilesetData.indexLoading = false;
      this._panelUI.showError(`${_cstt('load_failed')}${e.message}`, tilesetData);
      return;
    }
    tilesetData.indexLoading = false;
  }

  _zoomToNode(tilesetData, dbId) {
    const box = tilesetData.db.boundingBoxes ? tilesetData.db.boundingBoxes[dbId] : null;
    if (!box) return;

    const [minX, minY, minZ, maxX, maxY, maxZ] = box;

    // Build bounding sphere in local coordinates, then apply tileset transform.
    // This works for both ECEF mode (transform is identity-like) and ENU mode
    // (transform converts local → ECEF). Pattern mirrors cesium-info-accessor._getFeatureBoundingSphere.
    const sphere = Cesium.BoundingSphere.fromCornerPoints(
      new Cesium.Cartesian3(minX, minY, minZ),
      new Cesium.Cartesian3(maxX, maxY, maxZ)
    );
    Cesium.BoundingSphere.transform(
      sphere,
      tilesetData.tileset.root.computedTransform,
      sphere
    );

    const camera = this._viewer.scene.camera;
    camera.flyToBoundingSphere(sphere, {
      offset: new Cesium.HeadingPitchRange(camera.heading, camera.pitch, 0)
    });
  }

  _onNodeClick(tilesetData, dbId, name) {
    // Sync with cesium-info-accessor via public API (v2.0+)
    const ia = this._viewer.infoAccessor;
    if (ia && typeof ia.select === 'function') {
      // Ensure infoAccessor has this tileset attached
      if (!ia._tilesets.has(tilesetData.tileset)) {
        ia.attach(tilesetData.tileset);
      }

      const features   = tilesetData.dbIdToFeatures.get(dbId);
      const feature    = features && features.length > 0 ? features[0] : null;
      const repFeature = feature || tilesetData.findAnyDescendantFeature(dbId);
      const descendants = feature ? null : tilesetData.collectDescendants(dbId);

      this._suppressPickSync = true;
      try {
        ia.select(tilesetData.tileset, dbId, {
          feature:      feature     || undefined,
          repFeature:   repFeature  || undefined,
          descendants:  descendants || undefined,
          name:         name,
        });
      } finally {
        this._suppressPickSync = false;
      }
    }
    // User-supplied callback
    if (typeof this._config.onNodeSelect === 'function') {
      this._config.onNodeSelect(tilesetData.tileset, dbId, name);
    }
  }

  _onNodeDeselect(tilesetData) {
    // Clear infoAccessor selection via public API
    const ia = this._viewer.infoAccessor;
    if (ia && typeof ia.clearSelection === 'function') {
      this._suppressPickSync = true;
      try {
        ia.clearSelection();
      } finally {
        this._suppressPickSync = false;
      }
    }
  }

  // Called when infoAccessor.selectionChanged fires.
  // Rule: ignore when panel is collapsed; if different tileset, switch first.
  _onSelectionChanged({ tileset, dbId }) {
    if (this._suppressPickSync) return;

    // Ignore when panel is collapsed
    if (!this._panelUI._isExpanded) return;

    if (!tileset || dbId < 0) {
      this._clearTreeSelection();
      return;
    }

    const td = this._tilesetDataMap.get(tileset);
    if (!td) return;

    if (this._activeTileset !== tileset) {
      // Need to switch dataset first, then select node
      this._switchDatasetAndSelect(td, dbId);
      return;
    }

    if (!td.indexLoaded) return;
    this._selectNodeInTree(td, dbId);
  }

  // Called when viewer.selectedEntity changes (fallback for Cesium native picking
  // when infoAccessor is not present or doesn't emit selectionChanged).
  _onSelectedEntityChanged(entity) {
    if (this._suppressPickSync) return;

    const ia = this._viewer.infoAccessor;
    if (!ia || !ia._selectedEntity) {
      if (!entity) this._clearTreeSelection();
      return;
    }

    if (entity !== ia._selectedEntity) {
      this._clearTreeSelection();
      return;
    }

    this._onSelectionChanged({ tileset: ia.selectedTileset, dbId: ia.selectedDbId });
  }

  // Switches the displayed dataset, shows a status message, waits up to 60 s,
  // then selects the target node.
  _switchDatasetAndSelect(tilesetData, dbId) {
    this._panelUI.showStatus(_cstt('switching_dataset'));
    this._selectTileset(tilesetData.tileset);

    const TIMEOUT_MS = 60000;
    const POLL_MS    = 80;
    let   elapsed    = 0;

    const poll = setInterval(() => {
      elapsed += POLL_MS;

      if (tilesetData.indexError) {
        clearInterval(poll);
        this._panelUI.showError(
          `${_cstt('switch_failed')}${tilesetData.indexError}`,
          tilesetData
        );
        return;
      }

      if (elapsed >= TIMEOUT_MS) {
        clearInterval(poll);
        this._panelUI.showStatus(_cstt('switch_timeout'));
        return;
      }

      if (!tilesetData.indexLoaded) return;

      clearInterval(poll);
      this._panelUI.showTree(tilesetData);
      this._selectNodeInTree(tilesetData, dbId);
    }, POLL_MS);
  }

  // Expands the path from root down to dbId, scrolls to the node, and selects it.
  _selectNodeInTree(tilesetData, dbId) {
    const tv = this._panelUI._treeView;
    if (!tv || tv._tilesetData !== tilesetData) return;

    // Already selected — nothing to do
    if (tv._selectedDbId === dbId) return;

    // Build ancestor path from root to dbId
    const path = tilesetData.getAncestors(dbId);
    if (!path) return;

    // Expand all ancestors (not the node itself)
    let changed = false;
    for (let i = 0; i < path.length - 1; i++) {
      const ancestor = path[i];
      if (!tilesetData.expandedDbIds.has(ancestor)) {
        tilesetData.expandedDbIds.add(ancestor);
        changed = true;
      }
    }

    // Rebuild flatList if any ancestor was newly expanded
    if (changed) {
      tv._clearAllRows();
      tv._buildFlatList(tilesetData);
      tv._spacer.style.height = tv._flatList.length * ROW_HEIGHT + 'px';
    }

    // Find the index of the target node in the flatList
    const idx = tv._flatList.findIndex((n) => n.dbId === dbId);
    if (idx < 0) return;

    // Update selection state
    tv._selectedDbId = dbId;
    // Scroll to the node so it is visible (center it roughly in the viewport)
    const targetScrollTop = Math.max(0, idx * ROW_HEIGHT - tv._scroller.clientHeight / 2);
    tv._scroller.scrollTop = targetScrollTop;
    tv._renderViewport();

    // Mark the row element as selected (it may have just been rendered)
    const rowEl = tv._renderedRows.get(idx);
    if (rowEl) rowEl.classList.add('ba-cst-row--selected');
  }

  // Clears the current tree selection without triggering infoAccessor.
  _clearTreeSelection() {
    const tv = this._panelUI && this._panelUI._treeView;
    if (!tv || tv._selectedDbId < 0) return;
    tv._renderedRows.forEach((el) => el.classList.remove('ba-cst-row--selected'));
    tv._selectedDbId = -1;
  }

  _onVisibilityToggle(tilesetData, dbId, visible) {
    // Hook for future extensions; current logic is fully handled in TilesetData.setVisible
  }

  destroy() {
    const primitives = this._viewer.scene.primitives;
    if (primitives.primitiveAdded) {
      primitives.primitiveAdded.removeEventListener(this._primitiveAddedBind);
    }
    if (primitives.primitiveRemoved) {
      primitives.primitiveRemoved.removeEventListener(this._primitiveRemovedBind);
    }
    if (this._infoAccessorForCleanup && this._infoAccessorForCleanup.selectionChanged) {
      this._infoAccessorForCleanup.selectionChanged.removeEventListener(this._selectionChangedBind);
    }
    if (this._viewer.selectedEntityChanged) {
      this._viewer.selectedEntityChanged.removeEventListener(this._selectedEntityChangedBind);
    }
    this._tilesetDataMap.forEach((td) => td.destroy());
    this._tilesetDataMap.clear();
    this._panelUI.destroy();
  }
}

// ---------------------------------------------------------------------------
// Mixin entry point
// ---------------------------------------------------------------------------
function SceneTreeMixin(viewer, options) {
  if (viewer.hasOwnProperty('sceneTree')) return;
  const st = new SceneTree(viewer, options);
  Object.defineProperty(viewer, 'sceneTree', { get: () => st });
}

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------
function _injectCSS() {
  const id = 'ba-cst-styles';
  if (document.getElementById(id)) return;
  const style = document.createElement('style');
  style.id          = id;
  style.textContent = CST_CSS;
  document.head.appendChild(style);
}

function _isTileset(primitive) {
  return primitive && primitive instanceof Cesium.Cesium3DTileset;
}

function _tilesetBasePath(tileset) {
  const url      = tileset.resource?.url || tileset.url || '';
  const cleanUrl = url.indexOf('?') >= 0 ? url.substring(0, url.indexOf('?')) : url;
  const lastSlash = cleanUrl.lastIndexOf('/');
  return lastSlash >= 0 ? cleanUrl.substring(0, lastSlash) : '.';
}

function _tilesetUrlLabel(tileset) {
  // Rule 1: prefer explicit title from asset extras
  const title = tileset.asset?.extras?.title;
  if (title && typeof title === 'string' && title.trim()) return title.trim();

  // Rule 2: derive from URL
  const url      = tileset.resource?.url || tileset.url || '(unknown)';
  const cleanUrl = url.indexOf('?') >= 0 ? url.substring(0, url.indexOf('?')) : url;
  const lastSlash  = cleanUrl.lastIndexOf('/');
  const fileName   = lastSlash >= 0 ? cleanUrl.substring(lastSlash + 1) : cleanUrl;

  if (fileName !== 'tileset.json') return fileName;

  // File is named 'tileset.json' — use the parent path segment instead.
  // If there is no parent path the URL root (domain or the string itself) is used.
  if (lastSlash < 0) return fileName;          // pure relative with no slashes
  const parentPath     = cleanUrl.substring(0, lastSlash);
  const parentLastSlash = parentPath.lastIndexOf('/');
  const parentSegment  = parentLastSlash >= 0
    ? parentPath.substring(parentLastSlash + 1)  // normal parent dir name
    : parentPath;                                 // no further slash: use whole parentPath (e.g. domain)
  return (parentSegment && parentSegment !== '.' && parentSegment !== '..')
    ? parentSegment
    : fileName;
}

function _featureDbId(feature) {
  if (feature && typeof feature.getProperty === 'function') {
    const v = feature.getProperty('DbId');
    if (v !== undefined && v !== null) return parseInt(v, 10);
  }
  return -1;
}

function _processTileFeatures(tile, callback) {
  const content = tile.content;
  if (!content) return;
  const innerContents = content.innerContents;
  if (Cesium.defined(innerContents)) {
    for (const ic of innerContents) {
      for (let i = 0; i < ic.featuresLength; i++) callback(ic.getFeature(i));
    }
  } else {
    for (let i = 0; i < content.featuresLength; i++) callback(content.getFeature(i));
  }
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------
// Browser global (IIFE build)
if (typeof window !== 'undefined') {
  window.SceneTree      = SceneTree;
  window.SceneTreeMixin = SceneTreeMixin;
}

// ESM
export { SceneTree, SceneTreeMixin };
