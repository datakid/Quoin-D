let asked
self.onmessage=({data})=>{asked=data}
setTimeout(()=>{self.postMessage({protocol:1,type:'ready'});setTimeout(()=>self.postMessage({protocol:1,type:'done',projectId:asked.projectId,revision:asked.revision,requestId:asked.requestId,result:'answered'}),100)},900)
