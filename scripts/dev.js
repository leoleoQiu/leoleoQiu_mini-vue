import minimist  from "minimist";
import { resolve } from "path";
import { fileURLToPath } from 'url'
import exbuild from "esbuild";
const args = minimist(process.argv.slice(2));

const __dirname = import.meta.dirname
const target = args._[0] || 'common';
const format = args.f || 'esm';

const entry = resolve(__dirname,'../packages/' + target + '/src/index.ts')
const pkg = resolve(__dirname,'../packages/' + target + '/package.json')

exbuild.context({
  entryPoints: [entry],//入口文件
  outfile: resolve(__dirname,'../packages/' + target + '/dist/' + target + format + '.js'),//出口
  bundle: true,// 会打包在一起
  platform: 'browser', // 打包后给浏览器使用
  sourcemap: true,// 可以调试源代码
  format,// cjs ems iife,
  globalName: pkg.buildOptions?.name,// 打包后全局变量的名字(主要用于 iife格式)
}).then(ctx => {
  console.log('start')
  // 监听文件变化，自动编译
  ctx.watch().then(() => {
    console.log('正在监听文件变化，当文件变化时会自动编译...')
  })
})