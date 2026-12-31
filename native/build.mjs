import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {tables,relationships,measures,cases,questions,followups,known,encode} from './spec.mjs'
import {read} from './results.mjs'
import {load,empty} from '../apps/d/files.js'
import {functions} from '../engines/dax/parser.js'
import {schema} from '../engines/dax/model.js'
import {materialize} from '../engines/dax/tables.js'
import {run} from '../engines/dax/run.js'
const tmdlType={INTEGER:'int64',STRING:'string',DATETIME:'dateTime',CURRENCY:'decimal',DOUBLE:'double'}
const literal=(v,type)=>v===null?'BLANK()':type==='STRING'?`"${v}"`:type==='DATETIME'?`"${v} 00:00:00"`:String(v)
const script=['createOrReplace','']
for(const t of tables){
 script.push(`\ttable ${t.name}`)
 for(const [name,type] of t.columns)script.push(`\t\tcolumn ${name}`,`\t\t\tdataType: ${tmdlType[type]}`,'\t\t\tsummarizeBy: none',`\t\t\tsourceColumn: [${name}]`,'')
 for(const [home,name,expr] of measures)if(home===t.name)script.push(`\t\tmeasure '${name}' = ${expr}`,'')
 script.push(`\t\tpartition ${t.name} = calculated`,'\t\t\tmode: import','\t\t\tsource =',`\t\t\t\t\tDATATABLE(`,...t.columns.map(([name,type])=>`\t\t\t\t\t    "${name}", ${type},`),'\t\t\t\t\t    {',t.rows.map(r=>`\t\t\t\t\t        {${r.map((v,i)=>literal(v,t.columns[i][1])).join(', ')}}`).join(',\n'),'\t\t\t\t\t    }','\t\t\t\t\t)','')
}
relationships.forEach(([from,to,extra={}],i)=>script.push(`\trelationship r${i+1}`,...Object.entries(extra).map(([k,v])=>`\t\t${k}: ${v}`),`\t\tfromColumn: ${from}`,`\t\ttoColumn: ${to}`,''))
const model=script.join('\n')
const row=([id,kind,expr])=>`    ROW("case", "${id}", "value", ${encode(kind,expr)})`
const queries=`EVALUATE\nUNION(\n${cases.map(row).join(',\n')}\n)\nORDER BY [case]\n`
const open=questions.map(x=>`EVALUATE\n${row(x).trim()}\n`).join('\n')
const parts=Array.from({length:Math.ceil(cases.length/20)},(_,i)=>`EVALUATE\nUNION(\n${cases.slice(i*20,i*20+20).map(row).join(',\n')}\n)\nORDER BY [case]\n`).join('\n')
const text=[...cases,...questions].map(x=>x[2].replace(/"[^"]*"/g,'""')).join(' ').toUpperCase(),uncovered=(Array.isArray(functions)?functions:Object.keys(functions)).filter(name=>!new RegExp('(^|[^A-Z0-9_.])'+name.replace('.','\\.')+'\\s*\\(').test(text))
if(uncovered.length)throw Error('Functions without a native case: '+uncovered.join(' '))
const check=`EVALUATE\nROW(${tables.map(t=>`"${t.name}", COUNTROWS(${t.name})`).join(', ')})\n`
const followup=`EVALUATE\nUNION(\n${followups.map(row).join(',\n')}\n)\nORDER BY [case]\n`
const {model:loaded}=await load([new File([model],'model.tmdl')],empty())
const pending=materialize(loaded),blocking=schema(loaded).issues.filter(x=>!x.warning)
if(pending.length||blocking.length)throw Error(JSON.stringify([pending,blocking]))
const answer=([id,kind,expr])=>{try{return `${id}\t${run(loaded,{query:`EVALUATE ${row([id,kind,expr]).trim()}`}).results[0].rows[0].value}`}catch(e){return `${id}\tREFUSED: ${e.message}`}}
const expected=['case\tvalue',...cases.map(answer),...questions.map(answer),...followups.map(answer)].join('\n')+'\n'
const counts=run(loaded,{query:check}).results[0].rows[0];for(const t of tables)if(counts[t.name]!==t.rows.length)throw Error('check.dax miscounts '+t.name)
const refused=expected.split('\n').filter(x=>/^[A-OR-Z]\d+\t(REFUSED|ERROR$)/.test(x));if(refused.length)throw Error('Main cases must all answer:\n'+refused.join('\n'))
const ours=read(expected),native=read(readFileSync(new URL('./powerbi.tsv',import.meta.url),'utf8')),wrong=[...native].filter(([id,value])=>ours.get(id)!==value&&!known[id]).map(([id,value])=>`${id}: Quoin D ${ours.get(id)}, Power BI ${value}`),settled=Object.keys(known).filter(id=>native.has(id)&&ours.get(id)===native.get(id))
if(wrong.length||settled.length){console.log('::error::Power BI disagreement: '+[...wrong,...settled.map(id=>id+' now matches, remove it from known')].join(' | '));process.exit(1)}
console.log(`${native.size-Object.keys(known).length} of ${native.size} Power BI results match, ${Object.keys(known).length} known differences`)
const files={'model.tmdl':model+'\n','check.dax':check,'queries.dax':queries,'questions.dax':open,'followup.dax':followup,'queries-in-parts.dax':parts,'quoin.tsv':expected}
const here=new URL('./kit/',import.meta.url);mkdirSync(here,{recursive:true})
const stale=[]
for(const [name,text] of Object.entries(files)){const path=new URL(name,here);if(process.argv.includes('--check')){let held='';try{held=readFileSync(path,'utf8')}catch{}if(held!==text)stale.push(name)}else writeFileSync(path,text)}
if(stale.length){console.log('::error::native/kit is out of date: '+stale.join(', '));process.exit(1)}
console.log(`${cases.length} cases · ${questions.length} open questions · ${followups.length} follow-ups`)
