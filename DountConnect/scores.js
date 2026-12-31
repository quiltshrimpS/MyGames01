import * as api from './ranking.js';

// Keep labels short enough for the smallest portrait tray.
const ui = Object.fromEntries(`
title|甜點排行榜|甜点排行榜|Baker Cup|ドーナツ杯|도넛 컵
award|已領取|已领取|Claimed|受取済み|수령 완료
normal|闖關|闯关|Classic|ステージ|스테이지
speed|週末競速|周末竞速|Sprint|週末レース|주말 레이스
season|賽季|赛季|Season|シーズン|시즌
global|全球|全球|World|世界|세계
region|地區|地区|Region|地域|지역
friends|好友|好友|Friends|フレンド|친구
join|加入排行榜|加入排行榜|Join rankings|ランキングに参加|순위 참여
offline|無法連上排行榜|无法连接排行榜|Rankings offline|ランキングに接続できません|순위에 연결할 수 없어요
retry|重新連線|重新连接|Retry|再接続|다시 연결
time|最佳時間|最佳时间|Best time|ベストタイム|최고 기록
player|玩家|玩家|Baker|プレイヤー|플레이어
rank|名次|名次|Rank|順位|순위
moves|步|步|moves|手|수
name|暱稱|昵称|Nickname|ニックネーム|닉네임
edit|個人設定|个人设置|My profile|プロフィール|내 프로필
best|我的紀錄|我的纪录|My best|自己ベスト|내 기록
noTime|尚無紀錄|暂无纪录|No time yet|記録なし|기록 없음
claim|搶下第一名！|抢下第一名！|Set the first time!|一番乗りしよう！|첫 기록을 세워요!
empty|尚無通關紀錄|暂无通关纪录|No finishers yet|まだ記録がありません|아직 기록이 없어요
noRegion|目前無法判斷地區|目前无法判断地区|Region unavailable|地域を判定できません|지역 확인 불가
friendList|管理好友|管理好友|My friends|フレンド管理|친구 관리
add|新增|添加|Add|追加|추가
remove|移除|移除|Remove|削除|삭제
code|我的代碼|我的代码|My code|マイコード|내 코드
codeHint|輸入好友的 10 碼代碼|输入好友的 10 位代码|Friend’s 10-digit code|友達のコード（10桁）|친구 코드 10자리
badCode|請輸入不同的有效代碼|请输入不同的有效代码|Use a different valid code.|別の有効なコードを入力してください|다른 유효한 코드를 입력하세요
full|好友名額已滿|好友名额已满|Friends list is full.|フレンド上限です|친구 목록이 가득 찼어요
local|好友名單保存在這台裝置|好友名单保存在此设备|Friends are saved on this device.|フレンド一覧はこの端末に保存されます|친구 목록은 이 기기에 저장돼요
copied|已複製|已复制|Copied|コピーしました|복사 완료
copy|複製|复制|Copy|コピー|복사
ok|儲存|保存|Save|保存|저장
saved|已儲存|已保存|Saved|保存しました|저장 완료
back|返回|返回|Back|戻る|뒤로
cancel|取消|取消|Cancel|キャンセル|취소
close|關閉|关闭|Close|閉じる|닫기
next|下一關|下一关|Next level|次のステージ|다음 스테이지
prev|上一關|上一关|Previous level|前のステージ|이전 스테이지
level|第 # 關|第 # 关|Level #|ステージ #|스테이지 #
event|活動關 #|活动关 #|Event #|イベント #|이벤트 #
chapter|第 # 章總榜|第 # 章总榜|Chapter # total|第#章 合計|챕터 # 합계
all|賽季 # 總榜|赛季 # 总榜|Season # total|シーズン# 合計|시즌 # 합계
pick|選擇關卡|选择关卡|Pick a level|ステージ選択|스테이지 선택
group0|青銅|青铜|Bronze|ブロンズ|브론즈
group1|白銀|白银|Silver|シルバー|실버
group2|黃金|黄金|Gold|ゴールド|골드
group3|傳說|传说|Legend|レジェンド|전설
locked|通過第 # 關解鎖|通过第 # 关解锁|Clear level # to unlock|ステージ#クリアで解放|스테이지 # 클리어 시 열려요
weekend|週六、日開放競速|周六、日开放竞速|Race on Saturday & Sunday|土日限定レース|주말에 열려요
start|開始闖關|开始闯关|Play|プレイ|플레이
race|開始競速|开始竞速|Race|レース開始|레이스 시작
again|刷新紀錄|刷新纪录|Beat my time|記録に挑戦|기록 도전
loading|烘焙中…|烘焙中…|Baking…|焼いています…|굽는 중…
invalid|暱稱須為 1–12 字|昵称须为 1–12 字|Use 1–12 characters.|1〜12文字で入力してください|1~12자로 입력하세요
nameHint|最多 12 字，留空恢復預設暱稱|最多 12 字，留空恢复默认昵称|Up to 12 characters. Leave blank to reset.|12文字まで。空欄で初期化|최대 12자, 비우면 초기화돼요
taken|暱稱已有人使用|昵称已有人使用|Name already in use.|この名前は使用中です|이미 사용 중인 이름이에요
blocked|請換個友善的暱稱|请换个友善的昵称|Choose a friendlier name.|別の名前をお試しください|다른 이름을 선택해 주세요
throttled|請稍後再試|请稍后再试|Try again shortly.|少し待ってください|잠시 후 다시 시도하세요
rules|時間越短越前面，同秒先比步數，再比完成先後|时间越短越靠前，同秒先比步数，再比完成先后|Fastest wins. Ties favor fewer moves, then earlier finishes.|短い時間順。同タイムは手数、次に達成順。|시간이 짧을수록 좋아요. 동점은 수가 적은 순, 달성 순입니다.
speedRule|相同盤面，不使用道具|相同盘面，不使用道具|Same board. No boosters.|全員同じ盤面・アイテムなし|같은 보드, 아이템 없음
sum|完成 # 關後計入總時間|完成 # 关后计入总时间|Clear all # to rank by total time.|全#ステージの合計時間で順位決定|#개 모두 완료 시 합산 기록으로 순위 결정
gone|尚未參加|尚未参加|Not ranked|未参加|미참여
policy|隱私權政策|隐私政策|Privacy policy|プライバシーポリシー|개인정보 처리방침
credit|地區來源|地区来源|Region data|地域データ|지역 정보
privacy|通關自動上榜。公開暱稱、代碼、地區與最佳紀錄。|通关自动上榜。公开昵称、代码、地区与最佳纪录。|Times post automatically. Name, code, region and best times are public.|クリア時に自動登録。名前、コード、地域、ベストタイムは公開されます。|클리어 시 자동 등록됩니다. 닉네임, 코드, 지역, 최고 기록이 공개됩니다.
tool|使用道具|使用道具|Used boosters|アイテム使用|아이템 사용
`.trim().split('\n').map(row=>{const [k,...columns]=row.split('|'); return [k,columns];}));

const esc=s=>String(s??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const tagOk=s=>/^[A-F0-9]{10}$/.test(s);
const time=ms=>{
  const t=Math.round(ms/10);
  return Math.floor(t/6000)+':'+String(Math.floor(t/100)%60).padStart(2,'0')+'.'+String(t%100).padStart(2,'0');
};
const pencil='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 15 10-10 5 5L9 20l-6 1zM16 3l2-2a2 2 0 0 1 2 0l3 3a2 2 0 0 1 0 2l-2 2z"/></svg>';
const lock='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10V7a7 7 0 1 1 14 0v3h1q2 0 2 2v8q0 2-2 2H4q-2 0-2-2v-8q0-2 2-2zm4 0h6V7a3 3 0 0 0-6 0zm2 8h2v-2a2 2 0 1 0-2 0z"/></svg>';
const range=(start,n)=>Array.from({length:n},(_,i)=>start+i);

export function showScores({root,state,lang,icon,onSpeed,onPlay,onEvent,save,level=1,track='normal',onClose,levels,meta}) {
  root.querySelector('.dc-rank')?.remove();
  const host=document.createElement('section');
  const locale=Math.max(0,['zh-Hant','zh-Hans','en','ja','ko'].indexOf(lang()));
  const t=(id,n='')=>(ui[id]?.[locale]||id).replace('#',n);
  host.className='dc-rank';
  host.setAttribute('role','dialog');
  host.setAttribute('aria-modal','true');
  host.setAttribute('aria-label',t('title'));
  root.append(host);

  let data=null, err='', overlay=track==='profile'?'edit':'', busy=false, notice='', load=0;
  let challenge=api.challengeInfo();
  const cap=Math.max(1,Math.min(200,+state.unlocked||1));
  const friendsUnlocked=state.unlocked>10, publicUnlocked=state.unlocked>20;
  const start=()=>10*(challenge.chapter-1)+1;
  const clampLevel=x=>Math.min(cap,Math.max(1,Number(x)||1));
  let mode=['speed','chapter'].includes(track)?'speed':['event','season'].includes(track)?'season':'normal';
  let scope=publicUnlocked?'global':'friends';
  const selected={
    normal:clampLevel(level), speed:track==='chapter'?0:(level>=start() && level<start()+10 ? level:start()),
    season:track==='event' && level>=1 && level<=20 ? level:0
  };
  let paused=state.ranking===false || !api.rankingEnabled();
  let names={};
  state.friends=[...new Set((Array.isArray(state.friends)?state.friends:[]).filter(tagOk))].slice(0,100);
  const options=()=>mode==='normal'?range(1,cap):mode==='speed'?[0,...range(start(),10)]:range(0,21);
  const kind=()=>mode==='speed'?(selected.speed?'speed':'chapter'):mode==='season'?(selected.season?'event':'season'):'normal';
  const lockAt=()=>mode==='normal' && scope==='friends'?10:20;
  const locked=()=>state.unlocked<=lockAt();
  const cur=()=>selected[mode];
  const title=n=>n===0 ? mode==='speed'?t('chapter',challenge.chapter):t('all',challenge.season)
    : t(mode==='season'?'event':'level',n);
  const btn=(id,label,cls='',aria='')=>'<button type="button" class="'+cls+'" data-r="'+id+'"'+
    (aria?' aria-label="'+esc(aria)+'"':'')+'>'+label+'</button>';
  const local=()=>mode==='normal'?state.best?.[cur()]:null;
  const nickname=r=>esc(r?.name || (r?.tag?t('player')+' '+r.tag.slice(-4):t('player')));
  const avatar=r=>icon((parseInt(r?.tag?.slice(-4) || '0',16)||0)%6);
  const current=()=>scope==='region'?data?.regional:data?.world;
  const own=()=>current()?.me;
  function row(r,personal=false) {
    const rank=r.rank||0;
    const medal=rank>0 && rank<=3?' dc-r-medal dc-r-'+rank:'';
    const best=mode==='normal' && levels?.[cur()-1];
    const tier=best && ['s','a','b'].find(x=>r.ms<=best['speed_tier_'+x+'_sec']*1000);
    return '<div class="dc-r-person'+medal+(personal?' dc-r-self':'')+'">'+
      '<b class="dc-r-position">'+(rank===1?icon('crown'):'')+(rank||'–')+'</b>'+
      '<span class="dc-r-avatar">'+avatar(r)+'</span>'+
      '<span class="dc-r-label"><bdi>'+nickname(r)+'</bdi><small>'+
      (r.region?esc(r.region)+' · ':'')+r.moves+' '+t('moves')+'</small></span>'+
      (r.boosted?'<span title="'+t('tool')+'">'+icon('rainbow')+'</span>':'')+
      '<strong>'+(tier?'<em>'+tier.toUpperCase()+'</em>':'')+time(r.ms)+'</strong></div>';
  }
  const empty=(id,art='trophy',extra='')=>'<div class="dc-r-empty">'+
    '<div class="dc-r-mainart">'+icon(art)+'</div><b>'+id+'</b>'+extra+'</div>';
  function panel() {
    if (locked()) return empty(t('locked',lockAt()),'chest');
    if (paused) return empty(t('gone'),'0',btn('join',t('join'),'dc-r-teal'));
    if (err) return empty(err,'clock',btn('refresh',t('retry'),'dc-r-teal'));
    if (!data) return empty(t('loading'),'0');
    if (!current()) return empty(t('noRegion'),'rainbow');
    if (!current().rows.length) return empty(!cur() || (mode==='speed'&&!challenge.open) ? t('empty'):t('claim'));
    return current().rows.map(r=>row(r)).join('');
  }
  function board() {
    const race=mode==='speed', season=mode==='season';
    const showJoin=!paused && !locked();
    const replay=own() || local();
    const profile=data?.player;
    let summary=!cur()?t('sum',race?10:20):race?t('speedRule'):t('rules');
    if (race) summary=t('group'+(data?.division??api.division(state.pss)))+' · '+summary;
    const action=locked() ? btn('unlock',t('start'),'dc-r-teal')
      : race && !challenge.open ? '<span class="dc-r-wait">'+icon('calendar')+t('weekend')+'</span>'
      : race && paused ? '' : btn('play',icon(race?'clock':'star')+(race?t('race'):season&&!onEvent?t('back'):replay?t('again'):t('start')),'dc-r-teal');
    return '<div class="dc-r-frame">'+
      '<div class="dc-r-head">'+icon('trophy')+'<h2>'+t('title')+'</h2>'+
      btn('edit',avatar(profile)+'<span>'+pencil+'</span>','dc-r-prof',t('edit'))+'</div>'+
      '<div class="dc-r-tabs">'+['normal','speed','season'].map(x=>btn('mode:'+x,
        (!publicUnlocked && x!=='normal'?lock:'')+t(x),mode===x?'on':'')).join('')+'</div>'+
      '<div class="dc-r-choose">'+btn('prev','‹','',t('prev'))+btn('pick',title(cur())+' ▾','',t('pick'))+
        btn('next','›','',t('next'))+'</div>'+
      '<div class="dc-r-scope">'+['global','region','friends'].map(x=>btn('scope:'+x,
        ((x==='friends'?!friendsUnlocked:!publicUnlocked)?lock:'')+
        (x==='region' && data?.region?t(x)+' '+esc(data.region):t(x)),scope===x?'on':'')).join('')+'</div>'+
      '<div class="dc-r-caption"><span>'+t('rank')+'</span><span>'+t('player')+'</span><span>'+t('time')+'</span></div>'+
      '<div class="dc-r-list" aria-live="polite">'+panel()+'</div>'+
      (own()?row(own(),true):
        '<div class="dc-r-my">'+icon(0)+'<b>'+t('best')+'</b><strong>'+(local()?.ms?time(local().ms):t('noTime'))+'</strong></div>')+
      '<div class="dc-r-actions">'+(scope==='friends'&&showJoin?btn('friendList',t('friendList'),'dc-r-berry'):'')+action+'</div>'+
      '<div class="dc-r-fine">'+summary+
        (scope==='region'?' <a href="https://db-ip.com/db/download/ip-to-country-lite" target="_blank" rel="noopener noreferrer" aria-label="DB-IP">'+t('credit')+'</a>':'')+
      ' <a class="privacy-link" href="/arcade/privacy/" target="_blank" rel="noopener noreferrer">'+t('policy')+'</a></div>'+btn('close','×','dc-r-x',t('close'))+'</div>';
  }
  function sheet() {
    const code=data?.player?.tag;
    const codeLine=code?'<div class="dc-r-code"><label>'+t('code')+'</label><code>'+esc(code)+'</code>'+
      btn('copy',t('copy'),'dc-r-berry')+'</div>':'';
    const input=(value,placeholder,max)=>'<input type="text" id="dc-r-input" autocomplete="off" autocapitalize="off"'+
      ' spellcheck="false" maxlength="'+max+'" aria-label="'+t(placeholder)+'" placeholder="'+t(placeholder)+'" value="'+esc(value)+'">';
    let content='';
    if (overlay==='pick') {
      content='<div class="dc-r-grid">'+options().map(n=>btn('set:'+n,n||title(0),cur()===n?'on':'')).join('')+'</div>';
    } else if (paused) {
      content='<p>'+t('privacy')+'</p>'+btn('join',t('join'),'dc-r-teal');
    } else if (overlay==='friendList') {
      content=codeLine+'<div class="dc-r-fields">'+input('','codeHint',10)+btn('add',t('add'),'dc-r-teal')+'</div>'+
        '<p>'+t('local')+'</p><div class="dc-r-buddies">'+state.friends.map(code=>'<div>'+avatar({tag:code})+
        '<span>'+esc(names[code]||code)+'</span>'+btn('remove:'+code,'×','dc-r-danger',t('remove'))+'</div>').join('')+'</div>';
    } else {
      content=(meta?.title?.()?'<strong>'+esc(meta.title())+'</strong>':'')+codeLine+
        '<div class="dc-r-fields">'+input(data?.player?.name,'name',24)+btn('rename',t('ok'),'dc-r-teal')+
        '</div><small>'+t('nameHint')+'</small><p>'+t('privacy')+'</p>'+
        (err?btn('refresh',t('retry'),'dc-r-berry'):'')+'<a class="privacy-link" href="/arcade/privacy/" target="_blank" rel="noopener noreferrer">'+t('policy')+'</a>';
    }
    return '<div class="dc-r-shade"><div class="dc-r-sheet" role="dialog" aria-label="'+t(overlay)+'"><h3>'+t(overlay)+'</h3>'+
      content+'<div class="dc-r-msg" role="status">'+notice+'</div>'+btn('back',t('back'),'dc-r-back')+'</div></div>';
  }
  function render() {
    if (!host.isConnected) return;
    const field=host.querySelector('input'), value=field?.value;
    const focused=field && document.activeElement===field;
    const pos=field?.selectionStart;
    if (host.children.length) host.classList.add('dc-r-still');
    host.innerHTML=board()+(overlay?sheet():'');
    const input=host.querySelector('input');
    if (input && focused) {input.value=value;input.focus();input.setSelectionRange(pos,pos);}
    host.querySelectorAll('.dc-r-grid .on').forEach(b=>b.scrollIntoView({block:'nearest'}));
  }
  function message(text) {
    notice=text;
    const box=host.querySelector('.dc-r-msg');
    if (box) box.textContent=text;
  }
  async function refresh() {
    const token=++load;
    const old=data?.player;
    err='';data=null;
    render();
    if (paused || (locked() && overlay!=='edit')) return;
    try {
      const response=await api.getRanking({level:cur()||1,track:kind(),pss:state.pss,
        friends:!publicUnlocked || scope==='friends'?state.friends:undefined});
      if (token!==load || !host.isConnected) return;
      data=response;
      if (response.challenge) challenge=response.challenge;
      if (response.paused) {paused=true;state.ranking=false;save();}
      for (const r of response.world?.rows||[]) if (r.name) names[r.tag]=r.name;
    } catch {
      if (token!==load) return;
      err=t('offline');
      if (old) data={player:old};
    }
    render();
  }

  function leave(callback=onClose,n) {
    load++;host.remove();
    callback?.(n);
  }
  async function action(raw) {
    if (busy) return;
    const [id,arg]=raw.split(':');
    const field=host.querySelector('input'), value=field?.value?.trim()||'';
    notice='';
    switch(id) {
      case 'close': return leave();
      case 'mode': mode=arg;return refresh();
      case 'scope': scope=arg;return refresh();
      case 'prev': case 'next': {
        const items=options(), d=id==='prev'?-1:1;
        selected[mode]=items[(items.indexOf(cur())+d+items.length)%items.length];
        return refresh();
      }
      case 'refresh': return refresh();
      case 'set': selected[mode]=Number(arg);overlay='';return refresh();
      case 'unlock': return leave(onPlay,cap);
      case 'play':
        if (locked()) return;
        if (mode==='speed') {if (challenge.open && !paused) return leave(onSpeed,cur()||start());return;}
        if (mode==='season') return leave(onEvent||onClose,cur()||1);
        return leave(onPlay,cur());
      case 'edit': case 'friendList': case 'pick':
        overlay=id;
        if (id==='edit' && !data?.player) return refresh();
        return render();
      case 'back':
        if (track==='profile' && overlay==='edit') return leave();
        overlay='';return render();
      case 'add': {
        const tag=value.toUpperCase();
        if (!tagOk(tag) || state.friends.includes(tag) || tag===data?.player?.tag) return message(t('badCode'));
        if (state.friends.length>=100) return message(t('full'));
        state.friends.unshift(tag);field.value='';save();return refresh();
      }
      case 'remove':
        state.friends=state.friends.filter(s=>s!==arg);save();return refresh();
      case 'copy':
        try { await navigator.clipboard.writeText(data.player.tag); message(t('copied')); }
        catch {
          const r=document.createRange(), sel=window.getSelection();
          r.selectNodeContents(host.querySelector('code'));sel.removeAllRanges();sel.addRange(r);
        }
        return;
    }
    busy=true;
    try {
      if (id==='rename') {
        if ([...value].length>12) return message(t('invalid'));
        await api.renamePlayer(value);
        notice=t('saved');
      } else if (id==='join' && paused) {
        await api.joinRanking();
        paused=false; state.ranking=true;
        overlay=track==='profile'?'edit':'';
        save();
      }
      await refresh();
    } catch(error) {
      message(t(['taken','invalid','blocked'].includes(error.message)?error.message:
        error.status===429?'throttled':'offline'));
    } finally {busy=false;}
  }
  host.addEventListener('click',e=>{
    const b=e.target.closest('button[data-r]');
    if (b) action(b.dataset.r);
    else if (e.target.classList.contains('dc-r-shade')) action('back');
  });
  host.addEventListener('keydown',e=>{
    if (e.key==='Escape') {e.preventDefault();action(overlay?'back':'close');}
    else if (e.key==='Enter' && e.target.matches('input') && !e.isComposing) {
      e.preventDefault();action(overlay==='edit'?'rename':'add');
    }
    e.stopPropagation();
  });
  async function awards() {
    if (paused || !publicUnlocked || !meta?.grantRanking || !api.claimAwards) return;
    const won=await api.claimAwards(meta).catch(()=>[]);
    if (!won?.length || !host.isConnected) return;
    const toast=document.createElement('div');
    toast.className='dc-r-toast';toast.setAttribute('role','status');
    toast.textContent=t('award')+' · '+won.flatMap(a=>Object.entries(a.reward)
      .map(([k,v])=>meta.toolName(k)+' ×'+v)).join(' · ');
    host.append(toast);
    setTimeout(()=>toast.remove(),5200);
  }
  refresh().then(awards);
  return host;
}
