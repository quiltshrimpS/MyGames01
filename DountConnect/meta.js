import { translator } from './meta-i18n.js';

import {dayNumber, seasonNumber, eventStage, STAGES} from './races.js';
export {seasonNumber, eventStage};

const MIN = 60000, LIFE = 20 * MIN;
const TOOLS = {
  steps:   [6,800,3,'moves'], rolling:[11,500,3,'hammer'],
  rainbow: [16,1200,2,'rainbow'], shuffle:[26,1000,2,'shuffle'],
  bomb:    [31,1200,2,'bomb'], brush:[41,1500,1,'brush'],
  timer:   [112,600,2,'clock'], super:[121,1800,1,'super']
};
const SKINS = ['classic','berry','matcha','cocoa','sunset','stellar'];
const FRAMES = ['gardenFrame','galaxyFrame'];
const TITLES = ['chef','traveler','legend'];
const ART = {
  coins:'coin', gems:'gem', hearts:'heart', points:'pass', fragments:'star',
  classic:'rainbow', berry:'0', matcha:'3', cocoa:'5', sunset:'4', stellar:'1',
  gardenFrame:'crown', galaxyFrame:'crown', chef:'trophy', traveler:'trophy', legend:'trophy'
};
const LOGIN = [{coins:100},{gems:2},{coins:300},{steps:1},{coins:500},{shuffle:1},{gems:5,rainbow:1}];
// v10 workbook, sheet 11. The right track can be previewed with test purchases only.
const PASS = [
  [{coins:500},{gems:20}], [{rolling:2},{rainbow:2}], [{coins:800},{infinity:30}],
  [{steps:1},{gems:30}], [{coins:1000},{berry:1}], [{shuffle:1},{super:1}],
  [{gems:5},{gems:40}], [{coins:1200},{matcha:1}], [{rolling:3},{infinity:60}],
  [{rainbow:1},{gems:50}], [{coins:1500},{brush:3}], [{steps:2},{gardenFrame:1}],
  [{fragments:10},{gems:60}], [{coins:1800},{super:2}], [{gems:10},{cocoa:1}],
  [{brush:1},{gems:80}], [{coins:2000},{infinity:120}], [{rolling:5},{shuffle:3}],
  [{rainbow:2},{gems:100}], [{coins:2500},{sunset:1}], [{fragments:20},{super:3}],
  [{steps:3},{gems:120}], [{coins:3000},{chef:1}], [{shuffle:2},{infinity:240}],
  [{gems:15},{gems:150}], [{coins:3500},{stellar:1}], [{brush:2},{super:5}],
  [{super:1},{gems:200}], [{coins:5000},{galaxyFrame:1}],
  [{traveler:1},{legend:1,berry:1,matcha:1,cocoa:1,sunset:1,stellar:1}]
];
const JOBS = [
  ['wins',3,{coins:200}], ['loops',1,{rolling:1}], ['collected',50,{coins:100}],
  ['wins',10,{coins:600}], ['loops',8,{steps:2}], ['chain',9,{shuffle:1}],
  ['stars',20,{gems:5}], ['events',3,{fragments:5}], ['days',4,{rainbow:1}]
];
const PRODUCTS = {
  starter: [0.99,{gems:50,rainbow:2,infinity:30}],
  growth: [4.99,{gems:40}], monthly:[4.99,{gems:15}],
  pass: [7.99,{}], piggy:[2.99,{gems:100}],
  pack1:[1.99,{gems:60}], pack2:[4.99,{gems:160}], pack3:[9.99,{gems:350}],
  pack4:[19.99,{gems:750}], pack5:[49.99,{gems:2000}]
};
const EXCHANGE = {rolling:[40,1],steps:[60,1],brush:[85,1],super:[100,1],fragments:[80,10]};
const WEEKLY = [['events',5],['loops',15],['collected',400],['lightWins',3]];
const PRICES = [10,15,25];
const nat = x => Number.isSafeInteger(x)&&x>0?x:0;
const add = (out,plus) => {
  for(const [k,v] of Object.entries(plus)) out[k]=nat(out[k])+v;
  return out;
};
const freshPeriod = () => ({stats:{},claims:[],ads:{},login:false,lightning:false});
const freshSeason = season => ({season,dust:0,points:0,premium:false,events:[],pass:[]});

export function createEconomy({state:s,save=()=>{},now=Date.now,lang=()=> 'en'}) {
  const t=translator(lang);
  const m=s.meta ||= {};
  s.coins=nat(s.coins); s.gems=nat(s.gems); s.hearts=Math.min(5,nat(s.hearts??5)); s.tools ||= {};
  const defaults={...freshSeason(seasonNumber(now())),day:dayNumber(now()),daily:freshPeriod(),weekly:freshPeriod(),
    skins:['classic'],wear:'classic',honors:[],fragments:0,unlock:[],bosses:[],prompts:[],piggy:0,growthClaims:0,
    monthlyUntil:0,infiniteUntil:0,nextHeart:0,streak:0};
  for(const [k,v] of Object.entries(defaults)) if(m[k]==null) m[k]=v;

  function grant(items) {
    for(const [key,value] of Object.entries(items)) {
      if(!nat(value)) continue;
      if(key in TOOLS) s.tools[key]=nat(s.tools[key])+value;
      else if(key==='coins'||key==='gems') s[key]+=value;
      else if(key==='dust'||key==='fragments') m[key]+=value;
      else if(key==='points') m.points=Math.min(3380,m.points+value);
      else if(key==='hearts') {
        s.hearts=Math.min(5,s.hearts+value);
        if(s.hearts===5) m.nextHeart=0;
      } else if(key==='infinity') m.infiniteUntil=Math.max(now(),m.infiniteUntil)+value*MIN;
      else if(SKINS.includes(key)) { if(!m.skins.includes(key)) m.skins.push(key); }
      else if(key in ART&&!m.honors.includes(key)) m.honors.push(key);
    }
    return items;
  }
  const stats=(key,value) => {
    for(const {stats} of [m.daily,m.weekly]){
      stats[key]=key==='chain'?Math.max(value,nat(stats[key])):nat(stats[key])+value;
    }
  };
  const jobs=()=>[...JOBS,[...WEEKLY[Math.floor(m.day%28/7)],{fragments:5}]].map(([key,goal,reward],i)=>{
    const weekly=i>=3, period=weekly?m.weekly:m.daily;
    const amount=nat(period.stats[key]), claimed=period.claims.includes(i);
    const dust=weekly?30:10;
    return {key,goal,amount,weekly,claimed,ready:!claimed&&amount>=goal,
      reward:{...reward,...(i===JOBS.length?{}:{points:weekly?50:20}),dust:key==='loops'&&m.day%7===1?dust*2:dust}};
  });
  const pass=()=>PASS.flatMap((row,i)=>row.map((reward,j)=>{
    const key=i*2+j,claimed=m.pass.includes(key);
    return {key,level:i+1,paid:!!j,claimed,reward,ready:!claimed&&(!j||m.premium)&&m.points>=(i+1)*100};
  }));
  function claimJobs(week=true,one=-1){
    const rewards={};
    for(const [i,job] of jobs().entries()){
      if(!job.ready||(!week&&job.weekly)||(one!==-1&&i!==one))continue;
      (job.weekly?m.weekly:m.daily).claims.push(i); add(rewards,job.reward);
    }
    return grant(rewards);
  }
  function claimPass(one=-1) {
    const rewards={};
    for(const item of pass())if(item.ready&&(one===-1||item.key===one)){
      m.pass.push(item.key); add(rewards,item.reward);
    }
    return grant(rewards);
  }

  function tick(){
    const time=now(),day=dayNumber(time);
    let changed=false;
    if(day>m.day){
      const gap=day-m.day, week=Math.floor(day/7)!==Math.floor(m.day/7);
      // Finished objectives are delivered before expiring. Fractional dust carries over.
      claimJobs(week);
      if(seasonNumber(time)!==m.season){
        claimPass();
        const remainder=m.dust%10,coins=Math.floor(m.dust/10);
        grant({coins});
        Object.assign(m,freshSeason(seasonNumber(time)),{dust:remainder});
        m.converted=coins;
      }
      if(week)m.weekly=freshPeriod();
      if(!m.daily.login||gap>1)m.streak=0;
      if(gap>=7)m.returnGift={hearts:5,steps:3,rolling:3,...(gap>=30?{fragments:20}:{})};
      m.day=day;
      m.daily=freshPeriod();
      changed=true;
    }
    if(s.hearts<5){
      if(!m.nextHeart){m.nextHeart=time+LIFE;changed=true;}
      if(m.nextHeart<=time){
        const count=Math.floor((time-m.nextHeart)/LIFE)+1;
        s.hearts=Math.min(5,s.hearts+count);
        m.nextHeart=s.hearts===5?0:m.nextHeart+count*LIFE;
        changed=true;
      }
    }
    if(changed)save();
    return changed;
  }
  const toolName=id=>t(id);
  function getTool(id){
    if(!Object.hasOwn(TOOLS,id))return null;
    const [unlock,price,,icon]=TOOLS[id];
    return {id,name:t(id),description:t(id+'Desc'),unlock,icon,
      price:price*(m.day%7===3?0.8:1),count:nat(s.tools[id])};
  }
  function unlock(level){
    tick();
    const id=Object.keys(TOOLS).find(k=>TOOLS[k][0]===level);
    if(!id||m.unlock.includes(id))return null;
    const count=TOOLS[id][2];
    m.unlock.push(id);
    grant({[id]:count});
    save();
    return {id,count};
  }
  function spendTool(id){
    if(!Object.hasOwn(TOOLS,id)||!nat(s.tools[id])||s.unlocked<TOOLS[id][0])return false;
    s.tools[id]--;
    save();
    return true;
  }
  function canStart(level){
    tick();
    return level<=10||s.hearts>0||m.infiniteUntil>now();
  }
  function lose(level){
    tick();
    if(level>10&&s.hearts&&m.infiniteUntil<=now()){
      if(s.hearts===5)m.nextHeart=now()+LIFE;
      s.hearts--;
      save();
    }
    return s.hearts;
  }
  function win({level,first=false,coins=0,stars=0,loops=0,chain=0,collected=0,event=0,season=m.season,seed}){
    tick();
    const result={coins:0,gems:0,dust:0,points:0};
    if(event&&(season!==m.season||event<1||event>21||!Number.isInteger(event)))return result;
    if(event===21&&seed!=null&&seed!==eventStage(21,m.season,now()).seed)return result;
    stats('wins',1);stats('loops',nat(loops));stats('chain',nat(chain));stats('stars',nat(stars));stats('collected',nat(collected));
    if(event){
      if(event===21&&!m.daily.lightning){
        result.dust=m.day%7===2?50:25;
        result.coins=150;
        m.daily.lightning=true;
      } else if(event!==21&&!m.events.includes(event)){
        m.events.push(event);
        result.points=25;
        result.dust=35;
        result.coins=100;
      }
      stats('events',1);
      if(event===21)stats('lightWins',1);
    } else {
      result.coins=nat(coins);
      if(first&&level%10===0&&!m.bosses.includes(level)){
        result.gems=5;
        result.rainbow=1;
        m.bosses.push(level);
      }
      if(first)m.piggy=Math.min(100,m.piggy+2);
    }
    if(m.day%7===0)result.coins*=2;
    grant(result);
    save();
    return result;
  }
  function continueOffer({level:n,progress=0,count=0,event,tier}){
    const strong=tier==='强卡点'||n%10===0;
    const medium=tier==='中卡点'||n%10===5||(n>=39&&n%10===9);
    const free=n>=6&&n<=10&&!m.freeUsed&&progress>=.8;
    const available=!event&&n>=6&&count>=0&&count<3&&(n>=16||free);
    const ad=!!(available&&n>=16&&(strong||medium)&&nat(m.daily.ads.continue)<3);
    const auto=!!(available&&!m.prompts.includes(n)&&m.prompts.filter(x=>Math.ceil(x/10)===Math.ceil(n/10)).length<3&&
       (n<=15?free:strong?progress>=.8:medium&&progress>=.85));
    const rolling=!!(available&&n>=16&&![1,6].includes(n%10)&&!strong&&!medium&&nat(m.daily.ads.rolling)<2);
    return {available,auto,free:available&&free,price:free?0:PRICES[count]??0,ad,rolling};
  }
  function markPrompt({level}){
    if(!m.prompts.includes(level)){m.prompts.push(level);save();}
  }
  function resume(options,ad=false){
    tick();
    const offer=continueOffer(options);
    if(!offer.available)return 0;
    if(ad){
      if(!offer.ad)return 0;
      m.daily.ads.continue=nat(m.daily.ads.continue)+1;
    } else if(offer.free)m.freeUsed=true;
    else if(s.gems>=offer.price)s.gems-=offer.price;
    else return 0;
    save();
    return ad?3:5;
  }

  function loginReward(){
    return add({...LOGIN[(m.daily.login?m.streak-1:m.streak)%7],rolling:1},m.day%28===0?{rainbow:1}:{});
  }
  const exchangeCost=id=>Math.round(EXCHANGE[id][0]*(m.day%28>=24?.8:1));
  const growthDue=()=>Math.max(0,Math.floor((Math.min(201,s.unlocked)-1)/10)-m.growthClaims);
  const cardDue=()=>m.monthlyUntil>m.day&&!m.daily.card;
  const mockAvailable=id=>s.unlocked>=16&&Object.hasOwn(PRODUCTS,id)&&
    !({starter:m.starter,monthly:m.monthlyUntil>m.day,growth:m.growth,pass:m.premium,piggy:m.piggy<100})[id];
  // Prices are illustrative. This function does not contact payment or advertising SDKs.
  function exchange(action,id){
    tick();
    let rewards={};
    switch(action){
      case 'login':
        if(m.daily.login)return null;
        rewards=loginReward(); m.daily.login=true; m.streak++; stats('days',1); break;
      case 'return':
        if(!m.returnGift)return null;
        rewards=m.returnGift;delete m.returnGift;break;
      case 'growth':
        if(!m.growth||!growthDue())return null;
        rewards={gems:10*growthDue()}; m.growthClaims+=growthDue(); break;
      case 'card':
        if(!cardDue())return null;
        rewards={gems:15};m.daily.card=true;break;
      case 'job':
        rewards=claimJobs(true,Number(id));save();
        return Object.keys(rewards).length?rewards:null;
      case 'tier':
        rewards=claimPass(Number(id));save();
        return Object.keys(rewards).length?rewards:null;
      case 'tool':{
        const tool=getTool(id);
        if(!tool||s.unlocked<tool.unlock||s.coins<tool.price)return null;
        s.coins-=tool.price;rewards={[id]:1};break;
      }
      case 'infinity':
        if(s.unlocked<20||s.gems<30)return null;
        s.gems-=30;rewards={infinity:30};break;
      case 'exchange':
        if(!Object.hasOwn(EXCHANGE,id)||m.dust<exchangeCost(id))return null;
        m.dust-=exchangeCost(id);rewards={[id]:EXCHANGE[id][1]};break;
      case 'wear':
        if(!SKINS.includes(id))return null;
        if(!m.skins.includes(id)){
          if(m.fragments<30)return null;
          m.fragments-=30;rewards={[id]:1};
        }
        m.wear=id;break;
      case 'honor':{
        if(!m.honors.includes(id)||!(FRAMES.includes(id)||TITLES.includes(id)))return null;
        const slot=FRAMES.includes(id)?'frame':'title';
        m[slot]=m[slot]===id?'':id;
        break;
      }
      case 'trial':
        if(!mockAvailable(id))return null;
        rewards=PRODUCTS[id][1];
        if(id==='starter')m.starter=true;
        if(id==='piggy')m.piggy=0;
        if(id==='growth')m.growth=true;
        if(id==='pass')m.premium=true;
        if(id==='monthly'){m.monthlyUntil=m.day+30;m.daily.card=true;}
        break;
      case 'video':
        if(s.unlocked<=10)return null;
        if(id==='hearts'&&s.hearts>=5)return null;
        if(id==='rolling'&&s.unlocked<16)return null;
        if(!['hearts','rolling'].includes(id)||nat(m.daily.ads[id])>=(id==='rolling'?2:3))return null;
        m.daily.ads[id]=nat(m.daily.ads[id])+1;
        rewards={[id]:1};break;
      default:return null;
    }
    grant(rewards);save();return rewards;
  }
  async function grantRanking(id,reward){
    if(!/^[A-Z0-9]{10}-(speed|event)-[1-9]\d*$/.test(id)||!reward)return null;
    const accepted={};
    for(const key of ['dust','galaxyFrame','legend','sunset']){
      if(nat(reward[key]))accepted[key]=Math.min(reward[key],key==='dust'?100:1);
    }
    if(!Object.keys(accepted).length)return null;
    const marker='dc.prize.'+id;
    const claim=async()=>{
      tick();
      m.receipts||=[];
      if(m.receipts.includes(id))return null;
      try{if(globalThis.localStorage?.getItem(marker))return null;}catch{}
      const previous={receipts:m.receipts.slice(),skins:m.skins.slice(),honors:m.honors.slice(),dust:m.dust};
      m.receipts.push(id);grant(accepted);
      try{
        if(await save()===false){Object.assign(m,previous);return null;}
      } catch {Object.assign(m,previous);return null;}
      try{globalThis.localStorage?.setItem(marker,'1');}catch{}
      return accepted;
    };
    return globalThis.navigator?.locks?.request?globalThis.navigator.locks.request(marker,claim):claim();
  }
  function status(){
    return {hearts:s.hearts,remaining:Math.max(0,m.nextHeart-now()),infinite:Math.max(0,m.infiniteUntil-now()),
      shopReady:!m.daily.login||!!m.returnGift||cardDue()||!!(m.growth&&growthDue()),
      seasonReady:jobs().some(j=>j.ready)||pass().some(item=>item.ready),
      season:m.season,dust:m.dust,points:m.points};
  }
  tick();
  return {tick,canStart,lose,win,unlock,spendTool,getTool,toolName,continueOffer,markPrompt,resume,exchange,
    loginReward,jobs,pass,skin:()=>m.wear,title:()=>TITLES.includes(m.title)?t(m.title):'',
    status,growthDue,cardDue,mockAvailable,exchangeCost,grantRanking};
}

const SVGS={
  close:'<path d="M6 6L18 18M6 18L18 6"/>',
  check:'<path d="M4 13L10 18L20 5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
  video:'<rect x="2" y="4" width="20" height="16" rx="4"/><path fill="currentColor" stroke="none" d="M9 7 17 12 9 17Z"/>'
};
const svg=key=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVGS[key]}</svg>`;
const tabs={shop:[['items','hammer'],['packs','gift'],['skins','rainbow']],
  season:[['tasks','calendar'],['events','trophy'],['pass','pass'],['market','dust']]};
function countdown(ms){
  const seconds=Math.max(0,Math.ceil(ms/1000));
  return [Math.floor(seconds/60),seconds%60].map(v=>String(v).padStart(2,'0')).join(':');
}

export function createMeta(options){
  const {state:s,root,lang,onPlayEvent,onChange,icon,cue,now=Date.now}=options;
  const translate=translator(lang), ec=createEconomy(options), m=s.meta;
  const android=location.origin==='https://appassets.androidplatform.net';
  const ads=android && window.DonutAds;
  const t=(key,...args)=>translate(android && key==='video'?'watch':key,...args);
  let sequence=0;
  if(ads) ads.onmessage=({data})=>{
    const [token,status]=data.split(':');
    if(token==='privacy'){options.notify?.(t('noForm'));return;}
    if(!confirm?.token || confirm.token!==token)return;
    const {id}=confirm;
    unconfirm();
    if(status==='earned')rewardVideo(id);
    else if(status!=='cancelled')refresh(t('noAd'));
  };
  const box=document.createElement('div');
  box.className='dcmeta';
  let section='',tab='',request=null,confirm=null,toastTimer,adTimer,previousFocus;
  const art=key=>`<span class="dm-art">${icon(TOOLS[key]?.[3]||ART[key]||key)}</span>`;
  const cost=(id,value)=>`<span class="dm-cost" role="img" aria-label="${value} ${t(id)}">${art(id)}${value}</span>`;
  const price=value=>`US$${value.toFixed(2)}`;
  const btn=(act,text,scheme='',disabled=false)=>`<button type="button" data-meta="${act}" class="dm-btn ${scheme}" ${disabled?'disabled':''}>${text}</button>`;
  const closeButton=(action='close')=>`<button type="button" data-meta="${action}" class="dm-close" aria-label="${t('close')}">${svg('close')}</button>`;
  const meter=(amount,goal)=>`<div class="dm-meter" role="progressbar" aria-valuenow="${Math.min(amount,goal)}" aria-valuemax="${goal}"><i style="width:${100*Math.min(1,amount/goal)}%"></i><b>${Math.min(amount,goal)} / ${goal}</b></div>`;
  const head=(title,extra='')=>`<div class="dm-head"><h3>${title}</h3>${extra}</div>`;
  const hint=text=>`<p class="dm-hint">${text}</p>`;
  const strip=(artwork,title,desc,action='',style='')=>`<div class="dm-strip ${style}">${artwork}<div><strong>${title}</strong>${desc}</div>${action}</div>`;
  const rewardList=record=>Object.entries(record).map(([key,n])=>
    `<span class="dm-prize" title="${t(key)}" role="img" aria-label="${n} ${t(key)}">${art(key)}<b>${key==='infinity'?t('minutes',n):SKINS.includes(key)||FRAMES.includes(key)||TITLES.includes(key)?t(key):n}</b></span>`).join('');
  const artRow=items=>`<div class="dm-rewards">${rewardList(items)}</div>`;
  const lock=level=>btn('locked',svg('lock')+t('unlock',level),'dm-sm',true);
  const money=()=>`<div class="dm-money">${cost('coins',s.coins)}${cost('gems',s.gems)}${cost('dust',m.dust)}</div>`;

  function wear(){
    root.dataset.skin=ec.skin();
    root.dataset.frame=FRAMES.includes(m.frame)?m.frame:'';
  }
  wear();
  function bind(){
    if(!box.isConnected){previousFocus=document.activeElement;root.append(box);}
  }
  function close(){
    const wasOpen=!!section;
    clearTimeout(toastTimer); clearTimeout(adTimer);
    box.replaceChildren();box.remove();
    confirm=null;section='';tab='';
    if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
    previousFocus=null;
    if(request){const pending=request;request=null;pending.resolve(0);}
    if(wasOpen)onChange?.();
  }
  function feedback(message){
    const toast=box.querySelector('.dm-toast');
    if(!toast)return;
    toast.innerHTML=message;
    toast.classList.add('dm-visible');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toast.classList.remove('dm-visible'),1900);
  }
  function refresh(message=''){
    wear(); onChange?.();
    if(section)render(true);
    if(message)feedback(message);
  }
  function changed(reward,fallback=t('got')){
    if(!reward){refresh(t('fresh'));return;}
    cue?.('tool');
    refresh(Object.keys(reward).length?`${t('got')} ${rewardList(reward)}`:fallback);
  }

  function daily(){
    const today=(m.daily.login?m.streak-1:m.streak)%7;
    return (m.returnGift?strip(art('gift'),t('return'),artRow(m.returnGift),btn('return',t('claim'))):'')+
      `<div class="dm-calendar"><div>${art('calendar')}<strong>${t('login')}</strong>
      ${btn('login',m.daily.login?t('claimed'):t('claim'),'dm-gold',m.daily.login)}</div>
      <div class="dm-week">${LOGIN.map((r,i)=>`<div class="${i===today?'dm-today':''} ${i<today||m.daily.login&&i===today?'dm-done':''}">
        <small>${i+1}</small>${rewardList({[Object.keys(r)[0]]:Object.values(r)[0]})}</div>`).join('')}</div>
      <div class="dm-treat">${t('day',today+1)} ${artRow(ec.loginReward())}</div></div>`;
  }

  function shopItems(){
    const video=s.unlocked>=16?strip(art('rolling'),t('rolling'),`<small>${nat(m.daily.ads.rolling)} / 2</small>`,
      btn('video:rolling',svg('video')+t('video'),'dm-teal',m.daily.ads.rolling>=2)):'';
    const catalog=Object.keys(TOOLS).map(id=>{
      const {name,description,unlock,price,count}=ec.getTool(id);
      return `<article class="dm-product"><div>${art(id)}<b>×${count}</b></div><strong>${name}</strong>
        <small>${description}</small>${s.unlocked<unlock?lock(unlock):btn('tool:'+id,cost('coins',price),'dm-teal')}</article>`;
    }).join('');
    return daily()+head(t(m.day%7===3?'offer':'stock'))+video+`<div class="dm-grid">${catalog}</div>`+
      strip(art('infinity'),t('infinity'),`<small>${t('minutes',30)}</small>`,s.unlocked<20?lock(20):btn('infinity',cost('gems',30)));
  }
  function demoButton(id){
    if(s.unlocked<16)return lock(16);
    if(id==='growth'&&m.growth&&ec.growthDue())return btn('growth',t('claim'));
    if(id==='monthly'&&ec.cardDue())return btn('card',t('claim'));
    const enabled=ec.mockAvailable(id);
    const label=enabled||id==='piggy'?price(PRODUCTS[id][0]):id==='starter'?t('claimed'):t('active');
    return btn('trial:'+id,label,'dm-teal',!enabled);
  }
  function packs(){
    const rows=Object.entries(PRODUCTS).map(([id,[,reward]],i)=>{
      if(id.startsWith('pack'))return strip(art(i>7?'chest':'gem'),reward.gems+' '+t('gems'),'',demoButton(id));
      const extra=id==='piggy'?meter(m.piggy,100):id==='growth'&&m.growth?artRow({gems:ec.growthDue()*10}):'';
      const desc=id==='starter'?'':`<small>${t(id==='pass'?'premiumDesc':id+'Desc')}</small>`;
      return strip(art(['gift','chest','calendar','pass','gem'][i]),t(id),extra+(id==='pass'?'':artRow(reward))+desc,
        demoButton(id),id==='starter'?'dm-feature':'');
    }).join('');
    return hint(t('storeDemo'))+rows;
  }
  function skins(){
    return head(t('fragments'),cost('fragments',m.fragments))+hint(t('skinDesc'))+
      SKINS.map(id=>{
        const owned=m.skins.includes(id),wearing=ec.skin()===id;
        return strip(`<span class="dm-sample" data-theme="${id}">${art(id)}</span>`,t(id),'',
          btn('wear:'+id,wearing?t('wearing'):owned?t('choose'):cost('fragments',30),'dm-teal',wearing||!owned&&m.fragments<30));
      }).join('')+(m.honors.length?head(t('honors'))+m.honors.map(id=>{
        const equipped=id===m.frame||id===m.title;
        return strip(art(id),t(id),equipped?`<small>${t('wearing')}</small>`:'',
          btn('honor:'+id,t(equipped?'remove':'wear'),equipped?'dm-gold':'dm-teal'));
      }).join(''):'');
  }
  function progress(){
    return `<div class="dm-season"><div>${art('pass')}<div><strong>${t('cycle',m.season,m.day%28+1)}</strong>${meter(m.points,3000)}</div></div>
    <small>${t('bonus'+m.day%7)}</small></div>`;
  }
  function jobs(){
    const goals=ec.jobs();
    return progress()+[false,true].map(weekly=>{
      const active=goals.slice(0,JOBS.length).some(g=>g.ready&&g.weekly===weekly);
      return head(t(weekly?'weekly':'daily'),active?btn('job:-1',t('claimAll'),'dm-sm'):'')+
        goals.map((job,i)=>{
          if(job.weekly!==weekly||i===JOBS.length)return '';
          const {key,goal,amount,claimed,reward,ready}=job;
          return strip(art(['trophy','rainbow','shop','crown','rainbow','super','star','trophy','calendar'][i]),
            t(key==='events'?'eventTask':key,goal),artRow(reward)+(claimed?'':meter(amount,goal)),
            claimed?`<span class="dm-check">${svg('check')}</span>`:ready?btn('job:'+i,t('claim'),'dm-sm'):'');
        }).join('');
    }).join('');
  }
  function events(){
    const weekly=ec.jobs().at(-1),key=weekly.key==='events'?'eventTask':weekly.key;
    const week=strip(art('crown'),t('weekly'+Math.floor(m.day%28/7)),
      `<small>${t(key,weekly.goal)}</small>`+artRow(weekly.reward)+meter(weekly.amount,weekly.goal),
      weekly.claimed?`<span class="dm-check">${svg('check')}</span>`:weekly.ready?btn('job:'+JOBS.length,t('claim'),'dm-sm'):'');
    return progress()+strip(art('clock'),t('lightning'),`<small>${t('lightDesc')}</small>`+
      (m.daily.lightning?'':artRow({coins:m.day%7===0?300:150,dust:m.day%7===2?50:25})),
      btn('play:21',t(m.daily.lightning?'again':'play'),'dm-gold'),'dm-feature')+
      week+head(t('events'),`<b>${m.events.length} / 20</b>`)+hint(t('eventDesc'))+`<div class="dm-levels">${STAGES.map((_,i)=>{
        const complete=m.events.includes(i+1),available=i===0||m.events.includes(i)||complete;
        return `<button type="button" class="${complete?'dm-finished':''}" data-meta="play:${i+1}" ${available?'':'disabled'}>${i+1}${complete?svg('check'):available?art('star'):svg('lock')}</button>`;
      }).join('')}</div>`;
  }
  function battlePass(){
    const levels=ec.pass();
    const rewards=levels.map(({key,level,ready,claimed,reward,paid})=>{
      const cls=(ready?'dm-ready':claimed?'dm-picked':'')+(paid?' dm-paid':'');
      const row=`<button class="${cls}" data-meta="tier:${key}" ${!ready?'disabled':''}>
       ${rewardList(reward)}${ready?`<b>${t('claim')}</b>`:svg(claimed?'check':'lock')}</button>`;
      return paid?row+'</div>':`<div class="dm-tier">${row}<span class="${m.points>=level*100?'dm-met':''}">${level}</span>`;
    }).join('');
    return progress()+hint(t('passDesc'))+
      strip(art('crown'),t('premium'),`<small>${t('premiumDesc')}</small>`,demoButton('pass'),'dm-feature')+
      `<div class="dm-pass-head"><strong>${t('free')}</strong>${btn('tier:-1',t('claimAll'),'dm-sm',!levels.some(x=>x.ready))}<strong>${t('premium')}</strong></div>${rewards}`;
  }
  function market(){
    return head(t(m.day%28>=24?'sale':'market'),cost('dust',m.dust))+hint(t('convert'))+
    Object.keys(EXCHANGE).map(id=>{
      const amount=ec.exchangeCost(id);
      return strip(art(id),t(id)+' × '+EXCHANGE[id][1],`<small>${t('owned',id==='fragments'?m.fragments:nat(s.tools[id]))}</small>`,
        btn('exchange:'+id,cost('dust',amount),'dm-teal',m.dust<amount));
    }).join('')+btn('goto:skins',t('skins')+' ›','dm-wide');
  }

  const panel=(title,body,action='close')=>`<div class="dm-small"><div class="dm-top"><strong>${title}</strong>${closeButton(action)}</div><div class="dm-dialog">${body}</div></div>`;
  function lifeBody(){
    const {infinite,remaining}=ec.status();
    const lives=Array.from({length:5},(_,i)=>`<i class="${i>=s.hearts?'dm-empty':''}">${art('heart')}</i>`).join('');
    return `<div class="dm-hearts">${lives}</div><strong>${t(infinite?'infinity':remaining?'next':'full')}
      <span class="dm-clock" data-life-state="${infinite?'infinity':remaining?'next':'full'}">${remaining||infinite?countdown(infinite||remaining):''}</span></strong>${hint(t('livesDesc'))}
      ${s.unlocked>=20?btn('infinity',t('minutes',30)+' '+art('infinity')+' '+cost('gems',30),'dm-wide'):''}
      ${s.hearts<5?btn('video:hearts',svg('video')+t('video')+' +1 '+art('heart'),'dm-wide dm-teal',m.daily.ads.hearts>=3):''}`;
  }
  function continueBody(){
    if(!request)return '';
    const {options}=request,offer=ec.continueOffer(options);
    const text=moves=>t(options.timed?'seconds':'advance',moves*(options.timed?2:1));
    const title=text(5)+' '+(offer.free?t('free'):cost('gems',offer.price));
    const short=offer.price>s.gems;
    const starter=short&&ec.mockAvailable('starter');
    return `<div class="dm-large">${art(options.timed?'clock':'rainbow')}</div>${money()}
       ${offer.free?'':hint(t('priceRules'))}
       ${btn('resume',title,'dm-wide',short)}
       ${offer.ad?btn('video:continue',svg('video')+t('video')+' '+text(3),'dm-wide dm-teal'):''}
       ${offer.rolling?btn('video:rolling',svg('video')+t('video')+' '+art('rolling')+' +1','dm-wide dm-teal'):''}
       ${short?hint(t('enough'))+btn(starter?'trial:starter':'trial:pack1',t('trial')+' '+(starter?t('starter'):t('gems')),'dm-gold'):''}`;
  }
  function render(keep=false){
    if(!section)return;
    box.classList.toggle('dm-still',!!s.prefs?.motion);
    bind();
    const scroll=keep?box.querySelector('.dm-content')?.scrollTop||0:0;
    const selected=keep?document.activeElement?.dataset.meta:null;
    const pages={items:shopItems,packs,skins,tasks:jobs,events,pass:battlePass,market};
    const page=tabs[section];
    const badges=section==='shop'
      ?{items:!m.daily.login||!!m.returnGift,packs:ec.cardDue()||!!(m.growth&&ec.growthDue())}
      :section==='season'?{tasks:ec.jobs().slice(0,JOBS.length).some(j=>j.ready),
          events:ec.jobs().at(-1).ready,pass:ec.pass().some(j=>j.ready)}:{};
    const bottom=page?`<div class="dm-tabs">${page.map(([key,image])=>
      `<button type="button" data-meta="goto:${key}" aria-pressed="${key===tab}">${art(image)}${t(key)}${badges[key]&&key!==tab?'<i class="dm-alert"></i>':''}</button>`).join('')}</div>`:'';
    const contents=page?`<div class="dm-page"><div class="dm-top"><strong>${t(section)}</strong>${closeButton()}</div>
      ${money()}<div class="dm-content">${pages[tab]()}</div>${bottom}</div>`:
      section==='lives'?panel(t('hearts'),lifeBody()):panel(t('continue'),continueBody());
    box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',t(section==='lives'?'hearts':section));
    box.innerHTML=`<div class="dm-back${keep?' dm-refreshed':''}">${contents}</div><div class="dm-toast" role="status"></div>`;
    if(page)box.querySelector('.dm-content').scrollTop=scroll;
    (box.querySelector(`[data-meta="${selected}"]:enabled`)||box.querySelector('.dm-close')).focus({preventScroll:true});
  }
  function open(kind,initial){
    if(request)close();
    ec.tick();
    section=kind;
    const choices=tabs[kind];
    tab=choices?.find(([key])=>key===initial)?.[0]||choices?.[0][0]||'';
    render();
    if(kind==='season'&&nat(m.converted)){
      feedback(t('season')+' · '+t('got')+' '+cost('coins',m.converted));
      m.converted=0;
      options.save?.();
    }
  }
  function offerContinue(options){
    if(request)return Promise.resolve(0);
    ec.tick();
    const offer=ec.continueOffer(options);
    if(!offer.available)return Promise.resolve(0);
    if(offer.auto)ec.markPrompt(options);
    section='continue';
    return new Promise(resolve=>{
      request={options,resolve};
      render();
    });
  }
  function resume(ad=false){
    if(!request)return;
    const amount=ec.resume(request.options,ad);
    if(!amount){refresh(t('fresh'));return;}
    const {resolve}=request;
    request=null;close();resolve(amount);
  }
  function unconfirm(){
    clearTimeout(adTimer);
    box.querySelector('.dm-overlay')?.remove();
    const back=box.querySelector('.dm-back');
    if(back)back.inert=false;
    confirm=null;
  }
  function ask(action,id){
    const product=PRODUCTS[id];
    let title=t(id||action),desc='',detail='',button='',artwork=art(id||action);
    if(action==='trial'){
      if(!ec.mockAvailable(id))return;
      title=t('trial');
      artwork=art(({starter:'gift',growth:'chest',monthly:'calendar',pass:'pass',piggy:'gem'})[id]||'gems');
      detail=(id.startsWith('pack')?'':`<strong>${t(id)}</strong>`)+artRow(product[1]);
      desc=t('storeDemo');
      button=t('simulate')+' '+price(product[0]);
    } else if(action==='video'){
      title=t('video');artwork=art(id==='continue'?'moves':id);
      if(android){
        const timed=request?.options.timed;
        desc=id==='continue'?t(timed?'seconds':'advance',timed?6:3):artwork+' +1';
        button=t('watch');
      }else{desc=t('videoDesc');button=t('simulate');}
    } else if(action==='tool'){
      const tool=ec.getTool(id);
      if(tool.price>s.coins){feedback(t('noCoins'));return;}
      desc=tool.description;button=cost('coins',tool.price);
    } else if(action==='infinity'){
      if(s.gems<30){feedback(t('enough'));return;}
      detail=t('minutes',30);button=cost('gems',30);
    } else if(action==='wear')button=cost('fragments',30);
    else if(action==='exchange')button=cost('dust',ec.exchangeCost(id));
    else return;
    confirm={action,id};
    const base=box.querySelector('.dm-back');base.inert=true;
    const html=`<div class="dm-large">${artwork}</div>${detail}${desc?hint(desc):''}${btn('approve',button,'dm-wide dm-teal')}`;
    box.insertAdjacentHTML('beforeend',`<div class="dm-overlay">${panel(title,html,'cancel')}</div>`);
    box.querySelector('.dm-overlay .dm-close').focus({preventScroll:true});
  }
  function rewardVideo(id){
    if(id==='continue')resume(true);
    else changed(ec.exchange('video',id));
  }
  function approve(){
    if(!confirm || confirm.token)return;
    const {action,id}=confirm;
    if(action==='video'){
      if(android){
        if(!ads){unconfirm();refresh(t('noAd'));return;}
        confirm.token=String(++sequence);
        const overlay=box.querySelector('.dm-overlay');
        overlay.querySelector('.dm-dialog').innerHTML=hint(t('loadingAd'));
        overlay.querySelector('.dm-close').disabled=true;
        try{ads.postMessage(confirm.token+':'+id);}
        catch{unconfirm();refresh(t('noAd'));}
        return;
      }
      box.querySelector('.dm-overlay .dm-dialog').innerHTML=`<div class="dm-ad">${art('rainbow')}${art('bomb')}${art('super')}</div>${hint(t('videoDesc'))}<div class="dm-meter dm-preview"><i></i></div>`;
      adTimer=setTimeout(()=>{
        unconfirm();
        rewardVideo(id);
      },2200);
    }else{
      unconfirm();
      changed(ec.exchange(action,id),action==='trial'?t('active'):t('wearing'));
    }
  }
  function tick(){
    const old=m.day;
    const updated=ec.tick();
    if(section&&(updated||section==='lives')){
      const data=ec.status(),clock=box.querySelector('.dm-clock');
      const stateChanged=clock&&clock.dataset.lifeState!==(data.infinite?'infinity':data.remaining?'next':'full');
      if(updated||stateChanged){
        if(old!==m.day)unconfirm();
        if(!confirm)render(true);
      }
      if(clock)clock.textContent=data.infinite||data.remaining?countdown(data.infinite||data.remaining):'';
    }
    return updated;
  }

  box.addEventListener('click',e=>{
    e.stopPropagation();
    const target=e.target.closest('button[data-meta]');
    if(!target||target.disabled)return;
    const [action,id]=target.dataset.meta.split(':');
    cue?.('tap');
    if(action==='close'){close();return;}
    if(action==='cancel'){unconfirm();return;}
    const before=m.day;
    ec.tick();
    if(before!==m.day){unconfirm();render(true);feedback(t('fresh'));return;}
    if(action==='approve'){approve();return;}
    if(confirm)return;
    if(action==='goto')open(tabs.shop.some(([key])=>key===id)?'shop':'season',id);
    else if(action==='play'){
      const index=Number(id);
      if(index!==21&&index!==1&&!m.events.includes(index-1))return;
      close();onPlayEvent?.(eventStage(index,m.season,now()));
    }
    else if(action==='resume')resume();
    else if(['tool','infinity','trial','video','exchange'].includes(action)||action==='wear'&&!m.skins.includes(id))ask(action,id);
    else {
      const result=ec.exchange(action,id);
      changed(result,action==='honor'&&m.title!==id&&m.frame!==id?t('remove'):t('wearing'));
    }
  });
  box.addEventListener('pointerdown',e=>e.stopPropagation());
  box.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(confirm?.token){e.preventDefault();return;}
    if(e.key==='Escape'){e.preventDefault();if(confirm)unconfirm();else close();}
    if(e.key==='Tab'){
      const active=box.querySelector(confirm?'.dm-overlay':'.dm-back');
      const buttons=[...active.querySelectorAll('button:enabled')];
      if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus();}
      else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus();}
    }
  });
  return {...ec,shop:(initial='items')=>open('shop',initial),season:(initial='tasks')=>open('season',initial),
    lives:()=>open('lives'),tick,offerContinue,close,isOpen:()=>!!section};
}
