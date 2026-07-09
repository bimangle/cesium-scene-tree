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
