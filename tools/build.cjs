// Static release build. Run with Node and esbuild 0.25.12 installed.
// node tools/build.cjs [output directory]. Existing media is served unchanged.
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const esbuild=require('esbuild')
const root=path.resolve(__dirname,'..')
const output=process.argv[2]?path.resolve(process.argv[2]):root
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replace(/\r\n/g,'\n')
const write=(name,body)=>fs.writeFileSync(path.join(output,name),body)
const html=read('index.html')
const catalog=new Set(['catalog.js','collection-floors.js','model-floors.js'])
function sources(block){
 const manifest=block.match(/<!-- sources: (.*?) -->/)
 const files=manifest?manifest[1].split(' '):[...block.matchAll(/(?:src|href)="([\w.-]+)\?/g)].map(m=>m[1])
 if(!files.length||files.some(name=>!/^[-\w]+\.(css|js)$/.test(name)))throw Error('Missing source file list')
 return files
}
const bundles=new Map()
function compile(name,files){
 const loader=path.extname(name).slice(1)
 const source=files.map(read).join(loader==='css'?'\n':'\n;\n')
 const result=esbuild.transformSync(source,{loader,charset:'utf8',minifyWhitespace:true,
  minifyIdentifiers:loader==='js',legalComments:'inline',logLevel:'silent'})
 if(result.warnings.length)throw Error(JSON.stringify(result.warnings))
 const version=createHash('sha256').update(result.code).digest('hex').slice(0,12)
 bundles.set(name,result.code)
 const url=name+'?v='+version
 console.log(name,files.length,Buffer.byteLength(source),'->',Buffer.byteLength(result.code))
 return loader==='css'?'<link rel="stylesheet" href="'+url+'">':'<script defer src="'+url+'"></script>'
}
// Preserve order and classic-script globals. Keep the large price tables separately cacheable.
const built=html.replace(/(?:<!-- sources: [^>]+ -->\n)?(?:<link rel="stylesheet" href="[^"]+">\s*)+/,block=>{
 const list=sources(block)
 return '<!-- sources: '+list.join(' ')+' -->\n'+compile('ui.min.css',list)+'\n'
}).replace(/(?:<!-- sources: [^>]+ -->\n)?(?:<script defer src="[^"]+"><\/script>\s*)+/,block=>{
 const list=sources(block)
 return '<!-- sources: '+list.join(' ')+' -->\n'+compile('prices.min.js',list.filter(s=>catalog.has(s)))+'\n'+compile('client.min.js',list.filter(s=>!catalog.has(s)))+'\n'
})
if(bundles.size!==3)throw Error('Unexpected HTML entry point')
fs.mkdirSync(output,{recursive:true})
// The dedicated worker is fetched by URL as well as sharing the matcher
// in the client bundle. Keep both versions in sync in a separate output tree.
if(output!==root)write('catalog-worker.js',read('catalog-worker.js'))
for(const [file,body] of bundles)write(file,body)
write('index.html',built)
