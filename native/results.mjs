const cells=line=>{if(line.includes('\t'))return line.split('\t');const out=[];let cell='',quoted=false
 for(let i=0;i<line.length;i++){const ch=line[i];if(quoted){if(ch==='"'&&line[i+1]==='"'){cell+='"';i++}else if(ch==='"')quoted=false;else cell+=ch}else if(ch==='"')quoted=true;else if(ch===','){out.push(cell);cell=''}else cell+=ch}
 out.push(cell);return out}
export function read(text){
 const found=new Map
 for(const line of text.replace(/^\uFEFF/,'').split(/\r?\n/)){const parts=cells(line),at=parts.findIndex(x=>/^"?[A-Z]\d\d"?$/.test(x.trim()));if(at<0||at+1>=parts.length)continue
  const clean=x=>x.trim().replace(/^"(.*)"$/,'$1');found.set(clean(parts[at]),clean(parts[at+1]))}
 return found
}
