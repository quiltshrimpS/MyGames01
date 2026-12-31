// Donut Connect — shared, deterministic simulation for touch, keyboard and replays.
// All coordinates are flat, zero-based, left to right and then top to bottom.
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const copy = v => JSON.parse(JSON.stringify(v));
const dirs = ['down','left','up','right'];
const wild = t => t.special === 'rainbow' || t.special === 'super' || t.special === 'powder';
const playable = t => !!t && !t.lock && t.special !== 'lava' && t.special !== 'cherry';
const ordinary = t => playable(t) && !t.special;
const floor = t => ({ice:t.ice, portal:t.portal});
const sequence = length => Array.from({length}, (_,i)=>i);
function hash(seed) {
  let n = 2166136261;
  for (const ch of String(seed)) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
  return n >>> 0;
}

function adjustment(cfg, o) {
  const kind = cfg.level_type;
  const [lo,hi] = kind === 'Boss' ? [.45,.6] : kind.includes('困难') ? [.55,.7] :
    kind.includes('喘息') ? [.8,.9] : [.65,.8];
  const skill = o.competitive || o.control ? 30 : o.pss ?? 30;
  const chance = 1 / (1 + Math.exp((cfg.difficulty_score - skill)/12));
  const a = {active:false, chance, weight:0, adjacency:0, moves:0, scale:1, colors:0, rainbow:false};
  if (o.competitive || o.control || cfg.level < 5) return a;
  const losses = o.failures || 0;
  if (cfg.level === 5) { a.weight = losses >= 2 ? .04 : 0; return a; }
  a.active = true;
  if (chance < lo || o.returning || o.daysSinceLast > 3) {
    a.weight = .04;
    a.adjacency = .10;
  } else if (cfg.level > 10 && o.replay && !losses && (chance > hi || o.streak >= 3)) {
    a.weight = chance > hi ? -.04 : 0;
    a.scale = 1.10;
    a.moves = -2;
  }
  if (losses >= 2) { a.moves = 2; a.weight += .04; }
  if (losses >= 3) a.scale = .90;
  if (losses >= 4) a.colors = -1;
  if (losses >= 5) a.rainbow = true;
  a.weight = clamp(a.weight,-.04,.08);
  return a;
}

export function updatePSS(pss, board, won = board.won, elapsed = 0) {
  const {turns, loops, length, short} = board.stats;
  const n = Math.max(1, turns);
  const remaining = board.cfg.seconds ? board.seconds / board.cfg.seconds : board.moves / board.cfg.moves;
  const speed = elapsed > 0 ? clamp(board.cfg.par_time_sec / elapsed,0,1) : .5;
  const efficiency = clamp(board.progress * board.cfg.moves / n, 0, 1);
  const performance = (won ? 30 + 15 * clamp(remaining,0,1) : 0) + 15 * Math.min(1,length/n/7)
    + 15 * Math.min(1,loops/n*4) + 10 * (1-short/n) + 10 * efficiency + 5 * speed;
  return clamp(.85 * (pss ?? 30) + .15 * performance, 0, 100);
}

function shapeIncludes(shape,x,y,w,h) {
  const dx = Math.min(x,w-1-x), dy = Math.min(y,h-1-y);
  switch (shape) {
    case '缺角': return dx+dy >= 2;
    case 'L形': return x < Math.ceil(w/2) || y >= Math.floor(h/2);
    case '环形(中心空洞)': return dx < 3 || dy < 3;
    case '十字形': return dx >= 2 || dy >= 2;
    case '窄通道': return y !== Math.floor(h/2) || x === Math.floor(w/2);
    case '双区连通': return x !== Math.floor(w/2) || Math.abs(y-(h-1)/2) <= 1;
    default: return true;
  }
}

// Precompute indices once. Holes segment the channels; portals add a link, not
// a diagonal adjacency or an extra edge for breaking neighboring obstacles.
function topology(b) {
  const {cols:w, rows:h} = b;
  const all = sequence(w*h);
  const mask = all.map(i => shapeIncludes(b.cfg.board_shape,i%w,Math.floor(i/w),w,h));
  const slots = all.filter(i=>mask[i]);
  const adjacent = all.map(i=>[i-w,i+w,i%w>0?i-1:-1,i%w<w-1?i+1:-1].filter(j=>mask[j]));
  const squares = slots.filter(i=>i%w<w-1 && mask[i+1] && mask[i+w] && mask[i+w+1])
    .map(i=>[i,i+1,i+w+1,i+w]);
  const groups = {
    down:sequence(w).map(x=>sequence(h).map(y=>x+(h-y-1)*w)),
    left:sequence(h).map(y=>sequence(w).map(x=>x+y*w))
  };
  groups.up = groups.down.map(line=>line.slice().reverse());
  groups.right = groups.left.map(line=>line.slice().reverse());
  Object.defineProperty(b,'grid',{value:{mask,slots,adjacent,squares,groups}});
}

class Board {
  constructor(cfg, o) {
    this.cfg = cfg;
    this.competitive = !!o.competitive;
    this.seed = cfg.level <= 3 ? 'lesson-' + cfg.level : (o.seed ?? Math.floor(Math.random()*4294967296));
    this.state = hash(cfg.level+'#'+this.seed);
    this.nextId = 1;
    [this.cols,this.rows] = cfg.board.split('×').map(Number);
    this.dda = adjustment(cfg, o);
    this.moves = cfg.moves + this.dda.moves;
    this.seconds = cfg.seconds;
    this.gravity = 'down';
    this.stats = {turns:0, length:0, loops:0, short:0, rescues:0};
    this.consecutiveShort = 0;
    this.history = [];
    this.bonus = false;
    this.goals = cfg.goals.map(g=>({...g, need:Math.max(1,Math.round(g.need*this.dda.scale)), got:0}));
    this.target = this.goals.filter(g=>g.type === 'color').map(g=>g.color);
    this.palette = [...this.target];
    for (let c=0; this.palette.length < cfg.colors+this.dda.colors; c++)
      if (!this.palette.includes(c)) this.palette.push(c);
    this.weight = clamp(cfg.target_color_spawn_weight+this.dda.weight,.10,.85);
    topology(this);
    this.generate();
  }
  get won() {return this.goals.every(g=>g.got>=g.need);}
  get lost() {return !this.won && (this.cfg.seconds ? this.seconds<=0 : this.moves<=0);}
  get progress() {return this.goals.reduce((v,g)=>v+g.got/g.need,0)/this.goals.length;}
  save() {return copy(this);}
  random() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), this.state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  pick(list) {return list[Math.floor(this.random()*list.length)];}
  shuffled(list) {
    const a = list.slice();
    for (let i=a.length-1;i>0;i--) {
      const j = Math.floor(this.random()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }
  roll() {
    const n = this.target.length;
    if (n === 0 || n === this.palette.length) return this.pick(this.palette);
    return this.random()<this.weight ? this.pick(this.target) :
      this.palette[n + Math.floor(this.random()*(this.palette.length-n))];
  }
  preferred() {
    const left = this.goals.filter(g=>g.type==='color' && g.got<g.need);
    return left.sort((a,b)=>(b.need-b.got)-(a.need-a.got))[0]?.color ?? this.palette[0];
  }
  tile(color, special='') {return {id:this.nextId++, color, special, ice:0, lock:0, portal:-1};}
  generate() {
    const {mask,slots} = this.grid;
    const level = this.cfg.level;
    const [largest,opportunities] = this.cfg.board_quality_gate.match(/\d+/g).map(Number);
    const squares = [5,10].includes(level) ? 2 : opportunities;
    const targetSize = level===4 ? 5 : 3;
    const valid = m=>m.largest>=largest && (!this.target.length || m.target>=targetSize) && m.squares>=squares;
    for (let a=1;a<=40;a++) {
      this.attempts = a;
      this.cells = mask.map(()=>null);
      for (const i of slots) {
        const choices = this.grid.adjacent[i].filter(j=>j<i);
        const color = choices.length && this.random() < (level===8 ? .23 : .35)
          ? this.cells[this.pick(choices)].color : this.roll();
        this.cells[i] = this.tile(color);
      }
      this.placeMechanics();
      this.lessonPreset();
      if (level===10) {
        const counts=this.target.map(color=>this.cells.filter(t=>t?.color===color).length);
        if (Math.min(...counts)<7 || Math.abs(counts[0]-counts[1])>6) continue;
      }
      if (valid(this.metrics())) break;
    }
    if (!valid(this.metrics())) this.repair(squares);
    if (this.dda.rainbow) this.placePower('rainbow');
  }
  lessonPreset() {
    const a = this.cells;
    const set = (indices,c) => {for (const i of indices) a[i].color = c;};
    switch (this.cfg.level) {
      case 1:
        set([13,14,15,16,19,20,21,22],1);
        set([7,9,12,17,25,27],0); set([8,10,18,23,26,28],2);
        this.lessonPath = [13,14,15,16,22,21]; break;
      case 2:
        this.lessonPath = [6,7,8,14,15,16,22,21,20,26,25];
        set(this.lessonPath,2); set([9,10,19,27],1); break;
      case 3:
        this.lessonPath = [14,15,21,20,14]; set(this.lessonPath,0);
        set([0,3,5,7,10,18,23,25,28,30,33,35],0);
        set([2,4,8,12,16,19,24,27,31,34],1); break;
      case 7:
        // Clear a horizontal pair, dropping the blueberry above into the gap.
        this.lessonPath = [15,16]; set(this.lessonPath,0); set([9,14,20,21],1); break;
    }
  }
  placePower(kind, i) {
    if (i == null) {
      const empty = this.grid.slots.filter(j=>ordinary(this.cells[j]));
      i = this.pick(empty.filter(j=>this.grid.adjacent[j].some(n=>this.cells[n].color===this.preferred()))) ?? empty[0];
    }
    if (!ordinary(this.cells[i])) return false;
    this.cells[i].special = kind;
    return true;
  }

  placeMechanics() {
    const {chapter, obstacle_cell_ratio, chained_dot_ratio, special_dot_rate} = this.cfg;
    if (chapter === 1) return;
    const {slots, squares} = this.grid, c = this.cells;
    const n = Math.max(1,Math.round(obstacle_cell_ratio*slots.length));
    const count = type => this.goals.find(g=>g.type===type)?.need || 0;
    const reserve = this.pick(squares);
    const available = this.shuffled(slots.filter(i=>!reserve.includes(i)));
    // Reserve a four-cell patch so a jam can always be repaired. Scatter the
    // exits before the locks and never seal the column below a fruit.
    const mixed = [10,15,19,20].includes(chapter);
    const fruit = chapter===3 || chapter===11;
    const fruitCols = new Set();
    if (fruit || (mixed && chapter===20)) {
      const amount = count('cherry') || (chapter===11?2:1);
      const starts = slots.filter(i=>i < this.cols*2 && this.grid.mask[i+this.cols]);
      const top = this.shuffled(starts);
      for (let k=0;k<amount;k++) {
        const i = top.find(j=>!fruitCols.has(j%this.cols)) ?? top.find(j=>!c[j].special);
        if (i==null) break;
        c[i].special = 'cherry';
        fruitCols.add(i%this.cols);
      }
    }
    const corners = available.filter(i=>!c[i].special && !fruitCols.has(i%this.cols));
    const locks = [5,14].includes(chapter) ? n : Math.round(chained_dot_ratio*slots.length);
    for (const i of corners.splice(0,locks)) c[i].lock = chapter===5 || chapter===14 ? 2 : 1;
    if (chapter===8 || chapter===16 || mixed) {
      const lava = chapter===8 ? n : Math.min(4, Math.max(1,Math.floor(n/3)));
      for (const i of corners.splice(0,lava)) c[i].special='lava';
    }
    const frozen = Math.max(count('ice'),count('obstacle') && chapter===16 ?
      count('obstacle') - slots.filter(i=>c[i].special==='lava').length : 0,
      [2,9].includes(chapter) ? n : (mixed || chapter===16) ? Math.ceil(n/2) : 0);
    if (frozen) for (const i of this.shuffled(slots.filter(j=>ordinary(c[j]))).slice(0,frozen))
      c[i].ice = chapter===9 || chapter===20 ? 2 : 1;
    if (chapter===7 || chapter===14 || chapter===20) {
      const p = corners.shift();
      const q = corners.find(j=>Math.abs(p%this.cols-j%this.cols)>=3 || Math.abs(p-j)>=this.cols*3);
      if (p!=null && q!=null) {
        c[p].portal=q; c[q].portal=p; c[q].color=c[p].color;
        if (chapter===14) c[p].ice=c[q].ice=1;
      }
    }
    if (chapter===17) for (const i of this.shuffled(slots.filter(j=>ordinary(c[j])))
      .slice(0,Math.max(n,count('obstacle')))) c[i].special='powder';
    const feature = ({4:'bomb', 6:'rainbow', 12:'clock', 13:'super'})[chapter];
    if (feature || mixed) {
      const amount = Math.max(1,Math.round(slots.length*special_dot_rate));
      for (let k=0;k<amount;k++) this.placePower(feature ?? (k===0?'bomb':chapter>=15?'super':'rainbow'));
    }
  }
  metrics() {
    const c=this.cells, {slots, adjacent,squares} = this.grid;
    const seen=new Set();
    let largest=0, target=0;
    for (const i of slots) {
      if (!playable(c[i]) || seen.has(i)) continue;
      const stack=[i], color=c[i].color;
      seen.add(i);
      for (let p=0;p<stack.length;p++) for (const j of adjacent[stack[p]]) {
        if (!seen.has(j) && playable(c[j]) && c[j].color===color) {
          seen.add(j); stack.push(j);
        }
      }
      largest = Math.max(largest,stack.length);
      if (this.target.includes(color)) target=Math.max(target,stack.length);
    }
    return {largest,target, squares:squares.filter(s=>s.every(i=>playable(c[i]) && c[i].color===c[s[0]].color)).length};
  }
  repair(amount=1) {
    const c=this.cells, color=this.preferred();
    const spots = this.shuffled(this.grid.squares.filter(s=>s.every(i=>playable(c[i]))));
    for (const s of spots.slice(0,amount)) for (const i of s) c[i].color=color;
    if (spots.length) return;
    // A board with moving anchors can leave no complete square. A single
    // adjacent pair is enough to ensure that the next turn remains possible.
    for (const i of this.grid.slots) if (playable(c[i])) {
      const j=this.grid.adjacent[i].find(n=>playable(c[n]));
      if (j!=null) {c[i].color=c[j].color=color; return;}
    }
  }
  canExtend(path,i) {
    const c=this.cells;
    if (!Number.isInteger(i) || !playable(c[i])) return false;
    if (!path.length) return true;
    const last=path[path.length-1];
    if (!playable(c[last]) || (!this.grid.adjacent[last].includes(i) && c[last].portal!==i)) return false;
    if (path.indexOf(last)<path.length-1) return false; // already closed
    const back=path.indexOf(i);
    if (back>=0) return path.length-back>=4;
    if (wild(c[i])) return true;
    for (const j of path) if (!wild(c[j])) return c[i].color===c[j].color;
    return true;
  }
  valid(path) {
    if (!Array.isArray(path) || path.length<2 || path.length>this.cells.length+1) return false;
    const prefix=[];
    for (const i of path) {if (!this.canExtend(prefix,i)) return false; prefix.push(i);}
    return true;
  }
  hasMove() {
    const c=this.cells;
    for (const i of this.grid.slots) if (playable(c[i])) {
      if (this.grid.adjacent[i].some(j=>j>i && this.canExtend([i],j)) ||
          (c[i].portal>=0 && this.canExtend([i],c[i].portal))) return true;
    }
    return false;
  }
  reshuffle() {
    const c=this.cells, spots=this.grid.slots.filter(i=>playable(c[i]));
    const tiles=this.shuffled(spots.map(i=>c[i]));
    spots.forEach((i,k)=>{c[i]={...tiles[k],...floor(c[i])};});
    this.repair();
  }
  area(i) {
    const w=this.cols;
    return this.grid.slots.filter(j=>Math.abs(j%w-i%w)<=1 && Math.abs(Math.floor(j/w)-Math.floor(i/w))<=1);
  }
  play(path) {
    if (this.won || this.lost || !this.valid(path)) return null;
    const loop=path.indexOf(path[path.length-1])<path.length-1;
    const length=path.length-(loop?1:0);
    const color=this.cells[path.find(i=>!wild(this.cells[i]))]?.color ?? this.preferred();
    if (this.competitive) this.history.push(path.slice());
    if (!this.cfg.seconds && !(this.cfg.level===3 && !this.stats.loops && !loop)) this.moves--;
    this.stats.turns++;
    this.stats.length+=length;
    this.stats.loops+=+loop;
    this.stats.short+=+(length<=2);
    this.consecutiveShort=length<=2 ? this.consecutiveShort+1 : 0;
    const selected = new Set(path);
    if (loop) for (const i of this.grid.slots)
      if (this.cells[i].color===color && !wild(this.cells[i]) && playable(this.cells[i])) selected.add(i);
    return this.resolve(selected,loop,color,false);
  }
  event(color=-1,loop=false) {
    return {removed:[], hits:[], loop, color, shuffled:false, gained:this.goals.map(()=>0), seconds:0,
      blasts:[], dropped:[], spread:[], rescue:false, moves:0};
  }
  use(id,i) {
    if (this.competitive || this.won) return null;
    const e=this.event(), c=this.cells;
    if (id==='continue') {
      if (!this.lost) return null;
      if (this.cfg.seconds) {this.seconds=10;e.seconds=10;}
      else {this.moves=5;e.moves=5;}
      return e;
    }
    if (this.lost) return null;
    switch (id) {
      case 'steps':
        if (this.cfg.seconds) return null;
        this.moves+=3; e.moves=3; break;
      case 'timer':
        if (!this.cfg.seconds) return null;
        this.seconds+=10; e.seconds=10; break;
      case 'shuffle':
        this.reshuffle(); e.shuffled=true; break;
      case 'rolling':
        if (!Number.isInteger(i) || !c[i] || c[i].special==='cherry') return null;
        return this.resolve(new Set([i]),false,c[i].color,true);
      case 'brush': {
        if (!Number.isInteger(i) || !c[i]) return null;
        const color=this.preferred();
        for (const j of this.area(i)) if (playable(c[j]) && c[j].color!==color) {
          c[j].color=color; e.hits.push(j);
        }
        if (!e.hits.length) return null;
        e.color=color; break;
      }
      case 'rainbow': case 'bomb': case 'super':
        if (!this.placePower(id,i)) return null;
        break;
      default: return null;
    }
    if (!this.hasMove()) {this.reshuffle(); e.shuffled=true;}
    return e;
  }

  resolve(selected,loop,color,hammer) {
    const c=this.cells, {slots,adjacent}=this.grid;
    const e=this.event(color,loop), before=this.goals.map(g=>g.got);
    const credit = (type,key=-1)=>{
      for (const g of this.goals) if (g.type===type && g.color===key && g.got<g.need) g.got++;
    };
    if (loop) credit('loop');
    const impacted = new Set(selected);
    // A Set iterator visits appended entries too: this resolves bomb chains
    // once, even on mutually overlapping blasts.
    for (const i of selected) {
      if (!playable(c[i])) continue;
      if (['bomb','super'].includes(c[i].special)) {
        e.blasts.push(i);
        for (const j of this.area(i)) {selected.add(j); impacted.add(j);}
      }
      if (!hammer || e.blasts.length) for (const j of adjacent[i]) impacted.add(j);
    }
    let cooled=false;
    const base = c.map(t=>t && floor(t));
    for (const i of impacted) {
      const t=c[i];
      if (t.lock) {t.lock--; e.hits.push(i); continue;}
      if (t.special==='lava') {
        e.removed.push(i); credit('obstacle'); c[i]=null; cooled=true; continue;
      }
      if (t.special==='cherry') continue;
      if (t.ice>0) {
        base[i].ice=--t.ice; e.hits.push(i);
        if (!t.ice) {credit('ice'); credit('obstacle');}
        if (hammer && i===selected.values().next().value) continue;
      }
      const wildcard=wild(t);
      if (t.special==='powder') {
        t.special=''; credit('obstacle'); e.hits.push(i);
      }
      if (!selected.has(i)) continue;
      if (t.special==='clock') {
        if (this.cfg.seconds) { e.seconds+=3; this.seconds+=3; }
        else {e.moves++; this.moves++;}
      }
      credit('color', wildcard ? color : t.color);
      e.removed.push(i);
      c[i]=null;
    }
    if (!hammer && this.cfg.chapter===18) this.gravity=dirs[this.stats.turns%4];
    this.settle(base, e);
    for (const i of e.dropped) credit('cherry');
    if (!cooled && !hammer && !this.won) {
      const sources=slots.filter(i=>c[i].special==='lava');
      const cap=Math.max(4,Math.ceil(slots.length*.16));
      if (sources.length>0 && sources.length<cap) {
        const spread=sources.flatMap(i=>adjacent[i]).filter(i=>ordinary(c[i]) && !c[i].ice && c[i].portal<0);
        if (spread.length) {const i=this.pick(spread); c[i].special='lava';e.spread.push(i);}
      }
    }
    if (!this.won && this.consecutiveShort>=3 && this.stats.rescues<2 && this.dda.active) {
      this.stats.rescues++; this.consecutiveShort=0;
      this.repair(); e.rescue=true;
    }
    if (!this.won && this.moves<=0 && (this.cfg.level===1 || (this.cfg.level===4 && !this.bonus))) {
      this.moves+=5; e.moves+=5; this.bonus=true;
    }
    if (!this.won && !this.hasMove()) { this.reshuffle(); e.shuffled=true; }
    e.gained=this.goals.map((g,i)=>g.got-before[i]);
    e.hits=[...new Set(e.hits)];
    return e;
  }

  settle(base, e) {
    const {chapter,special_dot_rate} = this.cfg;
    const c=this.cells,w=this.cols, {slots,mask,groups}=this.grid;
    if (chapter===11) {
      // Move at most once per cherry, only into a new opening whose lower
      // neighbor is free. The lateral move never replaces another tile.
      const moving=slots.filter(i=>c[i]?.special==='cherry');
      for (const i of moving) {
        if (!c[i+w]) continue;
        const options=this.grid.adjacent[i].filter(j=>Math.abs(i-j)===1 && !c[j] && mask[j+w] && !c[j+w]);
        if (!options.length) continue;
        const j=this.pick(options);
        c[j]=c[i]; c[i]=null;
      }
    }
    for (const lane of groups[this.gravity]) {
      // Compact each unblocked segment independently, from the exit back
      // toward the source. Frost and portal markers belong to board slots.
      let write=0;
      for (let k=0;k<lane.length;k++) {
        const i=lane[k], t=c[i];
        if (!mask[i] || t?.lock || t?.special==='lava') {write=k+1; continue;}
        if (!t) continue;
        const dest=lane[write];
        if (t.special==='cherry' && !mask[dest+w]) {
          e.dropped.push(i); e.removed.push(i); c[i]=null;
          continue;
        }
        if (dest!==i) {c[dest]={...t,...base[dest]}; c[i]=null;}
        write++;
      }
      for (let k=0;k<lane.length;k++) {
        const i=lane[k];
        if (!mask[i] || c[i]) continue;
        const down=c[lane[k-1]];
        const side=this.gravity==='down'||this.gravity==='up' ? c[i%w?i-1:-1] : c[i-w];
        const near=playable(down)?down:side;
        const color=playable(near) && this.random()<.35+this.dda.adjacency ? near.color : this.roll();
        let power='';
        if (chapter>=4 && this.random()<special_dot_rate) {
          power=chapter===12 ? 'clock' : chapter===13 ? 'super' :
            chapter>=14 ? this.pick(['rainbow','super','bomb']) :
            chapter>=6 ? this.pick(['rainbow','bomb']) : 'bomb';
        }
        c[i]={...this.tile(color,power), ...base[i]};
      }
    }
  }

  // Bounded path search. Score loops and long chains by useful flavors and
  // neighboring obstacles; never consult future RNG or change the board.
  hint() {
    if (this.lost || this.won) return [];
    if (this.stats.turns===0 && this.valid(this.lessonPath)) return this.lessonPath.slice();
    const c=this.cells, {slots,adjacent,squares}=this.grid, w=this.cols;
    const need=new Set(this.goals.filter(g=>g.got<g.need).map(g=>g.type));
    const target=this.goals.filter(g=>g.type==='color' && g.got<g.need);
    const flavors=new Set(target.map(g=>g.color));
    const points = sequence(6).map((_,i)=>flavors.has(i) ? 5 : flavors.size ? .70 : 1);
    const bonus = c.map((t,i)=>{
      if (!playable(t)) return 0;
      let v=t.special==='bomb'||t.special==='super'?9:0;
      if (need.has('cherry')) for (let j=i-w;j>=0 && c[j];j-=w)
        if (c[j].special==='cherry') v+=15;
      for (const j of [i,...adjacent[i]]) {
        const u=c[j];
        if (need.has('ice') && u.ice) v+=3;
        if (need.has('obstacle') && (u.ice || u.special==='lava' || u.special==='powder')) v+=3;
        if (u.special==='lava' || u.lock) v+=1;
      }
      return v;
    });
    const clears=points.map((v,col)=>slots.reduce((sum,i)=>sum+
      (playable(c[i]) && !wild(c[i]) && c[i].color===col ? v+bonus[i] : 0),0));
    const prefer=this.preferred();
    let best=[], score=0;
    // Before the loop lesson, teach the basic line with no unexplained skips.
    const loopScore=(path,color,extra)=>{
      if (this.cfg.level<3) return;
      const value=clears[color]+extra+(need.has('loop')?100:flavors.size && !flavors.has(color)?0:8);
      if (value>score) {best=path.slice();score=value;}
    };
    for (const s of squares) {
      if (!s.every(i=>playable(c[i]))) continue;
      const col=c[s.find(i=>!wild(c[i]))]?.color ?? prefer;
      if (s.every(i=>c[i].color===col || wild(c[i])))
        loopScore([...s,s[0]],col,s.reduce((sum,i)=>sum+(wild(c[i]) ? points[col]+bonus[i] : 0),0));
    }
    if (score>=100 && need.has('loop')) return best;
    const path=[], links=adjacent.map((a,i)=>c[i]?.portal>=0 ? [...a,c[i].portal] : a);
    const used=new Int16Array(c.length).fill(-1);
    let budget;
    const walk=(i,color,reward,specials)=>{
      if (--budget<0) return;
      const t=c[i], isWild=wild(t);
      if (color===-1 && !isWild) color=t.color;
      const flavor=color<0 ? prefer : color;
      used[i]=path.length; path.push(i); reward+=bonus[i];
      if (isWild) specials+=points[flavor]+bonus[i];
      const finishing=target.length===1 && need.size===1 &&
        target[0].color===flavor && path.length>=target[0].need-target[0].got;
      const value=finishing ? 1000-path.length : path.length*points[flavor]+reward;
      if (path.length>1 && value>score) {score=value;best=path.slice();}
      if (path.length<=14) for (const j of links[i]) {
        if (!playable(c[j]) || (color!==-1 && !wild(c[j]) && c[j].color!==color)) continue;
        if (used[j]!==-1) {
          if (path.length-used[j]>=4 && clears[flavor]+specials+110>score)
            loopScore([...path,j],flavor,specials);
        } else if (budget>0) walk(j,color,reward,specials);
      }
      path.pop(); used[i]=-1;
    };
    for (const i of slots) if (playable(c[i])) {budget=72;walk(i,-1,0,0);}
    return best;
  }
}

export function createBoard(cfg, options={}) {return new Board(cfg,options);}
export function restoreBoard(json) {
  const s=typeof json==='string' ? JSON.parse(json) : copy(json);
  if (!s?.cfg?.level || !Array.isArray(s.goals) || !s.goals.length ||
      !Number.isInteger(s.cols) || !Number.isInteger(s.rows) || s.cols<1 || s.rows<1 ||
      s.cols>8 || s.rows>8 || !Array.isArray(s.cells) || s.cells.length!==s.cols*s.rows ||
      !dirs.includes(s.gravity) || !Number.isInteger(s.state)) throw Error('Invalid board');
  const b=Object.assign(Object.create(Board.prototype),s);
  topology(b);
  if (b.cells.some((t,i)=>b.grid.mask[i]!==!!t || t && (!Number.isInteger(t.id) ||
      !b.palette.includes(t.color) || (t.portal!==-1 && b.cells[t.portal]?.portal!==i))))
    throw Error('Invalid tile');
  return b;
}
