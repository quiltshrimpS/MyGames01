// Separate identity from the public 10-character player code. One atomic
// IndexedDB transaction gives simultaneously opened tabs the same guest key.
const key = 'arcade.rank.donut', endpoint = '/api/rank/donut';
import {division} from './races.js';
export {challengeInfo,speedSeed,division} from './races.js';
let guest, run, disabled = false;
export function rankingEnabled() { return false; }
function identity() {
  const valid = s=>typeof s==='string' && /^[0-9a-f]{64}$/.test(s);
  function fallback() {
    let id;
    try { id = localStorage.getItem(key+'.guest'); } catch { /* private view */ }
    if (valid(id)) return id;
    return Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
  }
  if (!guest) guest = new Promise((resolve,reject)=>{
    const open=indexedDB.open('lucky.arcade.players.v1',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('guests');
    open.onerror=open.onblocked=reject;
    open.onsuccess=()=>{
      const db=open.result;
      try {
        const tx=db.transaction('guests','readwrite'), table=tx.objectStore('guests');
        const get=table.get('donut');
        let id;
        get.onsuccess=()=>{
          id=get.result;
          if(!valid(id)) { id=fallback(); table.put(id,'donut'); }
        };
        tx.oncomplete=()=>resolve(id);
        tx.onabort=reject;
      } catch(e) { reject(e); }
      finally { db.close(); }
    };
  }).catch(()=>{
    try {
      const id=fallback();
      localStorage.setItem(key+'.guest',id);
      return localStorage.getItem(key+'.guest')===id ? id : '';
    } catch { return ''; }
  });
  return guest;
}
async function request(data, query='') {
  const id=await identity();
  const headers=id ? {'X-Arcade-Guest':id} : {};
  const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),8500);
  try {
    const options={headers,cache:'no-store',signal:ctl.signal,credentials:'same-origin',mode:'same-origin',redirect:'error'};
    if(data) {
      headers['Content-Type']='application/json';
      Object.assign(options,{method:'POST',body:JSON.stringify(data)});
    }
    const res=await fetch(endpoint+query,options);
    const doc=await res.json().catch(()=>null);
    if(!res.ok || !doc) throw Object.assign(new Error(doc?.error||String(res.status)),{status:res.status});
    return doc;
  } finally { clearTimeout(timer); }
}
export async function getRanking({level=1,track='normal',pss=30,friends}={}) {
  const params=new URLSearchParams({track,level,division:division(pss)});
  if(Array.isArray(friends)) {
    const tags=friends.map(v=>String(v).trim().toUpperCase()).filter(v=>/^[A-F0-9]{10}$/.test(v));
    params.set('friends',[...new Set(tags)].slice(0,100).join(','));
  }
  return request(null,'?'+params);
}
export async function joinRanking() {
  const result=await request({action:'join'});
  disabled=false;
  run=null;
  try { localStorage.setItem(key,'1'); } catch { /* blocked storage */ }
  return result;
}
export async function renamePlayer(name) {
  const nick=String(name??'').trim();
  return request(nick?{action:'rename',name:nick}:{action:'resetName'});
}
// The game persists a unique grant ID before the server marks it delivered.
// Interrupted acknowledgements are retried without adding the prize twice.
export async function claimAwards(meta) {
  if(!rankingEnabled() || !meta?.grantRanking || challengeInfo().week===1) return [];
  const collect=async ()=>{
    const {awards}=await request({action:'collect'}), granted=[];
    for (const award of awards) {
      const receipt=await meta.grantRanking(award.id,award.reward);
      if(receipt) granted.push({...award,reward:receipt});
      else {
        let saved=false;
        try { saved=localStorage.getItem('dc.prize.'+award.id)==='1'; } catch {}
        if(!saved) continue; // Full or inaccessible storage, keep the prize pending.
      }
      await request({action:'received',id:award.id}).catch(()=>{});
    }
    return granted;
  };
  return navigator.locks?navigator.locks.request(key+'.awards',collect):collect();
}
// Request a server start time before the first drag. A short-lived ticket
// belongs only to this player, stage and event. A normal run needs no ticket.
export function startRun({level,mode='speed',pss=30}) {
  if(mode==='normal' || !rankingEnabled()) return Promise.resolve({paused:true});
  const pending=request({action:'begin',level,mode,division:division(pss)});
  pending.catch(()=>{}); // submitScore will surface any failure on completion.
  run={pending,mode,level};
  return pending;
}
export async function submitScore({level,ms,moves,boosted=false,mode='normal',history}) {
  if(!rankingEnabled()) return {paused:true};
  const data={action:'play',level,ms:Math.round(ms),moves,boosted:!!boosted,mode};
  if(mode!=='normal') {
    if(!run||run.mode!==mode||run.level!==level) throw new Error('expired');
    const ticket=await run.pending;
    if(ticket.paused) return ticket;
    data.token=ticket.token;
    data.history=history;
  }
  return request(data);
}
