import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {read} from '../native/results.mjs'
const walk=d=>readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(join(d,x.name)):[join(d,x.name)])
const files=[...walk('apps'),...walk('engines'),...walk('tests'),...walk('native').filter(f=>f.endsWith('.mjs')),'tests.js'].filter(f=>/\.(js|mjs|css)$/.test(f))
const bad=[]
for(const f of files){const text=readFileSync(f,'utf8')
 text.split('\n').forEach((line,i)=>{if(/^\s*(\/\/|\/\*)/.test(line))bad.push(`${f}:${i+1} code comment`)})
 if(f.startsWith('engines')&&/\b(document|window|localStorage|sessionStorage)\b|from\s+'[^']*apps\//.test(text))bad.push(f+' engine must not reach the DOM, storage or app code')
 if(f.startsWith('apps')&&/from\s+'[^']*engines\//.test(text))bad.push(f+' app must not import engine internals')
}
for(const f of [...walk('apps'),'index.html']){if(!/\.(js|html)$/.test(f))continue;const text=readFileSync(f,'utf8');for(const [name,pattern] of [['pop-up',/\b(confirm|alert|prompt)\(/],['tooltip',/\.title\s*=(?!=)|\stitle="/],['select',/<select|'select',|createElement\('select'\)/],['search, number or checkbox input',/type="(search|number|checkbox|radio|range|date|color)"/]])if(pattern.test(text))bad.push(`${f} uses a native ${name}`)}
if(/(src|href)="https?:/.test(readFileSync('index.html','utf8')))bad.push('index.html loads a remote asset')
const wanted=JSON.stringify([['F01','15'],['T09','[Desk,Lamp]'],['Q05','REFUSED: a, "b"']]),rows=JSON.parse(wanted)
const quote=x=>'"'+x.replaceAll('"','""')+'"'
for(const [shape,text] of [['tabs','\uFEFF[case]\t[value]\r\n'+rows.map(x=>x.join('\t')).join('\r\n')],['numbered','\n'+rows.map((x,i)=>[i+1,...x].join('\t')).join('\n')],['csv','[case],[value]\n'+rows.map(x=>x.map(quote).join(',')).join('\n')]])
 if(JSON.stringify([...read(text)])!==wanted)bad.push('native/results.mjs cannot read a '+shape+' copy: '+JSON.stringify([...read(text)]))
for(const x of bad)console.log('::error::'+x)
console.log(`${files.length} files · ${bad.length} findings`)
process.exit(bad.length?1:0)
