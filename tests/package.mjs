import {cpSync,mkdirSync,rmSync,writeFileSync,existsSync} from 'node:fs'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {extname,resolve,sep} from 'node:path'
const runtime=['index.html','favicon.svg','apps','engines','vendor','packages','brand'],out=resolve(process.argv[2]||'dist/quoin-d')
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true})
for(const item of runtime){if(!existsSync(item))throw Error('Missing runtime item: '+item);cpSync(item,resolve(out,item),{recursive:true})}
writeFileSync(resolve(out,'START.md'),`# Quoin D

The app runs in your browser and keeps your files on your computer. It needs a local web server: opening index.html by double-click does not work.

With Python installed, open a terminal in this folder:

\`\`\`
python3 -m http.server 8000
\`\`\`

Then open http://localhost:8000 (on Windows the command may be \`py -m http.server 8000\`).

This is an early release, not affiliated with Microsoft. Check important results against Power BI.
`)
const require=createRequire(resolve(process.env.PW_DIR||'.','package.json')),chrome=process.env.CHROME_PATH,playwright=require(chrome?'playwright-core':'playwright')
const types={'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'},problems=[]
const server=createServer(async(req,res)=>{try{let path=decodeURIComponent(new URL(req.url,'http://x').pathname);if(path==='/')path='/index.html';const file=resolve(out,'.'+path);if(!file.startsWith(out+sep))throw Error('outside');const body=await readFile(file);res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'});res.end(body)}catch{if(!req.url.endsWith('favicon.ico'))problems.push('missing from package: '+req.url);res.writeHead(404);res.end()}})
await new Promise(done=>server.listen(0,'127.0.0.1',done))
const browser=await playwright.chromium.launch(chrome?{executablePath:chrome,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']}:{})
try{const page=await browser.newPage();page.on('pageerror',e=>problems.push(e.message))
 await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.waitForSelector('.matrix td.selected',{timeout:60000})
 if((await page.textContent('.matrix td.selected'))!=='55,750')problems.push('packaged app shows the wrong starting value')
 await page.click('#tabs button:has-text("Query")');await page.click('button:has-text("Run query")');await page.waitForSelector('.resultbar button',{timeout:60000})
 await page.setInputFiles('#file',{name:'Days.csv',mimeType:'text/csv',buffer:Buffer.from('Day,Amount\n2025-01-01,3\n')});await page.click('#content button:has-text("Bind data")');await page.waitForSelector('#tree summary:has-text("Days")',{timeout:30000})
}catch(e){problems.push(e.message)}
await browser.close();server.close()
for(const x of problems)console.log('::error::'+x)
console.log(`package built at ${out} · ${problems.length} problems`)
process.exit(problems.length?1:0)
