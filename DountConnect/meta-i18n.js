// Bakery labels. Each row is Traditional Chinese, Simplified Chinese, English, Japanese, Korean.
const messages=Object.fromEntries(`
shop|甜點商店|甜点商店|Bake shop|スイーツショップ|디저트 상점
items|道具|道具|Tools|道具|도구
packs|禮包|礼包|Packs|パック|패키지
skins|收藏|收藏|Closet|コレクション|컬렉션
season|花園季|花园季|Garden festival|ガーデン祭|정원 축제
tasks|任務|任务|Tasks|ミッション|미션
events|挑戰|挑战|Events|チャレンジ|도전
pass|通行證|通行证|Pass|パス|패스
market|兌換|兑换|Market|交換|교환
close|關閉|关闭|Close|閉じる|닫기
claim|領取|领取|Claim|受け取る|받기
claimAll|全部領取|全部领取|Claim all|一括受取|모두 받기
claimed|已領取|已领取|Claimed|受取済み|수령 완료
got|已獲得|已获得|Collected!|獲得したよ！|획득 완료!
login|每日出爐|每日出炉|Daily treats|毎日のおやつ|오늘의 간식
day|第 {0} 天|第 {0} 天|Day {0}|{0}日目|{0}일 차
unlock|第 {0} 關|第 {0} 关|Lv. {0}|レベル{0}|레벨 {0}
owned|持有 {0}|持有 {0}|Owned · {0}|所持数 {0}|보유 {0}
choose|換上|换上|Wear|着替える|적용
wearing|使用中|使用中|In use|使用中|사용 중
stock|道具工坊|道具工坊|Baker’s tools|道具工房|도구 공방
offer|週四工坊 8 折|周四工坊 8 折|Thursday · 20% off|木曜 20%オフ|목요일 20% 할인
free|免費|免费|Free|無料|무료
return|歡迎回來|欢迎回来|Welcome back|おかえりなさい|다시 만나 반가워요
coins|金幣|金币|Coins|コイン|코인
gems|寶石|宝石|Gems|ジェム|보석
hearts|體力|体力|Lives|ライフ|하트
dust|糖粉|糖粉|Sugar|粉砂糖|설탕
points|花園積分|花园积分|Pass points|パスポイント|패스 포인트
fragments|造型碎片|造型碎片|Style pieces|スタイルのかけら|테마 조각
steps|加 3 步|加 3 步|Three more moves|プラス3手|3회 추가
stepsDesc|開局多 3 步。|开局多 3 步。|Start with 3 extra moves.|最初から手数が3増えます。|3회 더 이동할 수 있어요.
rolling|小擀麵杖|小擀面杖|Rolling pin|めん棒|밀대
rollingDesc|敲掉一顆甜甜圈或一層障礙。|敲掉一颗甜甜圈或一层障碍。|Remove one donut or one obstacle layer.|ドーナツ1個か障害物1層を消します。|도넛 하나나 장애물 한 겹을 제거해요.
rainbow|彩虹圈|彩虹圈|Rainbow ring|レインボー|무지개 링
rainbowDesc|開局放入一顆可連任意口味的彩虹圈。|开局放入一颗可连任意味道的彩虹圈。|Start with a wild donut that matches any flavor.|どの味ともつながるリングを1個置きます。|모든 맛과 연결되는 링 하나로 시작해요.
shuffle|重排烤盤|重排烤盘|Reshuffle|シャッフル|다시 섞기
shuffleDesc|重新排列烤盤上的甜甜圈。|重新排列烤盘上的甜甜圈。|Mix up the donuts on your tray.|トレイのドーナツを並べ替えます。|트레이의 도넛을 다시 섞어요.
bomb|爆漿圈|爆浆圈|Jam burst|ジャムバースト|잼 팡팡
bombDesc|開局放入一顆可消除 3×3 的爆漿圈。|开局放入一颗可消除 3×3 的爆浆圈。|Start with a donut that clears a 3×3 area.|周りの3×3マスを消すリングを置きます。|3×3칸을 지우는 링 하나로 시작해요.
brush|口味刷|口味刷|Flavor brush|フレーバー筆|맛 바꾸기
brushDesc|把 3×3 的區域刷成目標口味。|把 3×3 的区域刷成目标口味。|Paint a 3×3 area with a target flavor.|3×3マスを目標の味に変えます。|3×3칸을 목표 맛으로 바꿔요.
timer|烤箱計時器|烤箱计时器|Oven timer|タイマー|오븐 타이머
timerDesc|限時關卡增加 10 秒。|限时关卡增加 10 秒。|Add 10 seconds in timed levels.|時間制ステージで10秒延長します。|시간제 레벨에서 10초를 추가해요.
super|超級彩虹圈|超级彩虹圈|Super rainbow|スーパーリング|슈퍼 무지개
superDesc|開局放入一顆萬用口味爆漿圈。|开局放入一颗万能口味爆浆圈。|Start with a wild ring that bursts in a 3×3 area.|どの味ともつながり、3×3マスを消します。|어떤 맛과도 연결해 3×3칸을 지워요.
infinity|無限體力|无限体力|Unlimited lives|無限ライフ|무제한 하트
livesDesc|第 11 關起，失敗才會扣體力。每 20 分鐘恢復一顆。|第 11 关起，失败才会扣体力。每 20 分钟恢复一颗。|From level 11, only a loss costs a life. One refills every 20 minutes.|レベル11から失敗時にライフを1消費。20分で1回復します。|레벨 11부터 실패할 때만 하트가 줄어요. 20분마다 하나씩 회복돼요.
next|下顆體力|下颗体力|Next life|次のライフ|다음 하트
full|體力已滿|体力已满|Lives full|ライフ満タン|하트 가득
minutes|{0} 分鐘|{0} 分钟|{0} min|{0}分|{0}분
continue|再接再厲|再接再厉|Keep baking?|もう少し遊ぶ？|계속할까요?
advance|再走 {0} 步|再走 {0} 步|+{0} moves|あと{0}手|+{0}회
seconds|再加 {0} 秒|再加 {0} 秒|+{0} seconds|あと{0}秒|+{0}초
priceRules|每局最多續關 3 次，依序為 10、15、25 顆寶石。|每局最多续关 3 次，依次为 10、15、25 颗宝石。|Up to 3 continues per round for 10, 15, then 25 gems.|1プレイ最大3回。順に10、15、25ジェムです。|한 판에 최대 3번, 순서대로 보석 10, 15, 25개가 필요해요.
enough|寶石不足|宝石不足|Not enough gems|ジェム不足|보석 부족
noCoins|金幣不足|金币不足|Not enough coins|コイン不足|코인 부족
storeDemo|體驗商店，所有標價均為模擬，不會扣款。|体验商店，所有标价均为模拟，不会扣款。|Demo store. All prices are simulated. No charges.|体験ストアです。表示は参考価格で、課金はありません。|체험 상점이에요. 표시된 가격은 예시이며 결제되지 않아요.
trial|模擬購買|模拟购买|Test purchase|購入体験|구매 체험
simulate|開始體驗|开始体验|Try it|体験する|체험하기
video|模擬廣告|模拟广告|Demo ad|模擬広告|광고 체험
watch|觀看廣告|观看广告|Watch ad|広告を見る|광고 보기
loadingAd|正在載入廣告…|正在加载广告…|Loading ad…|広告を読み込み中…|광고 불러오는 중…
noAd|暫時無法播放廣告，請稍後再試。|暂时无法播放广告，请稍后再试。|Ad unavailable. Try again later.|広告を表示できません。後でもう一度お試しください。|나중에 다시 시도해 주세요.
adPrivacy|廣告隱私設定|广告隐私设置|Ad privacy|広告のプライバシー|광고 개인정보 설정
noForm|目前沒有可用的隱私選項。|目前没有可用的隐私选项。|No privacy options available.|現在設定できる項目はありません。|현재 사용 가능한 옵션이 없습니다.
videoDesc|這是體驗動畫，不會播放真實廣告。|这是体验动画，不会播放真实广告。|This short preview has no real ads.|お試し映像です。実際の広告は流れません。|체험용 영상으로 실제 광고는 재생되지 않아요.
starter|初烤禮盒|初烤礼盒|Starter box|はじめての箱|첫 베이킹 상자
growth|成長禮盒|成长礼盒|Growth box|成長ボックス|성장 상자
growthDesc|每完成一章再領 10 顆寶石。|每完成一章再领 10 颗宝石。|Get 10 more gems per finished chapter.|章をクリアするたびに10ジェム追加。|챕터를 깰 때마다 보석 10개를 더 받아요.
monthly|甜點月卡|甜点月卡|Treat card|月間カード|디저트 월간권
monthlyDesc|連續 30 天，每天可領 15 顆寶石。|连续 30 天，每天可领 15 颗宝石。|Claim 15 gems daily for 30 days.|30日間、毎日15ジェムを受け取れます。|30일간 매일 보석 15개를 받아요.
piggy|小豬撲滿|小猪储蓄罐|Piggy bank|貯金箱|돼지 저금통
piggyDesc|每關首次通關存 2 顆，存滿後開啟。|每关首次通关存 2 颗，存满后开启。|Bank 2 gems per first clear. Open when full.|初クリアで2ジェムずつ貯まり、満タンで開けます。|처음 깰 때마다 보석 2개가 쌓여요. 가득 차면 열어요.
active|已啟用|已启用|Active|有効|활성화
gardenFrame|花團相框|花团相框|Bloom frame|花のフレーム|꽃 액자
galaxyFrame|星光相框|星光相框|Starlight frame|星のフレーム|별빛 액자
chef|花園大師|花园大师|Garden chef|庭園のシェフ|정원 셰프
traveler|星點旅人|星点旅人|Star traveler|星の旅人|별 여행자
legend|傳說烘焙師|传说烘焙师|Legendary baker|伝説の職人|전설의 제빵사
classic|香草奶油|香草奶油|Vanilla cream|バニラクリーム|바닐라 크림
berry|樹莓花園|树莓花园|Berry garden|ベリーの庭|베리 정원
matcha|抹茶花園|抹茶花园|Matcha meadow|抹茶の庭|말차 정원
cocoa|可可糖霜|可可糖霜|Cocoa glaze|ココアシュガー|코코아 글레이즈
sunset|星夜糖果|星夜糖果|Candy cosmos|星空キャンディ|별밤 사탕
stellar|星點糖霜|星点糖霜|Star glaze|きらめくグレーズ|별빛 글레이즈
honors|榮譽收藏|荣誉收藏|Honors|勲章|명예
remove|卸下|卸下|Remove|外す|해제
wear|佩戴|佩戴|Equip|装備|장착
weekly0|花園開幕|花园开幕|Garden opening|庭園オープン|정원 개장
weekly1|花圈大師|花圈大师|Loop master|ループ名人|고리 달인
weekly2|甜點豐收|甜点丰收|Bakery harvest|お菓子集め|디저트 수확
weekly3|閃電衝刺|闪电冲刺|Final sprint|ラストスパート|마지막 질주
lightWins|完成 {0} 次閃電挑戰|完成 {0} 次闪电挑战|Win Quick bake {0} times|早焼きを{0}回クリア|번개 도전 {0}회 클리어
weeklyGoal|本週挑戰|本周挑战|Weekly special|今週の挑戦|주간 도전
skinDesc|集滿 30 枚碎片可換一款主題，遊戲難度不變。|集满 30 枚碎片可换一款主题，游戏难度不变。|Trade 30 pieces for a theme. Difficulty stays the same.|かけら30個でテーマを交換。難易度は変わりません。|조각 30개로 테마를 바꿔요. 난이도는 그대로예요.
wins|通關 {0} 次|通关 {0} 次|Win {0} rounds|{0}回クリア|{0}판 승리
loops|完成 {0} 次閉環|完成 {0} 次闭环|Close {0} loops|ループを{0}回作る|고리 {0}개 완성
chain|一次連 {0} 顆|一次连 {0} 颗|Link {0} at once|一度に{0}個つなぐ|한 번에 {0}개 연결
collected|收集 {0} 顆甜甜圈|收集 {0} 颗甜甜圈|Collect {0} donuts|ドーナツを{0}個集める|도넛 {0}개 수집
stars|獲得 {0} 顆星|获得 {0} 颗星|Earn {0} stars|星を{0}個集める|별 {0}개 모으기
eventTask|贏得 {0} 次挑戰|赢得 {0} 次挑战|Win {0} events|イベントで{0}回勝つ|도전 {0}회 승리
days|簽到 {0} 天|签到 {0} 天|Check in {0} days|{0}日ログイン|{0}일 출석
daily|每日任務|每日任务|Daily tasks|毎日のミッション|일일 미션
weekly|每週任務|每周任务|Weekly tasks|週間ミッション|주간 미션
cycle|第 {0} 季 · 第 {1} 天|第 {0} 季 · 第 {1} 天|Season {0} · Day {1}|シーズン{0}・{1}日目|시즌 {0} · {1}일 차
bonus0|今日通關金幣加倍|今日通关金币加倍|Double coins for wins|クリアコイン2倍|승리 코인 2배
bonus1|閉環任務糖粉加倍|闭环任务糖粉加倍|Double sugar for loop tasks|ループ報酬の粉砂糖2倍|고리 미션 설탕 2배
bonus2|閃電挑戰糖粉加倍|闪电挑战糖粉加倍|Double sugar in Quick bake|早焼きで粉砂糖2倍|번개 도전 설탕 2배
bonus3|道具工坊 8 折|道具工坊 8 折|20% off tools|道具が20%オフ|도구 20% 할인
bonus4|收集甜甜圈|收集甜甜圈|Collect donuts|ドーナツを集めよう|도넛 모으기
bonus5|週末競速開跑|周末竞速开跑|Weekend race opens|週末レース開催|주말 경주 시작
bonus6|週末競速決賽|周末竞速决赛|Weekend race finals|週末レース決勝|주말 경주 결승
premium|豪華版|豪华版|Premium|プレミアム|프리미엄
passDesc|完成任務和挑戰可獲積分，每 100 分升一級。|完成任务和挑战可获积分，每 100 分升一级。|Earn points in tasks and events. Every 100 points unlocks a tier.|ミッションと挑戦で100ポイントごとに1段階上がります。|미션과 도전으로 100점마다 한 단계씩 올라요.
premiumDesc|本季額外獎勵，已達成的等級都可以補領。|本季额外奖励，已达成的等级都可以补领。|Adds this season’s premium rewards, including earlier tiers.|今シーズンの達成済みの分もすべて受け取れます。|이번 시즌에 달성한 이전 단계의 보상까지 모두 받아요.
convert|季末每 10 份糖粉換 1 枚金幣，零頭留到下一季。|季末每 10 份糖粉换 1 枚金币，零头留到下一季。|Every 10 sugar becomes 1 coin at season end. The rest carries over.|終了時に粉砂糖10個で1コイン。端数は繰り越します。|시즌이 끝나면 설탕 10개당 코인 하나, 나머지는 이월돼요.
sale|季末兌換 8 折|季末兑换 8 折|Season sale · 20% off|シーズン末20%オフ|시즌 마감 20% 할인
lightning|閃電挑戰|闪电挑战|Quick bake|早焼きチャレンジ|번개 도전
lightDesc|每天一盤，60 秒內完成！|每天一盘，60 秒内完成！|A fresh tray every day. Beat it in 60 seconds!|日替わりのトレイを60秒でクリア！|매일 새 트레이를 60초 안에 완성하세요!
play|挑戰|挑战|Play|挑戦|도전
again|再玩|再玩|Replay|もう一度|다시
eventDesc|每關首次通關可得 25 積分。烤盤固定，挑戰時不使用道具。|每关首次通关可得 25 积分。烤盘固定，挑战时不使用道具。|Each first win earns 25 points. Same tray for everyone, no tools.|初クリアで25ポイント。同じ配置で道具なしの挑戦です。|첫 승리에 25점을 받아요. 도구 없이 같은 트레이에 도전해요.
fresh|狀態已更新，請再試一次。|状态已更新，请再试一次。|Something changed. Please try again.|更新しました。もう一度お試しください。|상태가 변경됐어요. 다시 시도해 주세요.
`.trim().split('\n').map(row=>{const [k,...v]=row.split('|');return [k,v]}));

export function translator(lang) {
  return (key,...args)=>{
    const code=String(typeof lang==='function'?lang():lang).toLowerCase();
    const index=/hans|zh-cn|zh-sg|^cn$/.test(code)?1:/^zh|^tw/.test(code)?0:/^ja|^jp/.test(code)?3:/^ko|^kr/.test(code)?4:2;
    return (messages[key]?.[index]??key).replace(/\{(\d+)\}/g,(_,i)=>args[i]??'');
  };
}
