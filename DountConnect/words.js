export const languages=['zh-Hant','zh-Hans','en','ja','ko']
const rows=`
title 甜甜圈連線|甜甜圈连线|Donut Connect|ドーナツコネクト|도넛 커넥트
level 第 @ 關|第 @ 关|Level @|ステージ @|스테이지 @
moves 剩餘步數|剩余步数|Moves left|残り手数|남은 횟수
time 剩餘時間|剩余时间|Time left|残り時間|남은 시간
map 地圖|地图|Map|マップ|지도
shop 商店|商店|Shop|ショップ|상점
events 活動|活动|Events|イベント|이벤트
ranks 排行|排行|Ranks|ランキング|순위
pause 暫停|暂停|Pause|一時停止|일시 정지
options 設定|设置|Settings|設定|설정
close 關閉|关闭|Close|閉じる|닫기
music 音樂|音乐|Music|音楽|음악
sound 音效|音效|Sounds|効果音|효과음
buzz 震動|振动|Vibration|振動|진동
motion 減少動態效果|减少动态效果|Reduce motion|動きを減らす|동작 줄이기
tips 操作提示|操作提示|Hints|ヒント|힌트
back 返回|返回|Back|戻る|뒤로
resume 繼續玩|继续玩|Resume|続ける|계속하기
again 再玩一次|再玩一次|Retry|もう一度|다시 하기
retry 重新開始|重新开始|Restart|やり直す|다시 시작
life 放棄本局將扣除 1 顆愛心|放弃本局将扣除 1 颗爱心|Leaving costs one life|やめるとライフが1減ります|포기하면 하트 1개가 줄어요
play 開始|开始|Play|スタート|시작
speed 競速挑戰|竞速挑战|Time trial|タイムアタック|타임 어택
practice 闖關|闯关|Story|通常|일반
race 固定盤面，不使用道具。第一筆連線開始計時|固定盘面，不使用道具。第一笔连线开始计时|Fixed tray, no tools. Time starts on your first touch.|固定配置・道具なし。最初のタッチから計測|고정 보드, 아이템 없음. 첫 터치에 측정 시작
event 活動 @|活动 @|Event @|イベント @|이벤트 @
quick 閃電挑戰|闪电挑战|Lightning|稲妻チャレンジ|번개 도전
locked 通過第 @ 關解鎖|通过第 @ 关解锁|Clear level @ to unlock|ステージ @ クリアで解放|@ 스테이지 완료 후 열려요
next 下一關|下一关|Next|次へ|다음
goal 本關目標|本关目标|Goals|目標|목표
first 首次通關|首次通关|First clear|初クリア|첫 클리어
win 烘焙成功！|烘焙成功！|Delicious!|焼き上がり！|완성했어요!
batch 完美出爐！|完美出炉！|Perfect batch!|大成功！|완벽해요!
run 無盡烘焙|无尽烘焙|Endless|エンドレス|무한 도전
combo 連勝 @ 場|连胜 @ 场|@ in a row|@ 連勝|@ 연승
personal 本週個人紀錄|本周个人纪录|My weekly best|今週の自己記録|주간 개인 기록
rule 每週換盤，連過越多關越好。失敗即結束，不扣愛心。|每周换盘，连过越多关越好。失败即结束，不扣爱心。|New trays every week. Win as many in a row as you can. A loss ends the run but costs no lives.|毎週トレイが変わる連勝チャレンジ。失敗で終了。ライフは減りません。|매주 새 보드에서 연승에 도전하세요. 실패하면 도전은 끝나지만 하트는 줄지 않아요.
done 傳說烘焙師|传说烘焙师|Master baker|伝説の職人|전설의 제빵사
boss 章節挑戰|章节挑战|Chapter final|章の最終戦|챕터 도전
lose 再試一次吧|再试一次吧|Give it another try|再挑戦しよう|다시 도전해요
plus 續關|续关|Continue|手数追加|이어하기
loop 糖霜爆發！|糖霜爆发！|Sugar rush!|シュガーラッシュ！|슈가 러시!
line @ 連|@ 连|@ linked|@ 連結|@ 연결
avg 平均連線|平均连线|Avg. chain|平均連結|평균 연결
loops 閉環|闭环|Loops|ループ|고리
best 最快紀錄|最快纪录|Personal best|自己ベスト|최고 기록
stamp 不計排名|不计排名|Unranked|記録対象外|순위 제외
offline 已存本機，連線後同步|已存本机，连线后同步|Saved here. Syncs when online.|端末に保存。接続時に同期|기기에 저장됨. 연결 후 동기화
rankfail 未能登記此成績|未能登记此成绩|Score not registered|記録を登録できません|기록 등록 실패
warn 暫停至多 2 次共 30 秒，切換視窗逾 10 秒不計排名|暂停至多 2 次共 30 秒，切换窗口逾 10 秒不计排名|2 pauses, 30s total. Over 10s away voids ranking.|一時停止は2回、合計30秒。10秒以上離れると無効|일시 정지 2회, 총 30초. 화면을 10초 넘게 벗어나면 순위 제외
skip 略過|跳过|Skip|スキップ|건너뛰기
pickup 選擇道具|选择道具|Choose tools|道具を選択|아이템 선택
free 新道具|新道具|New tool|新しい道具|새 아이템
select 點選一個甜甜圈|点选一个甜甜圈|Tap a donut|ドーナツをタップ|도넛을 누르세요
none 道具已用完|道具已用完|No tools left|使い切りました|아이템을 다 썼어요
mix 烤盤重新排列|烤盘重新排列|Tray shuffled|並び替えました|보드를 섞었어요
help 玩法|玩法|How to play|遊び方|게임 방법
glaze 糖霜|糖霜|Frosting|アイス|설탕 코팅
obstacle 障礙|障碍|Blockers|障害物|장애물
cherry 櫻桃|樱桃|Cherries|チェリー|체리
help1 按住滑過相鄰的同色圈|按住滑过相邻的同色圈|Drag through matching neighbors|同じ色を上下左右につなごう|같은 색을 상하좌우로 이으세요
help2 試著連起更多檸檬圈|试着连起更多柠檬圈|Link a longer lemon chain|レモンを長くつなごう|레몬을 길게 이어요
help3 連回起點，清掉整盤同色圈|连回起点，清掉整盘同色圈|Close a loop to clear that color|輪を作って同じ色を全部消そう|고리를 만들면 같은 색이 전부 사라져요
help4 在步數用完前收齊目標|在步数用完前收齐目标|Hit the goals before moves run out|手数内に目標を達成しよう|횟수 안에 목표를 채워요
help5 留下更多步數，贏得三星|留下更多步数，赢得三星|Save moves for three stars|少ない手数で星3つを狙おう|횟수를 아끼면 별 세 개!
help6 點一下道具，增加三步|点一下道具，增加三步|Tap +3 for extra moves|道具を使って手数を3つ追加|아이템으로 3회 추가
help7 湊出一個方形就能畫圈|凑出一个方形就能画圈|Make a square to form a loop|四角形を作って輪にしよう|네모를 만들어 고리를 닫아요
help8 連得越長，越省步數|连得越长，越省步数|Longer chains save moves|長くつなぐと手数を節約|길게 이으면 횟수가 절약돼요
help10 收齊兩色，別忘了畫圈|收齐两色，别忘了画圈|Collect both colors and make loops|2色を集めて輪も作ろう|두 색을 모으고 고리도 만들어요
help11 連上冰糖或從旁消除來破冰|连上冰糖或从旁消除来破冰|Link on or near frost to crack it|氷かその隣を消して割ろう|얼음이나 옆 도넛을 지워요
help21 清空下方，讓櫻桃落到底|清空下方，让樱桃落到底|Clear below to drop cherries|下を消してチェリーを落とそう|아래를 지워 체리를 떨어뜨려요
help31 連上爆漿圈，炸開周圍|连上爆浆圈，炸开周围|Link a bomb to burst nearby donuts|ボムで周りを消そう|폭탄을 이어 주변을 터뜨려요
help41 消除鎖旁的圈來解鎖|消除锁旁的圈来解锁|Clear beside a lock to open it|鍵の隣を消して開けよう|자물쇠 옆을 지워서 열어요
help51 彩虹圈能接任何口味|彩虹圈能接任何口味|Rainbow rings match any flavor|虹色はどの色にもつながるよ|무지개는 모든 색과 연결돼요
help61 從傳送門接到另一端|从传送门接到另一端|Link between paired portals|ゲートの間をつなごう|포털 사이를 연결해요
help71 從旁清除巧克力，阻止擴散|从旁清除巧克力，阻止扩散|Clear beside chocolate to stop it spreading|隣を消してチョコの広がりを止めよう|옆을 지워 초콜릿이 번지는 걸 막아요
help81 雙層糖霜要敲兩次|双层糖霜要敲两次|Crack double frost twice|二重の氷は2回割ろう|이중 얼음은 두 번 깨요
help91 先看目標，再規劃路線|先看目标，再规划路线|Plan your chain around the goals|目標を見て順番を考えよう|목표를 보고 순서를 정해요
help101 留意櫻桃也會橫移|留意樱桃也会横移|Cherries can slide sideways|チェリーは横にも移動するよ|체리가 옆으로도 움직여요
help111 連上時鐘圈，爭取時間|连上时钟圈，争取时间|Link clocks to earn extra time|時計をつないで時間を追加|시계를 연결해 시간을 벌어요
help121 超級彩虹圈，連出大爆發|超级彩虹圈，连出大爆发|Link super rings for a big burst|スーパーリングで一気に消そう|슈퍼 도넛을 이어 크게 터뜨려요
help131 從鎖旁消除兩次解鎖|从锁旁消除两次解锁|Clear twice beside a double lock|二重の鍵は隣を2回消そう|이중 잠금은 옆을 두 번 지워요
help141 大烤盤更容易找到閉環|大烤盘更容易找到闭环|Find loops on a larger tray|大きなトレイで輪を探そう|넓은 판에서 고리를 찾아요
help151 破冰的同時阻止巧克力擴散|破冰的同时阻止巧克力扩散|Break frost and block chocolate|氷を割り、チョコを止めよう|얼음도 깨고 초콜릿도 막아요
help161 糖粉圈能連上任意口味|糖粉圈能连上任意口味|Powdered rings match any flavor|粉砂糖はどの色にもつながるよ|슈가 파우더는 모든 색과 연결돼요
help171 每一步都會切換掉落方向|每一步都会切换掉落方向|Gravity turns after every move|毎回、落ちる向きが変わるよ|매번 떨어지는 방향이 바뀌어요
help181 找長鏈，挑戰六色三星|找长链，挑战六色三星|Aim for three stars with six flavors|6色で星3つを狙おう|여섯 색으로 별 세 개에 도전해요
help191 最後十關，挑戰傳說之塔|最后十关，挑战传说之塔|Ten final bakes to the top|最後の10ステージに挑戦|마지막 열 스테이지에 도전해요
`
const dict=Object.fromEntries(rows.trim().split('\n').map(s=>[s.slice(0,s.indexOf(' ')),s.slice(s.indexOf(' ')+1).split('|')]))
const zones=[
'草莓烘焙坊 藍莓糖霜池 櫻桃港灣 爆漿小鎮 焦糖鎖鏈工坊 彩虹糖峽谷 甜甜圈迷宮 熔岩巧克力帶 雙層糖霜原 大師甜點殿 雙櫻海峽 時光烤箱 超級彩虹糖 雙層焦糖鎖 廣闊糖霜野 冰火甜點屋 迷霧糖粉 重力烘焙坊 精英品鑑會 傳說甜甜圈塔'.split(' '),[],
'Strawberry Bakery|Blueberry Lagoon|Cherry Harbor|Burst Town|Caramel Workshop|Rainbow Canyon|Donut Maze|Chocolate Volcano|Frosty Fields|Dessert Palace|Twin Cherry Strait|Time Oven|Super Rainbow|Caramel Locks|Sugar Prairie|Fire & Ice|Sugar Mist|Gravity Bakery|Tasting Club|Legendary Tower'.split('|'),
'いちごベーカリー ブルーベリーの池 チェリー港 ボムの町 カラメル工房 虹の谷 ドーナツ迷路 チョコ火山 二重の氷原 お菓子の宮殿 双子の海峡 時のオーブン スーパー虹色 二重の鍵 砂糖の草原 氷と炎 粉砂糖の霧 重力ベーカリー 試食会 伝説の塔'.split(' '),
'딸기 제과점|블루베리 연못|체리 항구|폭탄 마을|캐러멜 공방|무지개 협곡|도넛 미로|초콜릿 화산|얼음 들판|디저트 궁전|쌍둥이 해협|시간 오븐|슈퍼 무지개|이중 잠금|설탕 초원|불과 얼음|설탕 안개|중력 제과점|시식회|전설의 탑'.split('|')]
export function strings(lang){
 const index=()=>Math.max(0,languages.indexOf(lang()))
 return {t:(key,n)=>dict[key]?.[index()]?.replace('@',n)??'',zone:cfg=>zones[index()][cfg.chapter-1]||cfg.chapter_name}
}
