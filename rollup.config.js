import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';

export default {
  input: 'src/cesium-scene-tree.js',
  output: {
    file: 'dist/cesium-scene-tree.js',
    format: 'iife',
    name: 'CesiumSceneTree',
    globals: { cesium: 'Cesium', '@bimangle/cesium-ui': 'CesiumUI' }
  },
  external: ['cesium', '@bimangle/cesium-ui'],
  plugins: [resolve(), commonjs()]
};
