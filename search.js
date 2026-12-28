/* 검색어와 종류. 검색량 자료가 아니라 한국어로 흔히 쓰는 이름(발음 표기, 한자 독음, 별명)을 손으로 모은 것 */
const ALIAS={
bund:'외탄 더번드 번드 와이딴 야경',yuyuan:'위위안 유원 예원정원 예원상성 야시장',pearl:'동방명주탑 동방밍주 야경 전망대',disney:'디즈니 디즈니랜드 상해디즈니 주토피아 테마파크',
nanjing:'남경로 남경동로 난징동루 난징로 난징루 보행거리',wukang:'무강로 무캉루 우캉루 우캉로 우캉빌딩 무강맨션 아이스크림빌딩',xintiandi:'신천지 신티엔디 신텐디',cruise:'유람선 황포강 크루즈 야경 페리',
zhujiajiao:'주가각 주지아자오 수향마을 물의도시 수상마을',renmin:'런민광장 인민광장 결혼시장',provisional:'임정 임시정부 상해임시정부 대한민국임시정부 독립운동 김구',tianzifang:'티엔즈팡 티엔쯔팡 텐즈팡 텐쯔팡 전자방 기념품',
bridge:'루쟈쭈이 루지아주이 육가취 원형육교 원형다리 스카이워크',anfu:'안복로 안푸로 안푸거리',library:'도서관 쉬자후이도서관 쉬지아후이 서가회',westbund:'웨스트번드 미술관 퐁피두 시안미술관',
sinan:'사남공관 쓰난루 스난맨션 쓰난공관',julu:'쥐루로 거록로 줘루루',jingan:'징안사 정안사 징안스 절 사원',yuyuanrd:'위위엔루 우원로 위위안로',zhangyuan:'장원 장위엔',
nature:'자연사박물관 자연박물관 공룡',tower:'상해타워 상하이센터 전망대 야경 마천루',museum:'상해박물관 푸동박물관',longhua:'용화사 롱화사 롱화쓰 절 사원',luxun:'노신공원 루쉰 윤봉길 윤봉길기념관 홍커우공원 홍구공원',
duolun:'다륜로 둬룬로 뚜어룬루',1933:'라오창팡 노장방 도살장',joycity:'조이시티 대관람차 관람차 쇼핑몰',trees:'천안천수 티엔안치엔슈 텐안첸수 천그루나무 쇼핑몰',m50:'엠오십 갤러리 예술단지',
qiantan:'타이쿠리 치엔탄 첸탄타이구리 전탄태고리 쇼핑몰',qibao:'칠보 칠보고진 치바오라오제 수향마을',zx:'백련zx 애니 굿즈 가챠 피규어 덕질',
photowith:'포토위드 스냅 네컷 인생네컷 셀프사진',photowith2:'포토위드 스냅 네컷 인생네컷 셀프사진',photowith3:'포토위드 스냅 네컷 인생네컷 셀프사진',zhapu:'자푸로다리 사포로교 자푸루다리',waibaidu:'가든브릿지 와이바이두 외백두교 철교',tianai:'첨애로 티엔아이루 사랑길',
heytea:'희차 시차 헤이티 버블티 밀크티 음료',chagee:'패왕차희 바왕차지 차지 밀크티 음료',holiland:'하오리라이 호리래 빵집 케이크',kukuang:'쿠쾅 우캉루젤라토 아이스크림',arabica:'응커피 퍼센트커피 아라비카 카페',yeren:'야인선생 예런시엔성 아이스크림',amma:'아마수작 아마쇼우쭤 버블티 밀크티 음료',manner:'매너커피 마너 카페',roastery:'스벅 스타벅스 스타벅스로스터리 카페',
henjiu:'헌지우이치엔 헌지우이첸 헌지우 흔구이전 헌쥬이첸 양꼬치 꼬치구이 꼬지',haidilao:'하이디라오 해저로 하이딜라오 훠궈 샤브샤브',lilian:'릴리안 리리안 에그타르트 타르트 빵집',diandude:'디엔더우더 디엔도우더 뎬더우더 딤섬',lailai:'래래소롱 라이라이 소롱포 샤오롱바오',
laolao:'라오라오 그랜드마더 그랜마 할머니집 상해라오라오',yeshanghai:'야상해 예샹하이 예상하이 북경오리',dahuchun:'대호춘 따후춘 셩젠바오 군만두',nanxiang:'남상만두 난시앙 난샹 남상소롱포 만두',polux:'폴럭스 폴룩스 브런치 프렌치토스트',
xiejia:'해가대원 시에지아다위엔 셰자다위안 게살면 게국수',zhuang:'장씨융흥 좡스롱싱 장스롱싱 게살면 게국수',yuxingji:'유흥기 위씽지 위싱지 게살면 게국수',laojishi:'노길사 라오지스 홍샤오로우',zhuguangyu:'주광위 주광옥 훠궈 샤브샤브',hongkuijia:'홍쿠이자 마라롱샤 마라샤오롱샤 가재',
dongbei:'동북인가 동베이런지아 지삼선 찹쌀탕수육',jiangbian:'강변성외 장볜청와이 카오위 생선구이',jiajia:'가가탕포 지아지아탕바오 자자탕바오 소롱포',yangs:'소양생전 샤오양셩젠 샤오양생전 셩젠바오 군만두',sijiminfu:'사계민복 쓰지민푸 스지민푸 북경오리 베이징덕',redlips:'레드립 촨촨샹 꼬치훠궈 훠궈',
huxi:'라오롱탕 후시라오롱탕 총요빤미엔 파기름국수',coucou:'초우초우 코우코우 훠궈 버블티',zuoting:'좌정우원 쭤팅요위안 훠궈 샤브샤브',hongjie:'홍제 홍지에 훠궈 샤브샤브',feidachu:'비대주 페이다추 고추돼지고기 후난요리 호남요리',waipojia:'외할머니집 와이포지아 외파가 그랜마홈',
bingcheng:'빙성노우가 라오위지아 꿔바로우 찹쌀탕수육',zheyuan:'솥밥 저위안',panxiaoshao:'반소소 꼬치구이 양꼬치',jianbing:'지엔빙 전병 중국식크레페 아침',maotou:'모두노다 라오디에',taotaoju:'도도거 타오타오주 딤섬',yunhe:'운화면관 윈허미엔관 국수',
laozhengxing:'노정흥 라오쩡싱 미슐랭',laofandian:'상해노반점 라오판디엔 상하이라오판디엔',songyue:'송월루 쏭위에러우 채식 비건 만두',chenglong:'성룡행 청롱항 씨에왕푸 대게 털게',ruifu:'서복원 루이푸위엔',lanxin:'란신찬팅 난심식당',wanshou:'만수재 완쇼우자이 소롱포',weixiang:'미향재 웨이시앙자이 마장면',
luxihe:'노계하 루시허 버터모찌 버터떡',baoshifu:'포사부 빠오스푸 러우쏭 빵집',renhe:'런허관 인화관 인허관 미슐랭 게살밥 게살덮밥',banzhuo:'반작소고 하프어드링크 하프드링크 양꼬치 꼬치구이 꼬지',lubolang:'녹파랑 뤼보랑 루보랑',wangbaohe:'왕보화 왕바오허 대게 털게 따자시에',
longfeng:'용봉청 드래곤피닉스 페어몬트피스호텔 화평반점 피스호텔 재즈바',fu1039:'복1039 푸1039 푸일공삼구 미슐랭',parkhotel:'국제반점 파크호텔 나비파이 빨미까레 나비과자 후디에수',shendacheng:'심대성 선다청 청단 쑥떡',guangming:'광명촌 광밍춘 월병 고기월병',wuyouxian:'옥유선 우요우시엔 소롱포',
dintai:'딘타이펑 딩타이펑 정태풍 소롱포',rac:'라끄 알에이씨 브런치 카페 안푸루브런치',jingyunhua:'경운화 징윈화 북경오리 베이징덕',xiesanbao:'해삼보 시에산바오 씨에산바오 게살면 게살밥',lostheaven:'로스트헤븐 화마천당 운남요리 윈난음식',yuxin:'유신천채 위신촨차이 사천요리 쓰촨요리',
jiayan:'외탄가연 와이탄지아옌 야경맛집 동방명주뷰',chualam:'채란딤섬 차이란 추아람 홍콩딤섬',yangguofu:'양국복 양궈푸 양귀푸 마라탕',
qingzhi:'청치 칭쯔 칭즈 핸드크림 생일핸드크림 탄생화',qingzhi2:'청치 칭쯔 칭즈 핸드크림 생일핸드크림 탄생화',nvren:'상하이여인 상해여인 미인크림 여인크림 설화고',firstfood:'제일식품 디이스핀 제일백화 선물 기념품 과자',daibaitu:'다바이투 따바이투 대백토 토끼사탕 화이트래빗',blan:'블랜버니 블랑버니 블렌버니 토끼차',mms:'엠앤엠 엠앤엠즈 엠엔엠',
miniso:'미니소 미니소랜드 키링',popmart:'팝마트 라부부 라부부인형 피규어 랜덤박스',harmay:'하메이 화매 허메이 화장품편집샵 샘플화장품',disneystore:'디즈니스토어 디즈니샵 린아벨 링나벨 리나벨',fabric:'원단시장 치파오맞춤 맞춤옷 맞춤정장 경방시장',chiikawa:'치이카와 치이카와랜드 치이카와샵 치이카와스토어 하치와레 우사기 먼작귀 굿즈',chiibakery:'치이카와 치이카와베이커리 치이카와빵집 치이카와카페 먼작귀 하치와레 우사기 빵집',chiiramen:'치이카와 치이카와라멘 치이카와라면 먼작귀 라면',
hema:'허마 허마셴셩 허마센셩 허마시엔셩 대형마트 마트 슈퍼',
/* 사 올 것 */
'i-chiikawa':'먼작귀 하치와레 우사기 인형 키링 치이카와랜드','i-rabbit':'따바이투 화이트래빗 대백토 밀크캔디 과자 사탕','i-qingzhi':'칭쯔 핸드크림 탄생화 화장품','i-lady':'미인크림 상하이여인 상해여인 설화고 화장품','i-disney':'린아벨 링나벨 인형 키링','i-lays':'감자칩 과자 레이스 오이감자칩','i-tea':'우롱차 보이차 자스민차 재스민차 찻잎','i-teaset':'찻잔 다기 다구 차도구 개완','i-blan':'블랑버니 블렌버니 토끼차 티백','i-baijiu':'고량주 백주 마오타이 연태고량주 빠이주 술','i-silk':'실크 스카프 비단 머플러',
'i-oreo':'과자 쿠키 한정판','i-mms':'엠앤엠 엠앤엠즈 초콜릿','i-miniso':'키링 인형','i-magnet':'마그넷 자석 냉장고자석 키링 기념품','i-city':'스벅 텀블러 머그컵 시티컵 스벅컵','i-butterfly':'후디에수 나비파이 빨미까레 나비과자','i-harmay':'하메이 샘플 화장품','i-sauce':'훠궈소스 마라소스 하이디라오소스 훠궈재료','i-sun':'차차 해바라기씨 과자','i-qipao':'치파오 전통의상 맞춤옷'};
/* 같은 뜻으로 섞어 쓰는 말. 이 가운데 하나가 들어 있으면 나머지로도 찾아진다 */
const SAME=[['샤오룽바오','샤오롱바오','소롱포','소룡포','샤오롱포','탕바오'],['성젠','셩젠','생전만두','성젠바오','셩젠바오','군만두'],['베이징덕','북경오리','베이징카오야','카오야','페킹덕'],['훠궈','훠거','샤브샤브'],['꿔바러우','꿔바로우','궈바로우','찹쌀탕수육'],['동파육','홍샤오로우','홍소육','동포육'],
 ['가지·감자·피망볶음','지삼선','띠산시엔'],['민물가재','마라롱샤','가재'],['미쉐린','미슐랭'],['젤라토','아이스크림'],['국수','면요리','누들'],['창펀','청펀'],['딤섬','얌차'],['우캉루','무강로','우캉로'],['신톈디','신천지','신티엔디'],['톈쯔팡','티엔즈팡','텐즈팡','전자방'],['난징동루','난징루','남경동로','남경로'],['와이탄','외탄'],['예원','위위안'],['루자쭈이','푸동','푸둥','육가취'],['징안쓰','정안사','징안사'],['훙커우','홍커우','홍구'],['쉬자후이','서가회'],['상하이','상해'],['브런치','조식']];
/* 받침·겹자음·모음 표기 차이를 지워 비교한다: 치엔=첸, 티엔=톈, 롱=룽, 따=다 */
const fold=t=>{const n=[...t].map(c=>{const x=c.charCodeAt(0)-44032;return x<0||x>11171?c:[x/588|0,x%588/28|0,x%28]}),o=[];
  for(const c of n){const p=o[o.length-1];if(Array.isArray(c)){c[0]={1:0,4:3,8:7,10:9,13:12}[c[0]]??c[0];const v=c[1];c[1]={1:5,3:5,7:5,2:0,6:4,12:8,17:13}[v]??v;if(c[1]===8&&c[2]===21)c[1]=13;
      if(Array.isArray(p)&&p[1]===20&&!p[2]&&c[0]===11&&[0,4,5].includes(c[1])&&c[2]){p[1]=c[2]===4&&c[1]!==0?5:c[1];p[2]=c[2];continue}}
    o.push(c)}
  return o.map(c=>Array.isArray(c)?String.fromCharCode(44032+c[0]*588+c[1]*28+c[2]):c).join('')};
/* 종류 필터 */
const KIND={먹거리:{'만두·딤섬':'diandude lailai nanxiang dahuchun yangs jiajia taotaoju songyue wanshou lubolang wuyouxian dintai chualam','꼬치·구이':'henjiu panxiaoshao banzhuo jiangbian','훠궈·마라':'haidilao zhuguangyu coucou zuoting hongjie redlips hongkuijia yangguofu','게 요리':'xiejia zhuang yuxingji chenglong wangbaohe xiesanbao renhe lailai wuyouxian','상하이 요리':'laolao yeshanghai laojishi maotou laozhengxing laofandian ruifu lanxin renhe fu1039 jiayan guangming lubolang','국수':'xiejia zhuang yuxingji huxi yunhe weixiang chiiramen','오리구이':'yeshanghai sijiminfu jingyunhua','다른 지역 요리':'dongbei bingcheng feidachu waipojia zheyuan longfeng lostheaven yuxin','빵·간식·브런치':'lilian jianbing luxihe baoshifu parkhotel shendacheng guangming polux rac'},
 카페:{'커피':'arabica manner roastery','밀크티·차':'heytea chagee amma','디저트':'holiland kukuang yeren'},
 쇼핑:{'과자·먹을 것':'rabbit lays oreo mms butterfly sauce sun','차·술':'tea teaset blan baijiu','화장품':'qingzhi lady harmay','기념품·캐릭터':'chiikawa disney miniso magnet city teaset mms','옷·스카프':'silk qipao'}};
const CATWORD={먹거리:'맛집 음식점 식당 밥집',카페:'카페 커피숍 디저트',명소:'관광지 가볼만한곳 볼거리',거리:'가볼만한곳 산책 골목',쇼핑:'쇼핑 쇼핑리스트 선물 기념품',사진:'포토존 사진명소 인생샷 포토스팟'};
