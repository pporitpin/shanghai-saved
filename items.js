/* 많이 사 오는 것. n: 한국어 상하이 글 165개(2026-12-28 수집, 협찬·광고 글 제외, sources.txt)에서 이 물건을 말한 글쓴이 수. 판매량이 아니다.
   at: 파는 곳(places.js id), etc: 지도에 없는 파는 곳, q: 고덕 검색어 */
const ITEMS=[
{id:'rabbit',ko:'토끼사탕 (다바이투)',zh:'大白兔奶糖',n:11,price:'한 봉지 15~20위안',d:'우유 맛 캐러멜. 말차·망고 같은 맛도 있어요.',at:['firstfood','daibaitu','hema']},
{id:'qingzhi',ko:'칭즈 생일 핸드크림',zh:'青稚生日花护手霜',n:6,price:'39~69위안',d:'365일 꽃이 달라서 생일 날짜로 골라요.',at:['qingzhi','qingzhi2']},
{id:'lady',ko:'여인크림',zh:'上海女人雪花膏',n:2,price:'15~30위안',d:'치파오 입은 여인이 그려진 틴케이스 크림. 미인크림이라고도 해요.',at:['nvren','tianzifang','yuyuan']},
{id:'disney',ko:'디즈니 굿즈',zh:'上海迪士尼周边',n:4,price:'49~399위안',d:'상하이 옷을 입은 인형, 리나벨, 핀 배지.',at:['disneystore','disney']},
{id:'lays',ko:'오이맛 레이즈',zh:'乐事黄瓜味薯片',n:3,price:'5~8위안',d:'한국에 없는 감자칩. 토마토맛도 많이 사요.',at:['hema'],etc:'편의점 全家·罗森'},
{id:'tea',ko:'중국차',zh:'茶叶',n:10,price:'50~200위안',d:'우롱차, 재스민차, 보이차. 티백이면 나눠주기 쉬워요.',at:['yuyuan','tianzifang','hema']},
{id:'teaset',ko:'찻잔·다기',zh:'茶具',n:10,price:'',d:'잔 하나씩도 팔아요. 깨지지 않게 포장을 부탁하세요.',at:['tianzifang','yuyuan']},
{id:'blan',ko:'블랜버니 틴케이스 차',zh:'BLANBUNNY 茶',n:7,price:'',d:'토끼 그림 상자가 예뻐서 선물로 많이 사요.',at:['blan']},
{id:'baijiu',ko:'고량주·백주',zh:'白酒',n:6,price:'',d:'마오타이는 한 병 1,500위안부터라 공식 매장에서 사는 게 안전해요.',at:['firstfood','hema'],etc:'공항 면세점'},
{id:'silk',ko:'실크 스카프',zh:'真丝围巾',n:3,price:'',d:'얇고 가벼워 어른 선물로 골라요.',at:['fabric','tianzifang']},
{id:'oreo',ko:'중국 한정 오레오',zh:'奥利奥',n:5,price:'',d:'말차, 복숭아·포도, 생일 케이크맛.',at:['hema'],etc:'편의점, 핫맥스'},
{id:'mms',ko:'M&M 각인 초콜릿',zh:"M&M'S 定制巧克力",n:3,price:'',d:'사진이나 이름 첫 글자를 새길 수 있어요.',at:['mms']},
{id:'miniso',ko:'미니소 캐릭터 상품',zh:'名创优品',n:12,price:'',d:'한국에 없는 캐릭터 상품이 있어요.',at:['miniso']},
{id:'magnet',ko:'냉장고 자석·키링',zh:'冰箱贴',n:5,price:'',d:'예원, 톈쯔팡에서 값을 비교하고 사세요.',at:['yuyuan','tianzifang']},
{id:'city',ko:'스타벅스 상하이 컵',zh:'星巴克上海城市杯',n:1,price:'',d:'도시 이름이 들어간 머그와 텀블러.',at:['roastery'],etc:'시내 스타벅스'},
{id:'butterfly',ko:'나비 과자 (후뎨쑤)',zh:'蝴蝶酥',n:1,price:'한 상자 35~128위안',d:'바삭한 하트 모양 파이. 부서지기 쉬워 틴케이스가 좋아요.',at:['parkhotel','firstfood']},
{id:'harmay',ko:'하메이 미니 화장품',zh:'话梅 小样',n:5,price:'',d:'유명 브랜드 작은 용량을 골라 담아요.',at:['harmay']},
{id:'sauce',ko:'훠궈·마라 소스',zh:'火锅底料',n:7,price:'',d:'소기름(牛油)이나 고기가 든 것은 한국에 못 가져올 수 있어요. 성분을 보고 고르세요.',at:['hema']},
{id:'sun',ko:'챠챠 해바라기씨',zh:'洽洽瓜子',n:1,price:'',d:'빨간 봉지 매콤한 맛이 인기예요.',at:['hema'],etc:'편의점'},
{id:'qipao',ko:'치파오',zh:'旗袍',n:1,price:'',d:'맞춤은 빠르면 이틀 걸려요. 첫날 맡기는 게 좋아요.',at:['fabric','tianzifang']},
{id:'chiikawa',ko:'치이카와 굿즈',zh:'吉伊卡哇周边',n:3,price:'',d:'상하이 한정 인형과 키링은 난징동루 매장, 빵과 빵집 굿즈는 신톈디 베이커리에 있어요.',at:['chiikawa','chiibakery']}].sort((a,b)=>b.n-a.n);
