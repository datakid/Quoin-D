import {readFileSync} from 'node:fs'
import {cases,questions,followups} from './spec.mjs'
import {read} from './results.mjs'
const load=path=>read(readFileSync(path,'utf8'))
if(!process.argv[2]){console.log('usage: node native/compare.mjs results.tsv [more.tsv]');process.exit(2)}
const ours=load(new URL('./kit/quoin.tsv',import.meta.url)),theirs=new Map(process.argv.slice(2).flatMap(x=>[...load(x)]))
if(!theirs.size){console.log('No result rows found. Each row needs a case ID such as F01 followed by its value, separated by a tab or a comma.');process.exit(2)}
let same=0,differ=0,missing=0
for(const [id,,expr] of [...cases,...questions,...followups]){
 if(!theirs.has(id)){missing++;continue}
 if(theirs.get(id)===ours.get(id))same++
 else{differ++;console.log(`${id}\n  query     ${expr}\n  Quoin D   ${ours.get(id)}\n  Power BI  ${theirs.get(id)}`)}
}
console.log(`${same} match · ${differ} differ · ${missing} not provided`)
