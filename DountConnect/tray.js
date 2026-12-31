import {piecePic,glyph,icon,flavors} from './candy.js'
export function mountTray({el,b,settings,t,cue,onTouch,onMove,ready,onTap}){
 const {cols:w,rows:h}=b
 const xy=i=>[i%w+.5,Math.floor(i/w)+.5],pos=i=>{const [x,y]=xy(i);return `left:${100*x/w}%;top:${100*y/h}%`}
 const syrup=el.querySelector('svg'),tray=el.querySelector('.slots'),hand=el.querySelector('.pointer')
 let chain=[],pointer=null,prev,focus=-1,rect,shown=[],hinting=false
 syrup.setAttribute('viewBox',`0 0 ${w*100} ${h*100}`)
 el.style.setProperty('--cell',100/w+'%')
 function animate(node,frames,ms,delay=0,remove=false){
  if(settings.motion){if(remove)node.remove();return}
  let a=node.animate(frames,{duration:ms,delay,fill:'backwards',easing:'cubic-bezier(.22,.74,.32,1)'})
  if(remove)a.onfinish=()=>node.remove()
  return a
 }
 function redraw(open=false){
  const old=new Map(shown.map((n,i)=>[n?.dataset.uid,i]))
  tray.innerHTML=b.cells.map((c,i)=>`<div style="${pos(i)}" data-i="${i}" data-uid="${c?.id}" class="${c?'piece':'void'}">${c?piecePic(c):''}</div>`).join('')
  shown=Array.from(tray.children)
  shown.forEach((node,i)=>{
   if(!b.cells[i])return
   const prior=old.get(node.dataset.uid),[x,y]=xy(i)
   if(open)animate(node,[{opacity:.98,transform:'translateY(-8%) scale(.96)'},{opacity:1,transform:'translateY(5%) scale(1.035)'},{transform:'none'}],300,12*(x+y))
   else if(prior!==i){
    const [px,py]=prior==null?[x+({left:1,right:-1}[b.gravity]||0),y+({up:1,down:-1}[b.gravity]||0)]:xy(prior)
    animate(node,[{opacity:prior==null?.08:1,transform:`translate(${(px-x)*100}%,${(py-y)*100}%) scale(${prior==null?.58:1})`},{opacity:1,offset:.78,transform:'translateY(4%) scale(1.06,.94)'},{transform:'none'}],245,9*y)
   }
  })
 }
 function clear(){
  chain=[];pointer=null;prev=null;hinting=false
  syrup.replaceChildren();hand.hidden=true;hand.getAnimations().forEach(a=>a.cancel())
  for(const node of shown)node.classList.remove('lit','on','sugar')
 }
 function trail(path,tail=null,coach=false){
  if(!path.length)return
  const loop=path.indexOf(path.at(-1))!==path.length-1
  const c=b.cells[path.find(i=>!['powder','super','rainbow'].includes(b.cells[i].special))]||b.cells[path[0]]
  const tint=flavors[c.color]||'#ff4b99'
  el.style.setProperty('--tint',tint)
  shown.forEach((n,i)=>{
   const hit=path.includes(i)
   n.classList.toggle('lit',hit)
   n.classList.toggle('on',hit&&!coach)
   n.classList.toggle('sugar',!hit&&loop&&b.cells[i]?.color===c.color)
  })
  let points=path.map(xy)
  if(tail&&!loop)points.push(tail)
  const coords=points.map(([x,y])=>[100*x,100*y].join(',')).join(' ')
  syrup.innerHTML=`<polyline points="${coords}" stroke="#ae471d60" stroke-width="22" transform="translate(0,3)"/><polyline points="${coords}" stroke="white" stroke-width="19"/><polyline points="${coords}" stroke="${tint}" stroke-width="13"/><polyline points="${coords}" stroke="white" stroke-opacity=".83" stroke-width="4.5" stroke-dasharray="${coach?'5 14':'24 14'}" transform="translate(-1,-2)"/>`
  if(coach) {
   hand.hidden=false
   const frames=points.map(([x,y])=>({left:x*100/w+'%',top:y*100/h+'%'}))
   Object.assign(hand.style,frames[0])
   if(!settings.motion)hand.animate([{...frames[0],opacity:0},...frames,{...frames.at(-1),opacity:1},{...frames.at(-1),opacity:0}],{duration:750+points.length*265,iterations:Infinity})
  }
 }
 function hint(){
  if(!ready()||chain.length||hinting||pointer!=null)return
  hinting=true;trail(b.hint(),null,true)
 }
 function puff(i,c,loud){
  let ring=document.createElement('b')
  ring.className='pop';ring.style.cssText=pos(i)+';color:'+c;el.append(ring)
  animate(ring,[{transform:'scale(.54)'},{transform:'scale(1.46)',opacity:0}],310,0,true)
  for(let j=0;j<(loud?8:4);j++){
   let chip=document.createElement('i'),angle=Math.random()*Math.PI*2,k=500+Math.random()*900
   chip.className='crumb';chip.style.cssText=pos(i)+';background:'+([c,'white','#ffd02c'][j%3]);el.append(chip)
   animate(chip,[{opacity:1},{transform:`translate(${Math.cos(angle)*k}%,${Math.sin(angle)*k+320}%) rotate(360deg) scale(.4)`,opacity:0}],320+Math.random()*250,0,true)
  }
 }
 function pop(e){
  let hits=new Set(e.removed.concat(e.hits,e.dropped||[],e.blasts||[]))
  for(const i of hits){
   const n=shown[i];if(!n)continue
   puff(i,flavors[e.color]||'#ff5277',e.loop||e.blasts?.includes(i))
   animate(n,[{transform:'scale(1.16)'},{transform:'scale(.12) rotate(25deg)',opacity:.05}],148)
  }
  if(e.loop)animate(el.parentElement,[{transform:'scale(1)'},{transform:'scale(1.023) rotate(-.6deg)'},{transform:'scale(.99) rotate(.5deg)'},{transform:'none'}],405)
  e.gained?.forEach((count,k)=>{
   if(!count||settings.motion)return
   const goal=document.querySelectorAll('.order')[k]
   if(!goal)return
   let r=el.getBoundingClientRect(),dest=goal.getBoundingClientRect()
   for(let j=0;j<Math.min(4,count);j++){
    const at=e.removed[j]??e.hits[j]??0,token=document.createElement('b')
    token.className='fly';token.style.cssText=pos(at);token.innerHTML=icon(b.goals[k].type==='color'?b.goals[k].color:'star');el.append(token)
    let [x,y]=xy(at)
    animate(token,[{transform:'scale(.6)'},{offset:.27,transform:'translateY(-65%) scale(1.1)'},{transform:`translate(${dest.left+dest.width*.4-r.left-x*r.width/w}px,${dest.top+dest.height*.4-r.top-y*r.height/h}px) scale(.55)`}],470,j*35,true)
   }
  })
 }
 function enter(i){
  if(i===chain.at(-1))return false
  if(i===chain.at(-2)){chain.pop();return true}
  if(!b.canExtend(chain,i))return false
  if(!chain.length)onTouch()
  chain.push(i);focus=i
  cue(chain.indexOf(i)<chain.length-1?'loop':'link',chain.length)
  if(settings.buzz&&navigator.vibrate)navigator.vibrate(7)
  return true
 }
 function at(ev){
  const x=(ev.clientX-rect.left)/rect.width*w,y=(ev.clientY-rect.top)/rect.height*h
  return [x,y]
 }
 function hit(x,y){
  return x>=0&&x<w&&y>=0&&y<h?Math.floor(x)+Math.floor(y)*w:-1
 }
 function drag(ev){
  if(pointer!==ev.pointerId)return
  const end=at(ev),dx=end[0]-prev[0],dy=end[1]-prev[1]
  const steps=Math.max(1,Math.min(64,Math.ceil(Math.hypot(dx,dy)*6)))
  for(let k=1;k<=steps;k++){
   const x=prev[0]+dx*k/steps,y=prev[1]+dy*k/steps,i=hit(x,y)
   if(i>=0&&Math.hypot(x%1-.5,y%1-.5)<.43)enter(i)
  }
  prev=end
  const [x,y]=xy(chain.at(-1)),dist=Math.max(1,Math.hypot(end[0]-x,end[1]-y)*1.65)
  trail(chain,[x+(end[0]-x)/dist,y+(end[1]-y)/dist])
 }
 function commit(){
  const seq=chain;clear();if(seq.length>1)onMove(seq)
 }
 el.onpointerdown=ev=>{
  if(!ready()||pointer!=null||ev.button!==0)return
  ev.preventDefault();clear()
  rect=el.getBoundingClientRect()
  const p=at(ev),i=hit(...p)
  if(i<0||onTap(i)||!enter(i))return
  pointer=ev.pointerId;el.setPointerCapture(pointer);prev=p;trail(chain)
 }
 el.onpointermove=ev=>{
  if(pointer!==ev.pointerId)return
  const samples=ev.getCoalescedEvents?.()
  if(samples?.length>1)for(const sample of samples.slice(0,-1))drag(sample)
  drag(ev)
 }
 el.onpointerup=ev=>{if(pointer===ev.pointerId){drag(ev);commit()}}
 el.onlostpointercapture=el.onpointercancel=ev=>{if(pointer===ev.pointerId)clear()}
 el.oncontextmenu=ev=>ev.preventDefault()
 el.onkeydown=ev=>{
  if(!ready()||pointer!=null)return
  if(!['ArrowUp','ArrowRight','ArrowDown','ArrowLeft',' ','Enter','Escape','Backspace'].includes(ev.key))return
  ev.preventDefault();ev.stopPropagation();if(hinting)clear()
  if(focus<0)focus=b.cells.findIndex((c,i)=>b.canExtend([],i))
  let [x,y]=xy(focus)
  const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[ev.key]
  if(d){
   const i=hit(x+d[0],y+d[1])
   if(i>=0&&(!chain.length||enter(i)))focus=i
  }else if(ev.key==='Escape')clear()
  else if(ev.key==='Backspace'){chain.pop();if(chain.length)focus=chain.at(-1);else clear()}
  else if(!chain.length){if(!onTap(focus))enter(focus)}
  else commit()
  shown.forEach((n,i)=>n.classList.toggle('cursor',i===focus))
  trail(chain)
 }
 el.onblur=()=>{if(pointer==null&&chain.length)clear()}
 redraw(true)
 return {clear,hint,pop,redraw}
}
