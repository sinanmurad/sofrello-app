import {build} from 'esbuild';import fs from 'node:fs';
const v=JSON.parse(fs.readFileSync('package.json')).version,q=n=>JSON.stringify(process.env[n]||''),url=process.env.READ_URL||'';
if(url&&!/^https:\/\//.test(url))throw new Error('READ_URL https olmali');
if(process.env.RELEASE&&!/^appl_[A-Za-z0-9]+$/.test(process.env.RC_IOS_KEY||''))throw new Error('RC_IOS_KEY eksik: odemesiz surum cikmaz');
fs.rmSync('www',{recursive:true,force:true});fs.mkdirSync('www/fonts',{recursive:true});
await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',target:'safari16',outfile:'www/app.js',legalComments:'none',define:{__RC_IOS_KEY__:q('RC_IOS_KEY'),__READ_URL__:q('READ_URL'),__READ_KEY__:q('READ_KEY'),__VERSION__:JSON.stringify(v)}});
fs.writeFileSync('www/index.html',fs.readFileSync('src/index.html','utf8').replace('__CONNECT__',url?new URL(url).origin:''));fs.copyFileSync('src/app.css','www/app.css');
const f='node_modules/@fontsource-variable/';fs.copyFileSync(f+'bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2','www/fonts/bricolage.woff2');fs.copyFileSync(f+'figtree/files/figtree-latin-wght-normal.woff2','www/fonts/figtree.woff2');
console.log('www hazir',v,url?'fis okuma acik':'fis okuma kapali');
