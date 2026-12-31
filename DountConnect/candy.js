export const flavors=['#ff3874','#3286ff','#ffba04','#86be11','#aa60f6','#ff7925']
export const icon=id=>`<img class="ico" draggable="false" alt="" src="art/${id}.webp">`
export const toolPic=id=>icon(({rolling:'hammer',steps:'moves',timer:'clock'})[id]||id)
const paths={
 gear:'M12 2h8l1.4 4.4 3.8 2.2 4.2-.7 3 6-3.5 3.5v3.5l3 3.4-4 5-5-1.1L20 30l-1 4h-7l-1-4-3.6-2.3-4 1.2-3.4-5.6 3-3V16l-3-3.4 3-5.3 4 1.2 4-2z M22 18a6 6 0 1 0-12 0 6 6 0 0 0 12 0',
 pause:'M5 5h8v26H5zM20 5h8v26h-8z',
 close:'M5 5L27 30M27 5L5 30',left:'M22 5L9 18l13 13',right:'M10 5l13 13-13 13',
 lock:'M7 16V12a9 9 0 0118 0v4h-4v-4a5 5 0 00-10 0v4zM3 16h26v17H3z M16 20a2 2 0 100 4 2 2 0 000-4',
 check:'M3 19l8 8L29 8',loop:'M8 6a13 13 0 11-4 16M2 2v11h11',
 ice:'M16 3v30M3 10l26 16M3 26l26-16M12 6l4 4 4-4M12 30l4-4 4 4',
 hand:'M9 24V7C9 1 16 1 16 7V16C19 13 22 15 22 18C25 15 28 17 28 20Q34 19 33 26L31 34Q28 41 20 40Q13 40 10 36L1 25Q0 18 5 20Z',
 shoe:'M5 16Q13 15 18 4Q25 0 30 9L28 16L19 23Q14 32 3 29Q-3 22 5 16Z',
 map:'M1 8L11 3 22 8 32 3V28L22 33 11 28 1 33Z',
 bolt:'M18 1L2 21H14L12 35L31 13H20L24 1Z'
}
export function glyph(id){
 const line=['close','left','right','check','loop','ice'].includes(id)
 return `<svg class="sign ${id}" aria-hidden="true" viewBox="-3 -2 39 45"><path d="${paths[id]}" fill-rule="evenodd" fill="${line?'none':'currentColor'}" stroke="${line?'currentColor':id==='hand'?'#a3512a':'currentColor'}" stroke-width="${line?id==='ice'?3:6:2}" stroke-linejoin="round" stroke-linecap="round"/>${id==='shoe'?'<path d="M10 14l5 5m-1-9 5 5M1 25q10 4 17-5l12-9" stroke="#fff" stroke-width="3" fill="none"/>':id==='map'?'<path stroke="#f68045" stroke-width="3" d="M11 4v24M22 9v23"/>':''}</svg>`
}
export function goalPic(g){
 if(g.type==='color')return icon(g.color)
 if(g.type==='cherry')return icon('cherry')
 if(g.type==='obstacle')return glyph('lock')
 return glyph(g.type)
}
export function piecePic(c){
 const sp=c.special
 let base=['cherry','rainbow','super','bomb'].includes(sp)?sp:c.color
 if(sp==='lava')return '<span class="lava"></span>'
 return `${c.portal>=0?'<span class="portal"></span>':''}${sp==='powder'?'<span class="powder">?</span>':icon(base)}${sp==='super'?'<span class="mini">'+icon('star')+'</span>':''}${['bomb','clock'].includes(sp)?'<span class="mini">'+icon(sp==='clock'?'clock':c.color)+'</span>':''}${c.ice?'<span class="frost">'+glyph('ice')+(c.ice>1?'×2':'')+'</span>':''}${c.lock?'<span class="caramel">'+glyph('lock')+(c.lock>1?'×2':'')+'</span>':''}`
}
// Audio is synthesized on device. No network playback and no autoplay until a gesture.
export function bakeryAudio(prefs){
 let ctx,beat=0,last=0
 function note(pitch,volume=.08,length=.14,delay=0,wave='sine',sweep=0){
  if(ctx?.state!=='running')return
  const now=ctx.currentTime+delay,o=ctx.createOscillator(),a=ctx.createGain(),hz=440*2**((pitch-69)/12)
  o.type=wave;o.frequency.setValueAtTime(hz,now)
  if(sweep)o.frequency.exponentialRampToValueAtTime(hz*2**(sweep/12),now+length)
  a.gain.setValueAtTime(.0001,now);a.gain.exponentialRampToValueAtTime(volume,now+.009)
  a.gain.exponentialRampToValueAtTime(.0001,now+length)
  o.connect(a).connect(ctx.destination);o.start(now);o.stop(now+length+.01)
 }
 function cue(kind,step=0){
  if(!prefs.sound)return
  if(kind==='tap')note(72,.052,.098,0,'sine',6)
  if(kind==='link'){
   const key=[60,62,64,67,69,72,74,76,79,81,84][Math.min(10,step-1)]
   note(key,.1,.25,0,'triangle',.7);note(key+12,.025,.2)
  }
  if(kind==='pop')for(let j=0;j<Math.min(step,10);j++)note(60+2*j,.08,.13,.026*j,'sine',-14)
  const chords={loop:[72,76,79,84,88,91],win:[64,67,72,76,79,84,79,84],lose:[69,68,65,60],tool:[67,79,76,84]}
  chords[kind]?.forEach((key,i)=>note(key,.084,.45,i*(kind==='loop'?.043:.102),'triangle'))
 }
 function unlock(){
  try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}
 }
 setInterval(()=>{
  if(!prefs.music||document.hidden||!ctx||ctx.currentTime<last)return
  const i=beat++%64,root=[48,45,41,43,48,41,43,48][i>>3],n=i%8
  last=ctx.currentTime+.259
  if(n===0||n===4)note(root+(n?7:0),.039,.64)
  if(n%2===1)note(root+[0,16,0,19,0,12,0,19][n]-(root===45&&n===1?1:0),.019,.31,0,'triangle')
  if([0,2,3,6].includes(n))note([72,76,79,76,72,69,72,76,69,72,77,76,74,71,67,71,76,79,81,79,77,76,72,69,71,74,79,77,76,72,67,72][(i>>3)*4+[0,2,3,6].indexOf(n)],.019,.5)
 },45)
 return {cue,unlock}
}
