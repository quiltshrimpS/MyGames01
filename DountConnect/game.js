import {createBoard,restoreBoard,updatePSS} from './board.js'
import {languages,strings} from './words.js'
import {mountTray} from './tray.js'
import {goalPic,glyph,icon,bakeryAudio,toolPic,flavors} from './candy.js'
import {createMeta,eventStage} from './meta.js'
import {translator} from './meta-i18n.js'
import {submitScore,startRun,speedSeed,rankingEnabled,challengeInfo} from './ranking.js'

const $=q=>document.querySelector(q),root=$('#game'),stage=$('#stage'),panel=$('#panel')
const key='donut-connect:1'
const displayLang=['繁體中文','简体中文','English','日本語','한국어']
const pref=navigator.language||'zh-TW'
const detected=/^zh-(CN|Hans|SG)/i.test(pref)?'zh-Hans':/^(ja|ko|en)/.test(pref)?pref.slice(0,2):'zh-Hant'
const s={lang:detected,coins:0,hearts:5,gems:0,tools:{},best:{},speed:{},unlocked:1,pss:30,streak:0,losses:{},control:Math.random()<.05,log:[],queue:{},prefs:{music:true,sound:true,buzz:false,tips:true,motion:matchMedia('(prefers-reduced-motion:reduce)').matches}}
let prior,blocked=false,writeFails=false
try{prior=localStorage.getItem(key);if(prior)Object.assign(s,JSON.parse(prior))}catch{}
const lang=()=>s.lang,{t,zone}=strings(lang),{unlock,cue}=bakeryAudio(s.prefs)
let levels,meta,B,R,tray,chapter=1,view='',page='',phase='',target='',hintTimer,lastTick=0,pausedAt=0,hiddenAt=0,toastTimer,ranking=false,busy=false
function obsolete(){
 blocked=true
 root.inert=true
 const b=document.createElement('button')
 b.className='reload';b.textContent='↻  '+t('resume')
 b.onclick=()=>location.reload()
 document.body.append(b)
}
addEventListener('storage',e=>{if(e.key===key&&e.newValue!==prior&&!blocked)obsolete()})
function save(){
 if(blocked)return false
 try{
  if(localStorage.getItem(key)!==prior){obsolete();return false}
  const next=JSON.stringify(s)
  localStorage.setItem(key,next);prior=next
 }catch{if(!writeFails)notify('⚠ '+['無法儲存進度','无法保存进度','Unable to save','保存できません','저장할 수 없어요'][languages.indexOf(lang())]);writeFails=true;return false}
}
function log(kind){
 s.log.push({kind,at:Date.now(),level:R.n,mode:R.mode,pss:Math.round(s.pss),lds:B.cfg.difficulty_score,dda:B.dda,remaining:B.cfg.seconds?B.seconds:B.moves,ms:R.ms,stats:B.stats,progress:B.progress,seed:B.seed,rerolls:B.attempts-1,gains:R.gains})
 if(s.log.length>80)s.log.shift()
}
addEventListener('resize',()=>{if(view==='game'&&B)update()})
function applyPrefs(){
 document.documentElement.lang=lang()
 document.title=t('title')
 root.classList.toggle('still',s.prefs.motion)
}
function notify(msg){
 clearTimeout(toastTimer)
 const n=$('#note');n.textContent=msg;n.classList.add('up')
 toastTimer=setTimeout(()=>n.classList.remove('up'),1850)
}
const num=val=>Intl.NumberFormat('en-US').format(val)
const timer=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0')
const time=ms=>timer(ms/1000)+'.'+String(Math.floor(ms%1000/10)).padStart(2,'0')
const bestLevel=()=>Math.min(200,s.unlocked)
const button=(act,content,cls='action',label='')=>`<button type="button" data-do="${act}" class="${cls}" ${label?'aria-label="'+label+'"':''}>${content}</button>`
const round=(act,id,label)=>button(act,glyph(id),'round',t(label||act))
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const stars=n=>`<div class="stars">${seq(3,i=>`<span class="${i<n?'earned':''}" style="--j:${i}">${icon('star')}</span>`)}</div>`
function dismiss(){
 panel.replaceChildren();page='';stage.inert=false
}
function modal(kind,title,body,close='close'){
 page=kind;stage.inert=true
 panel.innerHTML=`<article class="card ${kind}" role="dialog" aria-modal="true" aria-label="${title}">
 <h1>${title}</h1>${close?round(close,'close','close'):''}<div class="inside">${body}</div></article>`
}
function goalBar(b){
 return b.goals.map(g=>`<span class="order ${g.type} ${g.got>=g.need?'complete':''}" style="--color:${flavors[g.color]||'#bd4d77'};--progress:${Math.min(100,g.got/g.need*100)||0}%">${goalPic(g)}<strong>${g.got>=g.need?glyph('check'):g.need-(g.got||0)}</strong></span>`).join('')
}
function status(){
 const el=$('#wallet');if(!el)return
 const {hearts,remaining,infinite,shopReady,seasonReady}=meta.status()
 const stamp=[s.coins,s.gems,hearts,Math.ceil(remaining/1000),Math.ceil(infinite/1000),shopReady,seasonReady,s.lang].join('/')
 if(el.dataset.stamp===stamp)return
 el.dataset.stamp=stamp
 el.innerHTML=['coin','gem','heart'].map((k,i)=>button(i===2?'lives':'shop',icon(k)+`<b>${[num(s.coins),num(s.gems),infinite?'∞':hearts][i]}</b>${i===2&&(infinite||remaining)&&s.unlocked>10?'<small>'+timer((infinite||remaining)/1000)+'</small>':''}<i>+</i>`,'purse')).join('')+round('settings','gear','options')
 for(const [name,ready] of [['shop',shopReady&&s.unlocked>=6],['events',seasonReady&&s.unlocked>=11]]) $('#dock [data-do="'+name+'"]')?.classList.toggle('badge',ready)
}
const valley=[[41,82],[66,77],[80,69],[60,61],[33,59],[13,51],[30,45],[56,44],[81,39],[56,32]]
function runStats(){
 const week=challengeInfo().week
 if(s.endless?.week!==week)s.endless={week,record:0,chain:0}
 return s.endless
}
function endless(){
 if(s.unlocked<=200)return
 const {week,chain}=runStats()
 start(61+(week*41+chain*31)%140,'endless')
}
function showEndless(){
 const {record,chain}=runStats()
 modal('preview',t('run'),`<div class="prize">${icon('crown')}</div><p>${t('rule')}</p><p>${t('personal')} · ${record}</p><div class="ribbon">${t('combo',chain)}</div>${button('marathon',t(chain?'resume':'play'))}`)
}
function map(ch=Math.ceil(bestLevel()/10)){
 phase='map';view='map';chapter=Math.min(20,Math.max(1,ch));B=null;R=null;tray=null;ranking=false
 clearTimeout(hintTimer);dismiss()
 let start=chapter*10-9,done=0
 const land=['valley','coast','coast','valley','castle','coast','valley','castle','coast','castle','coast','valley','coast','castle','valley','castle','valley','coast','valley','castle'][chapter-1]
 const hue=[0,-24,0,-25,24,41,167,0,-56,165,17,76,118,-32,25,44,227,-76,313,0][chapter-1]
 const path=land==='valley'?valley:land==='coast'?
   [[23,82],[39,74],[62,70],[81,62],[63,55],[37,53],[18,46],[37,39],[60,36],[67,27]]:
   [[42,82],[65,76],[78,68],[59,61],[35,58],[16,50],[38,46],[63,44],[72,35],[47,31]]
 const pins=path.map(([x,y],i)=>{
  const n=start+i,count=s.best[n]?.stars||0,locked=n>s.unlocked,now=s.unlocked===n
  done+=count
  return button('preview:'+n,icon(locked?1:now?0:((chapter+1)%6))+`<strong>${n}</strong>${locked?glyph('lock'):stars(count)}${now?'<b class="marker">'+glyph('left')+'</b>':i===9?icon('crown'):''}`,`pin ${now?'current':locked?'shut':''}`,t('level',n)).replace('<button',`<button style="left:${x}%;top:${y}%"`)
 }).join('')
 stage.innerHTML=`<section class="world">
 <div class="land" style="background-image:url(art/${land}.webp);filter:hue-rotate(${hue}deg)"></div>
 <div id="wallet"></div>
 <div class="chapter">${chapter>1?round('previous','left','back'):'<i></i>'}<div><strong>${chapter} · ${zone(levels[start-1])}</strong><small>${icon('star')} ${done} / 30</small></div>${chapter<20?round('forward','right','next'):'<i></i>'}</div>
 ${s.unlocked>200?button('endless',icon('crown')+t('run'),'endless'):''}${pins}<nav id="dock">${['map','ranks','events','shop'].map((name,i)=>button(name,`<span>${i?icon(['','trophy','pass','shop'][i]):glyph('map')}</span>${t(name)}`,'navitem')).join('')}</nav></section>`
 status()
}
function scores(level=bestLevel(),track='normal'){
 if(s.unlocked<=10)return notify(t('locked',10))
 const ch=chapter
 map(ch)
 ranking=true
 import('./scores.js').then(({showScores})=>showScores({root,state:s,lang,icon,meta,levels,level,track,save,onSpeed:n=>{ranking=false;start(n,'speed')},onPlay:n=>preview(n),onEvent:i=>{ranking=false;eventStart(eventStage(i))},onClose:()=>map(ch)})).catch(()=>{ranking=false;notify(t('rankfail'))})
}
let pending=0,selected=[]
const openers=['steps','rainbow','bomb','super','timer']
const enabledTools=cfg=>openers.filter(k=>meta.getTool(k).unlock<=s.unlocked&&(k!=='steps'||!cfg.seconds)&&(k!=='timer'||cfg.seconds))
function preview(n,refresh=false){
 ranking=false
 if(n>s.unlocked)return notify(t('locked',n-1))
 if(!refresh){pending=n;selected=[];if(n===s.unlocked)meta.unlock(n)}
 const cfg=levels[n-1],best=s.best[n],pre=n>=6?enabledTools(cfg):[]
 modal('preview',t('level',n),`<div class="ribbon">${n%10===0?icon('crown')+t('boss'):zone(cfg)}</div>
 ${stars(best?.stars||0)}
 <div class="orders">${goalBar(cfg)}</div><p>${cfg.seconds?t('time')+' '+timer(cfg.seconds):t('moves')+' '+cfg.moves}${best?' · '+t('best')+' '+time(best.ms):''}</p>
 ${pre.length?'<p>'+(n===6&&!best?t('help6'):t('pickup'))+'</p><div class="pre">'+pre.map(k=>button('choose:'+k,toolPic(k)+'<b>'+meta.getTool(k).count+'</b>','tool '+(selected.includes(k)?'chosen':''),meta.toolName(k))).join('')+'</div><small>'+(selected.length?meta.getTool(selected.at(-1)).description:meta.toolName(pre[0]))+'</small>':''}
 ${button('go',t('play'))}${s.unlocked>20&&best&&challengeInfo().open&&challengeInfo().chapter===cfg.chapter?button('speed',icon('clock')+t('speed'),'action blue'):''}`)
}
function next(n){
 if(n>200)return map(20)
 if(n===s.unlocked)meta.unlock(n)
 if(n>=6&&(meta.getTool('steps').count||enabledTools(levels[n-1]).some(k=>meta.getTool(k).count))){map(Math.ceil(n/10));preview(n)}
 else start(n)
}
function eventStart(info){start(info.level,'event',info)}
function start(n,mode='normal',event=null,powers=[]){
 if((mode==='normal'&&n>s.unlocked)||(mode==='speed'&&(s.unlocked<=20||!challengeInfo().open||challengeInfo().chapter!==Math.ceil(n/10))))return
 if(mode==='normal'&&!meta.canStart(n))return meta.lives()
 if(mode==='normal'&&s.unlocked===n)meta.unlock(n)
 const cfg={...levels[n-1]}
 if(event?.seconds)cfg.seconds=event.seconds
 R={mode,event,n,ms:0,clock:0,started:false,pauses:0,pausedMs:0,unranked:false,continues:0,collected:0,longest:0,boosted:false,gains:[],pre:[],award:null}
 const current=R
 if(mode==='speed'||(mode==='event'&&event.index<=20&&s.unlocked>20))startRun({level:event?.index||n,mode,pss:s.pss}).catch(()=>R===current&&(R.unranked=true))
 B=createBoard(cfg,{seed:mode==='speed'?speedSeed(n):mode==='endless'?['marathon',runStats().week,runStats().chain].join('.'):event?.seed,pss:s.pss,competitive:mode!=='normal',streak:s.streak,failures:s.losses[n]||0,control:s.control,replay:!!s.best[n],returning:Date.now()-(s.last||Date.now())>259200000})
 for(const k of powers)if(meta.getTool(k).count&&B.use(k)){meta.spendTool(k);R.boosted=true;R.pre.push(k)}
 s.last=Date.now();s.played=true;log('start')
 paint();snapshot()
}
function snapshot(){
 s.active=R?.mode==='normal'&&!R.award?{run:R,board:B.save()}:null
 save()
}
function active(){return view==='game'&&phase==='live'&&!page&&!meta.isOpen()&&!busy&&!blocked&&!document.hidden}
function title(){
 return R.mode==='endless'?t('run'):R.event?R.event.index===21?t('quick'):t('event',R.event.index):t('level',R.n)
}
function paint(){
 dismiss();ranking=false;view='game';phase='live';busy=false;target='';pausedAt=0
 const w=B.cols,h=B.rows
 stage.innerHTML=`<section class="bake">
 <div id="hud">${round('pause','pause')}<div class="readout"><span>${icon(R.n%10?'star':'crown')}</span><strong>${title()}</strong></div>
 <div class="readout"><span>${B.cfg.seconds?icon('clock'):glyph('shoe')}</span><div><small>${t(B.cfg.seconds?'time':'moves')}</small><strong id="remain"></strong></div></div>
 ${round('settings','gear','options')}</div>
 <div id="targets"><div id="orders" class="orders"></div><small id="stages"></small></div>
 <div class="traybox"><div class="pan" style="--ratio:${w/h};--w:${w};--h:${h}"><div class="paper">
 <div id="board" tabindex="0" role="application" aria-label="${t('help1')}"><div class="slots"></div>
 <svg class="syrup" preserveAspectRatio="none"></svg><span class="pointer" hidden>${glyph('hand')}</span></div>
 </div></div></div>
 <div id="guide"></div><div class="shelf"><div id="tools"></div></div></section>`
 tray=mountTray({el:$('#board'),b:B,settings:s.prefs,t,cue,ready:active,onTouch:touch,onMove:play,onTap:tap})
 lastTick=performance.now()
 update();controls();coach()
 if(R.n===4&&B.stats.turns===0)$('#targets').classList.add('teach')
 if(R.mode!=='normal'&&R.mode!=='endless')notify(t('race'))
}
function update(){
 const label=$('#hud .readout:first-of-type strong')
 if(label){
  const width=label.parentElement.clientWidth*.61
  label.style.fontSize=''
  if(label.scrollWidth>width)label.style.fontSize=Math.max(9,parseFloat(getComputedStyle(label).fontSize)*width/label.scrollWidth)+'px'
 }
 $('#orders').innerHTML=goalBar(B);timeLabel()
}
function timeLabel(){
 const remain=$('#remain')
 if(!remain)return
 const v=B.cfg.seconds?timer(B.seconds):String(B.moves)
 if(remain.textContent!==v)remain.textContent=v
 remain.classList.toggle('low',B.cfg.seconds?B.seconds<=10:B.moves<=3)
 const mode=R.mode==='normal'?'':(R.unranked?t('stamp'):time(R.ms))
 const direction=B.cfg.chapter===18?({up:'↑',down:'↓',left:'←',right:'→'})[B.gravity]:''
 const label=mode||direction
 if($('#stages').textContent!==label)$('#stages').textContent=label
}
function controls(){
 let ids=B.cfg.seconds?['timer','rolling','shuffle']:['steps','rolling','shuffle']
 if(s.unlocked>=41)ids.push('brush')
 $('#tools').innerHTML=R.mode==='normal'?ids.map((k,i)=>{
  const {count,unlock,name}=meta.getTool(k),lock=unlock>s.unlocked
  return button('tool:'+k,toolPic(k)+'<b>'+(lock?glyph('lock')+unlock:count||'+')+'</b>',`tool c${i} ${lock?'sealed':''} ${target===k?'chosen':''} ${R.n===6&&!R.boosted&&!i?'nudge':''}`,name)
 }).join(''):`<div class="race">${icon('trophy')} ${R.mode==='endless'?t('combo',runStats().chain):R.event?title():t('speed')} · ${t('level',R.n)}</div>`
}
function coach(){
 clearTimeout(hintTimer)
 const guide=$('#guide')
 if(!guide)return
 let line=''
 const n=R.n,lesson=n<4&&(!B.stats.turns||n===3&&!B.stats.loops)
 if(target)line=meta.toolName(target)+' · '+t('select')
 else if(R.mode==='normal'&&s.prefs.tips&&!s.best[n]&&(lesson||(!B.stats.turns&&!(n===6&&R.boosted))))line=t('help'+n)
 if(R.mode==='normal'&&s.prefs.tips&&n===8&&B.stats.turns&&B.stats.short*2>B.stats.turns)line=t('help8')
 guide.innerHTML=line?`<div class="coach">${line}${n>1&&!target?button('skip',glyph('close'),'skip',t('skip')):''}</div>`:`<div class="meter"><i style="width:${B.progress*100}%"></i><strong>${Math.floor(B.progress*100)}%</strong></div>`
 if(!target&&s.prefs.tips&&R.mode==='normal'&&n!==9)hintTimer=setTimeout(()=>tray.hint(),lesson?410:n===1?2400:9000)
}
function touch(){
 if(!R.started){R.started=true;lastTick=performance.now()}
 if(s.prefs.tips&&R.mode==='normal'&&R.n!==9&&!target){clearTimeout(hintTimer);hintTimer=setTimeout(()=>tray.hint(),9500)}
}
function tap(i){
 if(!target)return false
 if(B.cells[i])useTool(target,i)
 return true
}
function tool(k){
 if(!active())return
 const info=meta.getTool(k)
 if(info.unlock>s.unlocked)return notify(info.name+' · '+t('locked',info.unlock-1))
 if(!info.count){if(s.unlocked<6)return notify(t('none'));pause('shop');meta.shop();return}
 tray.clear()
 if(['brush','rolling'].includes(k)){target=k===target?'':k;controls();coach();return}
 useTool(k)
}
function useTool(k,i){
 if(!meta.getTool(k).count)return
 const e=B.use(k,i)
 if(!e)return notify(t('select'))
 meta.spendTool(k);touch();target='';R.boosted=true
 cue('tool');controls();resolve(e)
}
function play(path){
 tick()
 if(!active())return
 const e=B.play(path)
 if(!e)return
 R.longest=Math.max(R.longest,path.length-Number(e.loop))
 resolve(e,path.length)
}

function resolve(e,length=0){
 clearTimeout(hintTimer);busy=true
 R.collected+=e.removed.length
 R.gains.push(e.gained.reduce((a,b)=>a+b,0))
 if(length)cue('pop',e.removed.length)
 tray.pop(e)
 if(e.loop||length>=6||e.shuffled||e.moves||e.seconds){
  const text=e.shuffled?t('mix'):e.loop?t('loop'):e.moves?'+'+e.moves:e.seconds?'+'+e.seconds+'s':t('line',length)
  const msg=document.createElement('div')
  msg.className='burst';msg.textContent=text;stage.append(msg);setTimeout(()=>msg.remove(),s.prefs.motion?530:940)
 }
 if(B.won){phase='won';settle()}
 else snapshot()
 const session=R
 setTimeout(()=>{
  if(session!==R)return
  tray.redraw();update();busy=false
  if(B.won){save();setTimeout(()=>{if(R===session)result()},s.prefs.motion?0:490)}
  else if(B.lost)lost()
  else coach()
 },s.prefs.motion?12:e.loop?220:133)
}
function tick(){
 if(!R||!B||!R.started||phase!=='live'||page||document.hidden||meta.isOpen())return
 const now=performance.now(),dt=now-lastTick
 lastTick=now;advance(dt)
}
function advance(dt){
 R.ms+=Math.max(0,dt)
 if(B.cfg.seconds){
  R.clock+=dt
  while(R.clock>=1000&&B.seconds>0){B.seconds--;R.clock-=1000}
  if(B.lost&&!busy){tray.clear();lost()}
 }
 if(B.cfg.seconds||R.mode!=='normal')timeLabel()
}
function pause(kind){
 if(view==='game'){
  if(!active())return
  tick();if(!active())return
  tray.clear();pausedAt=Date.now()
  if(R.started)R.pauses++
  snapshot()
 }
 if(kind==='settings')options()
 else if(kind!=='shop')pauseMenu()
}
function pauseMenu(){
 modal('pause',title(),`<div class="ribbon">${R.mode==='normal'?zone(B.cfg):R.mode==='endless'?t('combo',runStats().chain):t('speed')}</div>
 <div class="orders">${goalBar(B)}</div>
 ${button('resume',t('resume'))}${button('help',t('help'),'action blue')}
 <div class="pair">${button('again',t('retry'),'action gold')}${button('leave',t('map'),'action gold')}</div>
 <small>${R.mode==='endless'?t('rule'):R.mode!=='normal'?t('warn'):R.n>10&&!meta.status().infinite?t('life'):''}</small>`,'resume')
}
function resume(){
 dismiss()
 if(view!=='game'||!R)return
 lastTick=performance.now()
 if(pausedAt&&R.started){
  const dt=Math.max(0,Date.now()-pausedAt),free=R.pauses<=2?Math.min(dt,30000-R.pausedMs):0
  R.pausedMs+=free
  if(R.mode!=='normal'||!B.cfg.seconds)advance(dt-free)
 }
 pausedAt=0
 if(phase==='live')coach()
}
function options(){
 modal('settings',t('options'),`<div class="langs">${displayLang.map((name,i)=>button('lang:'+i,name,lang()===languages[i]?'picked':'')).join('')}</div>
 ${window.DonutAds?button('adPrivacy',translator(lang)('adPrivacy')):''}
 ${Object.keys(s.prefs).map(k=>button('switch:'+k,t(k)+'<span></span>','toggle '+(s.prefs[k]?'picked':''))).join('')}
 ${button('help',t('help'),'action blue')}${view==='map'&&s.unlocked>10?button('player',t('ranks'),'action gold'):''}${button('resume',t('back'))}`,'resume')
}
let helpFrom
function help(){
 helpFrom=page
 const topics=[[1,1],[3,'rainbow'],[4,'star'],[11,'gem'],[21,'cherry'],[31,'bomb'],[41,'chest'],[51,'rainbow'],[61,'pass'],[71,'dust'],[81,'gem'],[101,'cherry'],[111,'clock'],[121,'super'],[161,'dust'],[171,'shuffle']]
 modal('help',t('help'),topics.filter(([n])=>n<=Math.max(4,s.unlocked,R?.n||1)).map(([n,p])=>`<p>${icon(p)}${t('help'+n)}</p>`).join('')+['steps','rolling','rainbow','shuffle','bomb','brush','timer','super'].filter(k=>meta.getTool(k).unlock<=s.unlocked).map(k=>`<p>${toolPic(k)}${meta.getTool(k).description}</p>`).join('')+button('return',t('back')),'return')
}
function loss(){
 if(!R||R.award)return
 log('fail')
 if(R.mode==='endless')runStats().chain=0
 if(R.mode==='normal'){
  s.active=null
  s.pss=updatePSS(s.pss,B,false,R.ms/1000)
  s.streak=0;s.losses[R.n]=(s.losses[R.n]||0)+1
  meta.lose(R.n)
 }
 save()
}
function ask(){return {level:R.n,progress:B.progress,count:R.continues,timed:!!B.cfg.seconds,event:R.mode!=='normal'}}
function lost(offer=true){
 phase='lost';clearTimeout(hintTimer);update()
 const info=meta.continueOffer(ask())
 modal('lost',t('lose'),`<div class="ribbon">${title()} · ${Math.floor(B.progress*100)}%</div><div class="orders">${goalBar(B)}</div>
 ${info.available?button('continue',t('plus')+' +'+(B.cfg.seconds?'10s':'5')):''}
 ${button('again',t('again'),'action blue')}${button('leave',t('map'),'action gold')}
 <small>${R.mode==='normal'&&R.n>10&&!meta.status().infinite?t('life'):''}</small>`,'leave')
 if(info.auto&&offer)extend()
}
async function extend(){
 const turns=await meta.offerContinue(ask())
 if(!turns||phase!=='lost'||!B.use('continue'))return
 if(B.cfg.seconds){B.seconds=turns*2;R.clock=0}else B.moves=turns
 R.boosted=true;R.continues++
 dismiss();phase='live';lastTick=performance.now();cue('tool');update();coach();snapshot()
}
function flush(){
 if(!rankingEnabled())return
 for(const [id,entry] of Object.entries(s.queue).slice(-5)){
  submitScore(entry).then(()=>{if(s.queue[id]===entry){delete s.queue[id];save()}}).catch(()=>{})
 }
}
addEventListener('online',flush)
function settle(){
 if(R.award)return
 const {n,mode,event}=R,first=n===s.unlocked,ms=Math.max(1,Math.round(R.ms)),moves=B.stats.turns
 const remain=B.cfg.seconds?B.seconds/B.cfg.seconds:B.moves/B.cfg.moves
 const starCount=1+Number(remain>=.12)+Number(remain>=.28)
 let reward={}
 let item={ms,moves,boosted:R.boosted,stars:starCount}
 const prev=mode==='speed'?s.speed[n]:s.best[n]
 const record=!prev||ms<prev.ms||ms===prev.ms&&moves<prev.moves
 log('win')
 s.active=null
 if(mode==='normal'){
  s.pss=updatePSS(s.pss,B,true,ms/1000);s.streak++;s.losses[n]=0
  if(first)s.unlocked=Math.min(201,n+1)
  s.best[n]={...(record?item:prev),stars:Math.max(prev?.stars||0,starCount)}
 }else if(mode==='speed'&&!R.unranked&&record)s.speed[n]=item
 if(mode==='endless'){const run=runStats();run.record=Math.max(run.record,++run.chain)}
 if(mode==='event'||mode==='normal')reward=meta.win({level:n,first:mode==='normal'&&first,coins:first?B.cfg.reward_coins:0,stars:starCount,loops:B.stats.loops,chain:R.longest,collected:R.collected,ms,event:event?.index||0,season:event?.season,seed:event?.seed})
 R.award={starCount,ms,moves,reward,record,first}
 const level=event?.index||n
 if(mode!=='endless'&&(!R.unranked||mode==='normal')&&rankingEnabled()&&(mode==='normal'||s.unlocked>20&&level!==21||mode==='speed')){
  const entry={level,mode,ms,moves,boosted:R.boosted}
  if(mode==='normal'&&(!s.queue[n]||ms<s.queue[n].ms||ms===s.queue[n].ms&&moves<s.queue[n].moves))s.queue[n]=entry
  const run=R
  submitScore({...entry,history:B.history}).then(()=>{if(s.queue[n]===entry){delete s.queue[n];save()}}).catch(()=>{if(run===R){if(mode!=='normal')R.unranked=true;notify(t(mode==='normal'?'offline':'rankfail'))}})
 }
 save()
}
function celebrate(){
 if(s.prefs.motion)return
 const box=document.createElement('div');box.className='confetti';root.append(box)
 for(let i=0;i<65;i++){
  const chip=document.createElement('i')
  chip.style.cssText='background:'+flavors[i%6]+';left:'+(i%2?4:96)+'%;'
  box.append(chip)
  const dx=(i%2?1:-1)*(8+Math.random()*85)
  chip.animate([{transform:'none'},{transform:`translate(${dx*.6}cqw, -${38+Math.random()*40}cqh) rotate(${320+i*3}deg)`,offset:.42},{transform:`translate(${dx}cqw, 34cqh) rotate(${640+i*8}deg)`}],{duration:1300+Math.random()*1100,delay:i*6,fill:'both',easing:'ease-out'})
 }
 setTimeout(()=>box.remove(),3000)
}
function result(){
 const {starCount,ms,moves,reward,record,first}=R.award
 const {n,mode,event}=R,trial=mode==='speed',boss=n%10===0&&mode==='normal'
 const medal=ms<=B.cfg.speed_tier_s_sec*1000?'S':ms<=B.cfg.speed_tier_a_sec*1000?'A':ms<=B.cfg.speed_tier_b_sec*1000?'B':'C'
 const items=Object.entries(reward).filter(([,v])=>v).map(([k,v])=>`<b>${icon(({coins:'coin',gems:'gem',points:'pass'})[k]||k)} +${v}</b>`).join('')
 cue('win')
 modal('finish',t(n===200&&first&&mode==='normal'?'done':starCount===3?'batch':'win'),`<div class="ribbon">${title()}</div>
 ${stars(starCount)}${mode==='endless'?'<p>'+t('combo',runStats().chain)+' · '+t('personal')+' '+runStats().record+'</p>':''}
 ${first&&boss?'<div class="prize">'+icon('chest')+'</div>':''}
 <div class="rewards">${items}</div>
 <div class="stats"><span>${icon('clock')} ${time(ms)}</span><span>${glyph('shoe')} ${moves}</span>${s.unlocked>20||trial?'<b>'+medal+'</b>':''}</div>
 ${R.unranked?'<p>'+t('stamp')+'</p>':record&&!event&&!first?'<p>'+t('best')+'</p>':''}
 ${n>=8?'<small>'+t('avg')+' '+(B.stats.length/Math.max(1,moves)).toFixed(1)+' · '+t('loops')+' '+B.stats.loops+'</small>':''}
 ${mode==='normal'&&n===9?'<p>'+t('help11')+'</p>':''}
 ${button('next',t(trial?'ranks':event&&event.index>=20?'events':mode==='normal'&&(boss||n===4||!first)?'map':'next'))}
 <div class="pair">${mode==='endless'?'':button('again',t('again'),'action gold')}${mode==='normal'&&(boss||n===4||!first)?(n<200?button('advance',t('next'),'action blue'):''):button('leave',t('map'),'action blue')}</div>`,'leave')
 celebrate()
}
function leave(retry=false){
 const {n,mode,event}=R
 if(!R.award)loss()
 if(mode==='endless'&&retry)return endless()
 if((mode==='event'||mode==='speed')&&retry){
  if(mode==='event')return eventStart(eventStage(event.index))
  if(!challengeInfo().open||challengeInfo().chapter!==Math.ceil(n/10))return scores(n,'speed')
 }
 map(Math.ceil(n/10))
 if(retry)start(n,mode,event)
 else if(mode==='event')meta.season('events')
}
function forward(force=false){
 const {n,mode,event,award}=R
 if(mode==='endless')return endless()
 if(mode==='speed')return scores(n,'speed')
 if(event)return event.index>=20?leave():eventStart(eventStage(event.index+1))
 if((!award.first||n===4||n%10===0)&&!force)return map(Math.ceil(Math.min(n+1,200)/10))
 next(n+1)
}
function click(action){
 const [a,k]=action.split(':')
 if(blocked||busy||meta.isOpen()||ranking)return
 switch(a){
  case 'adPrivacy':return window.DonutAds?.postMessage('privacy')
  case 'pause':case 'settings':return pause(a)
  case 'resume':return resume()
  case 'skip':s.prefs.tips=false;save();tray.clear();return coach()
  case 'switch':s.prefs[k]=!s.prefs[k];save();applyPrefs();return options()
  case 'lang':s.lang=languages[+k];save();applyPrefs()
   if(view==='map')map(chapter)
   else{const paused=pausedAt;paint();pausedAt=paused}
   return options()
  case 'help':return help()
  case 'return':return helpFrom==='pause'?pauseMenu():options()
  case 'player':return scores(bestLevel(),'profile')
  case 'close':return dismiss()
  case 'continue':return extend()
  case 'tool':return tool(k)
  case 'again':return leave(true)
  case 'leave':return leave()
  case 'next':case 'advance':return forward(a==='advance')
  case 'ranks':return scores(Math.max(1,s.unlocked-1))
  case 'map':return map()
  case 'endless':return showEndless()
  case 'marathon':return endless()
  case 'previous':case 'forward':return map(chapter+(a==='previous'?-1:1))
  case 'shop':return s.unlocked<6?notify(t('locked',5)):meta.shop()
  case 'lives':return s.unlocked<=10?notify(t('locked',10)):meta.lives()
  case 'events':return s.unlocked<=10?notify(t('locked',10)):meta.season()
  case 'preview':return preview(+k)
  case 'choose':
   if(!meta.getTool(k).count)return meta.shop()
   if(selected.includes(k))selected=selected.filter(x=>x!==k);else selected.push(k)
   return preview(pending,true)
  case 'go':return start(pending,'normal',null,selected)
  case 'speed':return start(pending,'speed')
 }
}
root.addEventListener('pointerdown',e=>{unlock();if(e.target.closest('button'))cue('tap')},true)
root.addEventListener('click',e=>{const target=e.target.closest('[data-do]');if(target&&(panel.contains(target)||stage.contains(target)))click(target.dataset.do)})
document.addEventListener('keydown',e=>{
 unlock()
 if(e.key!=='Escape'||busy||ranking||meta?.isOpen())return
 if(page==='help')click('return')
 else if(['settings','pause'].includes(page))resume()
 else if(['finish','lost'].includes(page))leave()
 else if(page)dismiss()
 else if(view==='game')pause('pause')
})
function hide(){
 if(!R||hiddenAt||blocked||R.award)return
 hiddenAt=Date.now();tray?.clear();snapshot()
}
function wake(){
 if(!hiddenAt)return
 const dt=Date.now()-hiddenAt
 hiddenAt=0;lastTick=performance.now()
 if(!R||R.award)return
 if(dt>10000&&['speed','event'].includes(R.mode)){R.unranked=true;notify(t('stamp'))}
 if(R.started&&phase==='live'&&!page&&(R.mode!=='normal'||!B.cfg.seconds))advance(dt)
 if(phase==='live'&&!page&&!meta.isOpen()&&R.mode==='normal')pause('pause')
}
addEventListener('pagehide',hide)
addEventListener('pageshow',wake)
document.addEventListener('visibilitychange',()=>document.hidden?hide():wake())
async function boot(){
 applyPrefs()
 levels=await (await fetch('./levels.json')).json()
 meta=createMeta({root,state:s,save,lang,icon,cue,notify,onPlayEvent:eventStart,onChange:()=>{
  if(view==='map'){status();if(page==='preview')preview(pending,true)}
  else if(R){controls();if(!meta.isOpen()&&pausedAt&&!page)resume()}
 }})
 meta.tick()
 if(s.active){
  try{
   const {run,board}=s.active
   if(!levels[run.n-1]||board.cfg.level!==run.n||run.mode!=='normal')throw Error()
   B=restoreBoard(board);R=run;paint()
   if(B.lost)lost(false);else pause('pause')
  }catch{s.active=null;map()}
 }else if(!s.played)start(1)
 else map()
 flush()
 setInterval(tick,60)
 setInterval(()=>{meta.tick();if(view==='map'&&!meta.isOpen()&&!ranking)status()},1000)
}
boot().catch(err=>{console.error(err);stage.innerHTML=button('reload','↻ '+t('title'),'reload');stage.onclick=()=>location.reload()})
