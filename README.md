# 상하이 저장

갈 곳을 저장해 두고 고덕지도 검색·길찾기를 바로 열고, 저장한 곳으로 날짜별 일정을 짜는 모바일 웹앱.

- 실행: `python3 -m http.server 4320` 후 http://localhost:4320
- `search.js` 한국인이 쓰는 이름·표기(ALIAS), 같은 뜻 말(SAME), 종류 필터(KIND). 검색량 자료가 아니라 손으로 모은 것. 장소를 더하면 여기도 더한다
- `info.js` 대표 메뉴 · `items.js` 많이 사 오는 것 20개 · `photos.js`+`photos/` 썸네일과 출처 · `map.js`+`map-data.js` 앱 안 지도
- `places.js` 추천 장소 · `planner.js` 일정 짜기 · `app.js` 화면·저장·고덕 링크
- 저장 위치: 직접 열면 그 브라우저(localStorage), 클로드 페이지에서 열면 그 페이지의 db
- 색·글자 크기는 토스 TDS 공개 값. 모션은 넣지 않았다.

## 추천 순서의 근거
2026-12-28에 모은 2023년 이후 한국어 상하이 글 165개(글쓴이 116명, 주소는 `sources.txt`)에서 장소·물건을 소개한 글쓴이 수. 같은 글쓴이·같은 회사 글은 몇 개든 1명으로 센다. 지도 앱의 저장 수나 판매량이 아니다.
협찬·광고 35개는 뺐다: 예약 수수료를 받는다고 밝힌 글, 여행사·예약 회사가 직접 쓴 글, 여행지원금 이벤트 응모 글. 밝히지 않은 협찬은 가려낼 수 없다.
특정 가게 페이지에서만 걸린 글, 2023년 전 글, 다른 언어에서 번역된 글은 뺐다. 트립닷컴 여행기는 그 글 페이지에 보인 만큼만 읽었다. 네이버 블로그·더쿠·디시 등 자동 수집을 막은 곳은 들어 있지 않다.
좌표는 OpenStreetMap 자료(ODbL). `approx`가 붙은 곳은 위치가 어림값이라 길찾기를 이름으로 보낸다.

## 치이카와 세 곳 (2026-12-28 확인)
- 난징동루 139호 매장: https://www.sina.cn/news/detail/5212725301216312.html
- 베이커리(신톈디 마당루 159호, 12월 24일 개업, 예약 阿里鱼IP俱乐部): https://m.weibo.cn/detail/RwednyDIH , https://www.163.com/dy/article/LE74QFFQ05228QIT.html
- 라멘(훙이광장 5층): https://www.sina.cn/weibo/detail/5347505128868188.html

## 추가 맛집·포토위드·배달
대표 메뉴는 여행 글과 각 음식점의 일반적인 메뉴 이름으로 적었고, 가게 메뉴판과 대조하지는 않았다.

- https://www.tripstore.kr/blog/%EC%83%81%ED%95%98%EC%9D%B4-%EC%97%90%EC%96%B4%ED%85%94-%EC%9A%B0%EC%BA%89%EB%A3%A8-%EB%A7%9B%EC%A7%91-%EC%9D%B8%EC%8A%A4%ED%83%80-%EA%B0%90%EC%84%B1-%EC%BD%94%EC%8A%A4
- https://localshanghai.com/where-to-eat-xiaolongbao-shanghai/
- https://sh.city8.com/life/8d9y1p794na0bd6209
- https://baike.baidu.com/en/item/Photowith%20Photo%20Studio/5855860
- https://kr.trip.com/moments/detail/shanghai-2-147911913/
- https://mimmi.co.kr/%EC%95%8C%EB%A6%AC%ED%8E%98%EC%9D%B4-%EC%A4%91%EA%B5%AD-%ED%98%84%EC%A7%80-%EC%82%AC%EC%9A%A9%EB%B2%95/
- https://chinaneighbor.com/guide/essentials/meituan-food-delivery-for-foreigners-2026/
- https://www.traveltochina.net/guides/how-to-use-meituan-foreigner
- https://livelearnchina.com/how-to-order-food-delivery-in-china-for-foreigners-2026-practical-guide/
- https://chinatour.bswen.com/blog/2026-04-24-meituan-food-delivery/

## 사진·지도
사진은 위키미디어 공용(작성자·라이선스는 앱의 '사진 출처'와 `photos.js`), 지도와 좌표는 © OpenStreetMap contributors (ODbL).

## 공개 주소에 올리기
`zsh tools/publish-github.sh` 를 실행하면 개인 GitHub 로그인 후 GitHub Pages 주소가 나온다. 각자 저장한 것은 그 사람 브라우저에만 남는다.

## 맛집 2차 검증 (2026-12-28)
새 글을 더 받아 목록과 대조하고 15곳을 더했다(맛집 64, 카페 9, 전체 126). 
- 글: https://yomolabs.kr/shanghai-restaurants-for-family-travel , https://kr.trip.com/blog/shanghai-food-guide/ , https://brunch.co.kr/@qrssa/5190 , https://kr.trip.com/moments/theme/poi-people-s-square-91002-restaurant-993134/ , https://kr.trip.com/moments/theme/poi-the-bund-75611-restaurant-993134/ , https://kr.trip.com/moments/detail/shanghai-2-137967958/ , https://triple.guide/articles/b5a80730-a7bf-435f-abe5-a7fe74e23fed , https://bbs.ruliweb.com/hobby/board/300117/read/30612163
- 가게 확인: 인허관 https://guide.michelin.com/sg/zh_CN/shanghai-municipality/shanghai/restaurant/ren-he-guan-zhaojiabang-road , 푸1039 https://guide.michelin.com/sg/zh_CN/shanghai-municipality/shanghai/restaurant/fu-1039 , 하프어드링크 https://kr.trip.com/moments/detail/shanghai-2-129602839/ , 경운화 https://www.trvlogue.com/ko/shanghai-jingyunhua-peking-duck , 라오라오 주장루점 https://tw.trip.com/restaurant/china/shanghai/detail/shanghai-grandmother-restaurant-13622469/
- 매장 사진: 위키미디어 공용의 무료 라이선스 사진만 넣는다(r-로 시작하는 파일). 나머지는 "매장 사진 찾아보기"가 빙 이미지 검색을 연다.

## 소개 영상
`video/` (공개 저장소에는 올리지 않음). 다시 찍기: `PW=<playwright-core 폴더> CHROME=<크롬 실행 파일> node tools/record-intro.mjs [장면 번호]`

합치기: `zsh tools/join-intro.sh [폰영상 [시작초 [길이초]]]`. 마지막 장면(08)은 양꼬치 검색 → 헌지우이첸 → "고덕에서 보기"를 누르는 데서 끝난다. 고덕 웹은 자동 조작 브라우저의 검색을 막아(419) 고덕 화면은 폰에서 녹화해 붙인다.
