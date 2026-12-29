export function ask(message,action){return new Promise(done=>{const box=document.createElement('dialog'),text=document.createElement('p'),row=document.createElement('div'),no=document.createElement('button'),yes=document.createElement('button')
 box.id='ask';box.setAttribute('role','alertdialog');box.setAttribute('aria-labelledby','ask-text');text.id='ask-text';text.textContent=message;row.className='actions';no.type=yes.type='button';no.textContent='Cancel';no.className='outline';yes.textContent=action;yes.className='primary'
 row.append(no,yes);box.append(text,row);document.body.append(box)
 const finish=answer=>{box.close();box.remove();done(answer)};no.onclick=()=>finish(false);yes.onclick=()=>finish(true);box.oncancel=e=>{e.preventDefault();finish(false)}
 box.showModal();no.focus()})}
export function tips(){const bubble=document.createElement('div');bubble.id='tip';bubble.setAttribute('role','tooltip');let owner=null,timer=0
 function hide(){clearTimeout(timer);owner?.removeAttribute('aria-describedby');owner=null;bubble.remove()}
 function show(target){hide();owner=target;timer=setTimeout(()=>{if(!owner.isConnected||!owner.dataset.tip)return;bubble.textContent=owner.dataset.tip;(owner.closest('dialog')||document.body).append(bubble);owner.setAttribute('aria-describedby','tip')
   const at=owner.getBoundingClientRect(),size=bubble.getBoundingClientRect(),below=at.bottom+6;bubble.style.left=Math.max(6,Math.min(at.left,innerWidth-size.width-6))+'px';bubble.style.top=(below+size.height>innerHeight-6?Math.max(6,at.top-size.height-6):below)+'px'},400)}
 document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const target=e.target.closest?.('[data-tip]');if(target===owner)return;if(target)show(target);else hide()})
 document.addEventListener('focusin',e=>{const target=e.target.closest?.('[data-tip]');if(target&&target.matches(':focus-visible'))show(target)})
 for(const type of ['focusout','pointerdown','scroll'])document.addEventListener(type,hide,true)
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()},true)
}
export function clearable(input){const button=document.createElement('button');button.type='button';button.className='clear';button.textContent='×';button.setAttribute('aria-label','Clear search');input.after(button)
 const sync=()=>button.hidden=!input.value,clear=()=>{if(!input.value)return;input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus()}
 input.addEventListener('input',sync);input.addEventListener('keydown',e=>{if(e.key==='Escape'&&input.value){e.stopPropagation();clear()}});button.onclick=clear;sync()}
export function splitter(pane){const grip=document.createElement('div');grip.id='grip';grip.tabIndex=0;grip.setAttribute('role','separator');grip.setAttribute('aria-orientation','horizontal');grip.setAttribute('aria-label','Resize editor');pane.after(grip)
 const limit=height=>Math.round(Math.max(115,Math.min(innerHeight*.7,height))),mark=()=>{grip.setAttribute('aria-valuemin','115');grip.setAttribute('aria-valuemax',String(Math.round(innerHeight*.7)));grip.setAttribute('aria-valuenow',String(Math.round(pane.getBoundingClientRect().height)))},set=height=>{pane.style.height=limit(height)+'px';mark()}
 grip.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();grip.focus();grip.setPointerCapture(e.pointerId);const from=e.clientY,start=pane.getBoundingClientRect().height,move=event=>set(start+event.clientY-from),stop=()=>{grip.removeEventListener('pointermove',move);grip.removeEventListener('pointerup',stop);grip.removeEventListener('pointercancel',stop)};grip.addEventListener('pointermove',move);grip.addEventListener('pointerup',stop);grip.addEventListener('pointercancel',stop)})
 grip.addEventListener('keydown',e=>{const height=pane.getBoundingClientRect().height,next={ArrowUp:height-16,ArrowDown:height+16,Home:115,End:innerHeight}[e.key];if(next===undefined)return;e.preventDefault();set(next)})
 mark()}
