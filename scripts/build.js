import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { babel } from '@rollup/plugin-babel';
import commonjs from '@rollup/plugin-commonjs';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import replace from '@rollup/plugin-replace';
import { rollup } from 'rollup';

const source = resolve('src');
const target = resolve('dist');

if (existsSync(target)) {
  rmSync(target, { recursive: true, force: true });
}

mkdirSync(target, { recursive: true });
cpSync(resolve(source, 'index.html'), resolve(target, 'index.html'));
cpSync(resolve(source, 'styles.css'), resolve(target, 'styles.css'));

const bundle = await rollup({
  input: resolve(source, 'index.jsx'),
  plugins: [
    replace({
      preventAssignment: true,
      'process.env.NODE_ENV': JSON.stringify('production')
    }),
    nodeResolve({
      browser: true,
      extensions: ['.js', '.jsx']
    }),
    commonjs(),
    babel({
      babelHelpers: 'bundled',
      extensions: ['.js', '.jsx'],
      presets: [['@babel/preset-react', { runtime: 'automatic' }]]
    })
  ]
});

await bundle.write({
  file: resolve(target, 'index.js'),
  format: 'esm',
  sourcemap: true
});

await bundle.close();

console.log(`Frontend listo en ${target}`);
