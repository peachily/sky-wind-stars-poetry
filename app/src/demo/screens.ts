export type Info = { id: string; title: string; what: string; tap?: string; fake?: string; set?: Record<string, any> }
export type Group = { name: string; items: Info[] }

const LIST_ONLY = '앱 안에서는 저절로 나오지 않음. 이 목록에서만 열림'

export const GROUPS: Group[] = [
  { name: '처음', items: [
    { id: '01-first', title: '첫 화면', what: '최근 올라온 하늘 한 장이 흐린 배경\n찍은 시간과 장소만 표시\n환영 문구 없음', tap: '구글·애플 버튼 → 가입 동의', fake: '로그인은 가짜\n배경 하늘과 애플 로고는 임시 파일' },
    { id: '02-agree', title: '처음 가입할 때', what: '처음 가입하는 사람에게만 표시\n위 두 가지: 필수\n아래 두 가지: 사진을 올릴 때만 필요', tap: '줄을 눌러 하나씩 동의\n‘모두 동의’로 한 번에\n화살표 → 약관 열기' },
    { id: '03-agree-all', title: '모두 동의하면', what: '필수 두 가지에 동의하면 ‘시작하기’ 켜짐', tap: '‘시작하기’ → 지도', set: { agreed: [true, true, true, true] } },
  ] },
  { name: '지도', items: [
    { id: '04-map', title: '지도', what: '가운데 지도, 왼쪽 아래 카메라, 오른쪽 아래 내 하늘\n최근 하루 안의 하늘만 정사각으로 표시\n시는 표시하지 않음', tap: '하늘 → 자세히 보기\n겹친 하늘 → 모음\n두 번 누르기·마우스 휠 → 확대', fake: '지도는 그림. 밀어서 옮기기 불가\n확대는 그림을 바꿔 흉내\n나중에 Mapbox로 교체' },
    { id: '05-map-near', title: '지도를 확대하면', what: '확대하면 겹친 하늘이 하나씩 분리\n확대해도 시는 표시하지 않음', tap: '다시 두 번 누르기·휠 반대로 → 축소', fake: '지도는 그림' },
    { id: '06-map-empty-nearby', title: '근처에 하늘이 없을 때', what: '가까운 하늘이 보일 때까지 지도를 넓혀서 열기\n빈 지도에 안내 문구 없음', fake: LIST_ONLY },
    { id: '07-map-no-location', title: '위치를 껐을 때', what: '위치를 꺼도 같은 지도\n내 위치 점만 없음\n최근 하늘이 많은 곳을 넓게 열기', fake: LIST_ONLY },
    { id: '08-map-stacked', title: '겹친 하늘을 누르면', what: '겹친 하늘을 세 칸 모음으로 펼침', tap: '칸 → 그 하늘 열기' },
  ] },
  { name: '남의 하늘', items: [
    { id: '09-sky', title: '하늘', what: '위: 시 / 오른쪽: 바람, 별 / 아래: 뜻, 날짜·시간·장소(구까지만)\n하늘 아래는 같은 하늘이 흐리게 번진 바탕\n올린 사람과 별 개수는 비공개', tap: '비행기 → 바람 쓰기\n별 → 채워짐\n점 세 개 → 메뉴' },
    { id: '10-sky-starred', title: '별을 누르면', what: '별이 복숭아색으로 채워짐\n테두리는 유지', tap: '다시 누르면 꺼짐' },
    { id: '11-sky-menu', title: '점 세 개를 누르면', what: '점 세 개는 오른쪽 위, 메뉴는 그 아래\n남의 하늘 메뉴는 ‘신고하기’ 하나\n차단은 바람에만 있음', tap: '‘신고하기’ → 하늘 신고' },
    { id: '12-sky-overseas', title: '언어를 영어로 하면', what: '설정에서 English를 고른 상태\n뜻 앞에 영어 발음 표기\n뜻, 날짜, 장소는 영어\n시는 한글 유지', fake: '영어 문구는 설정과 하늘 정보에만 있음\n다른 화면은 한국어', set: { skyPhoto: '022', lang: 'en' } },
    { id: '13-sky-report', title: '하늘 신고', what: '이유 하나를 고르면 바로 접수', tap: '이유 하나 누르기' },
    { id: '14-sky-reported', title: '신고한 뒤', what: '신고한 하늘은 신고한 사람에게 더는 안 보임', tap: '닫기 → 지도', set: { reported: 'sky' } },
  ] },
  { name: '바람 보내기', items: [
    { id: '15-wind-write', title: '바람 쓰기', what: '바람: 한 통 1,100원 쪽지\n답장 없음. 받은 사람만 열람\n300자까지', tap: '글을 쓰고 ‘바람 보내기’ → 결제창\n숫자를 길게 쓰면 보낼 수 없는 말로 걸림', fake: '자판은 그림. 컴퓨터 자판으로 입력', set: { wind: '출근길에 저도 이 구름 봤어요.\n찍어줘서 고마워요.' } },
    { id: '16-wind-pay', title: '결제창', what: '결제창은 앱 마켓이 그리는 것\n자리만 표시', tap: '‘구입’ → 보낸 뒤 화면\n어두운 곳 → 안내 없이 쓰던 글로 복귀', fake: '결제는 가짜\n결제창 모양은 흉내', set: { wind: '출근길에 저도 이 구름 봤어요.\n찍어줘서 고마워요.' } },
    { id: '17-wind-pay-failed', title: '결제하지 못했을 때', what: '결제 실패 시 쓰던 글 위에 짧은 안내만 표시', fake: LIST_ONLY, set: { wind: '출근길에 저도 이 구름 봤어요.\n찍어줘서 고마워요.' } },
    { id: '18-wind-blocked-text', title: '보낼 수 없는 말이 있을 때', what: '나쁜 말과 연락처는 결제 전에 거름\n걸린 부분에 밑줄', tap: '글 → 다시 고치기', fake: '거르는 규칙은 흉내\n숫자가 일곱 개 넘게 이어지면 걸림' },
    { id: '19-wind-sent', title: '바람을 보낸 뒤', what: '보낸 뒤 비행기가 채워짐\n안내 문구 없음' },
  ] },
  { name: '찍기', items: [
    { id: '20-camera', title: '카메라', what: '앱 안에서 찍은 하늘만 올리기 가능\n앨범 선택과 보정 없음', tap: '가운데 셔터 → 찍기\n오른쪽 화살표 → 지도', fake: '실제 카메라 대신 샘플 하늘\n아래쪽은 같은 하늘이 흐리게 번진 바탕' },
    { id: '21-camera-checking', title: '찍은 직후', what: '찍은 직후 하늘인지 판별\n판별 중 셔터 테두리에 복숭아색 선이 회전', fake: '판별은 흉내\n앱 안에서 찍으면 잠시 뒤 일기 쓰기로 이동' },
    { id: '22-camera-not-sky', title: '하늘이 아니면', what: '하늘이 아니면 올리기 불가', tap: '가운데 → 다시 찍기', fake: LIST_ONLY },
    { id: '23-camera-no-location', title: '위치를 끄고 찍으면', what: '위치가 꺼져도 찍기와 하늘 판별까지 가능\n그 뒤 찍은 하늘 아래에서 위치 허용 요청', tap: '왼쪽 아래 닫기 → 지도', fake: '‘설정 열기’는 휴대폰 설정으로 가는 버튼. 여기서는 동작 없음\n' + LIST_ONLY },
    { id: '24-camera-off', title: '카메라를 껐을 때', what: '카메라를 끄면 올리기 불가, 보기만 가능\n화면을 나누지 않음\n안내는 정가운데, 바로 아래 ‘설정 열기’', fake: '‘설정 열기’는 여기서는 동작 없음\n' + LIST_ONLY },
  ] },
  { name: '쓰고 고르기', items: [
    { id: '25-write-empty', title: '일기 쓰기', what: '일기 쓰듯 편하게 쓰기\n1000자까지\n글은 저장하지 않고 시만 남김', tap: '글을 쓰고 오른쪽 화살표 → 시 고르기\n글을 비운 채 누르면 → 시 없이 올리기', fake: '자판은 그림. 컴퓨터 자판으로 입력' },
    { id: '26-write-typing', title: '쓰는 중', what: '한 글자라도 쓰면 아래 안내가 글자 수로 변경', set: { diary: 'DIARY' } },
    { id: '27-write-near-limit', title: '글이 길어지면', what: '글이 길어지면 위가 흐려지며 올라감\n1000자까지', set: { diary: 'LONG' } },
    { id: '28-write-load-failed', title: '시를 불러오지 못했을 때', what: '인터넷이 끊기면 안내 표시\n오른쪽 버튼이 다시 시도로 변경', tap: '다시 시도 → 시 고르기', fake: LIST_ONLY, set: { diary: 'DIARY' } },
    { id: '29-words', title: '시 고르기', what: 'AI가 글에 가까운 순서로 시를 제시\n크기는 모두 같음. 한 묶음으로 나열\n하나를 골라야 다음으로 이동', tap: '시 누르기', fake: '시는 늘 같은 것이 나옴\n실제로는 쓴 글에 따라 달라짐' },
    { id: '30-words-picked', title: '시를 누르면', what: '고른 시에만 밑줄\n위 한 줄에 뜻 표시\n나머지는 흐려짐', tap: '다른 시 → 바꾸기\n오른쪽 화살표 → 올리기', set: { picked: '서운하다' } },
    { id: '31-upload', title: '올리기', what: '올라갈 하늘을 남이 볼 모습 그대로 미리 보기\n시와 뜻, 날짜와 장소 표시\n시 없이 올릴 때는 시와 뜻 자리가 빔', tap: '오른쪽 아래 버튼 → 올리기\n왼쪽 화살표 → 시 다시 고르기', fake: '날짜와 장소는 늘 같은 것이 나옴', set: { picked: '야속하다' } },
    { id: '32-uploading', title: '올리는 중', what: '올리는 동안 뒤로 가기 불가\n다 올라갈 때까지 글은 휴대폰에만 보관', fake: '앱 안에서 올리면 잠시 뒤 ‘올린 뒤’ 화면으로 이동', set: { picked: '야속하다' } },
    { id: '33-upload-failed', title: '올리지 못했을 때', what: '올리려던 하늘이 그대로 남음\n다시 시도 가능', tap: '오른쪽 버튼 → 다시 올리기', fake: LIST_ONLY, set: { picked: '야속하다' } },
    { id: '34-uploaded', title: '올린 뒤', what: '다 올라가면 지도로 이동\n올린 하늘이 내 자리에 천천히 떠올라 놓임\n그동안 내 위치 점은 숨김\n하늘 바로 위에 ‘하늘과 시를 올렸어요.’가 3초쯤 보였다 사라짐\n그동안만 하늘 둘레가 복숭아빛으로 은은하게 빛남\n시 없이 올렸으면 ‘하늘을 올렸어요.’', tap: '왼쪽 목록에서 다시 누르면 움직임 다시 보기', fake: '지도는 그림', set: { landing: '022', withWord: true } },
  ] },
  { name: '내 하늘', items: [
    { id: '35-mysky-grid', title: '내 하늘 모음', what: '내가 올린 하늘을 세 칸씩 모아 보기\n하늘 가운데에 시를 작게 표시. 뜻은 눌러야 보임\n시 없이 올린 하늘에는 글씨 없음\n안 읽은 바람이 있는 하늘은 왼쪽 위에 작은 점', tap: '칸 → 그 하늘 열기\n오른쪽 아래 → 설정' },
    { id: '36-mysky-empty', title: '아직 올린 하늘이 없을 때', what: '첫 칸에 카메라 아이콘만 표시\n안내 문구 없음', tap: '카메라 칸 → 찍기', fake: LIST_ONLY },
    { id: '37-mysky', title: '내 하늘', what: '별 개수는 나만 열람. 누가 눌렀는지는 비공개\n바람이 하나라도 왔으면 비행기가 채워짐\n안 읽은 바람이 있으면 비행기 왼쪽 위에 점', tap: '비행기 → 받은 바람', set: { myPhoto: '022', read: false } },
    { id: '38-mysky-delete', title: '내 하늘 메뉴', what: '메뉴: 저장하기, 지우기\n지우면 바람과 별도 함께 삭제', tap: '‘저장하기’ → 저장 카드\n‘지우기’ → 모음', fake: '실제로 지워지지 않음', set: { myPhoto: '022', read: true } },
    { id: '39-mysky-taken-down', title: '내 하늘이 내려갔을 때', what: '신고로 지도에서 내려간 상태\n올린 사람에게만 점 세 개 왼쪽에 안내 표시', tap: '안내 글 → 신고된 이유와 ‘다시 확인 요청’\n요청하면 안내가 ‘신고 내용을 다시 확인하고 있어요.’로 변경', fake: '신고된 이유는 늘 같은 것이 나옴\n' + LIST_ONLY, set: { myPhoto: '022', read: true } },
    { id: '40-save-card', title: '저장 카드', what: '내 하늘을 한 장으로 저장하는 카드\n흐리게 번진 하늘이 바탕\n로고는 항상 포함\n시안 뒤에 새로 넣은 화면', tap: '‘가리기’의 바람, 별, 시, 날짜, 장소 → 카드에서 빼기\n밑줄이 그어진 것이 가린 것\n시를 가리면 날짜와 장소가 위로 이동\n바람과 별은 아이콘까지 함께 숨김', fake: '‘저장하기’는 아직 동작 없음\n앱 안에서는 내 하늘 메뉴의 ‘저장하기’로 진입', set: { myPhoto: '022', read: true } },
  ] },
  { name: '받은 바람', items: [
    { id: '41-wind-read', title: '바람 열기', what: '받은 바람을 한 통씩 크게 보기\n글은 양쪽 정렬\n아래 짧은 선이 지금 몇 번째인지 표시', tap: '오른쪽 누르기·옆으로 밀기 → 다음 바람', set: { windIdx: 0 } },
    { id: '42-wind-read-next', title: '옆으로 넘기면', what: '다음 바람', tap: '왼쪽 → 앞 바람', fake: '세 번째 바람은 넘김 표시를 채우려는 임시 글', set: { windIdx: 1 } },
    { id: '43-wind-menu', title: '바람 메뉴', what: '메뉴: 지우기, 이 사람 바람 막기, 신고하기\n차단은 바람에만 있음\n막아도 누가 보냈는지는 알 수 없음', tap: '‘신고하기’ → 바람 신고', fake: '‘이 사람 바람 막기’와 ‘지우기’ 뒤의 화면은 미정. 내 하늘로 복귀', set: { windIdx: 0 } },
    { id: '44-wind-report', title: '바람 신고', what: '이유 하나를 고르면 바로 접수', tap: '이유 하나 누르기' },
    { id: '45-notification', title: '알림', what: '바람이 오면 ‘바람이 불어왔어요.’ 알림\n알림 모양은 휴대폰이 그림', tap: '알림 → 내 하늘', fake: '잠금 화면과 알림은 흉내\n' + LIST_ONLY },
  ] },
  { name: '설정', items: [
    { id: '46-settings', title: '설정', what: '네 묶음: 보기 / 바람과 알림 / 안내 / 계정\n묶음 사이는 선으로 구분. 제목 없음\n글씨 크기 세 단계. ‘크게’가 시안의 크기\n‘내 하늘에 시’를 끄면 모음에서 하늘만 표시', tap: '‘라이트’ → 앱 전체가 밝게 변경\n각 줄 눌러 보기', fake: '‘문의하기’는 어디로 열릴지 미정. 동작 없음', set: { lang: 'ko' } },
    { id: '47-settings-english', title: 'English를 고르면', what: '설정 화면이 영어로 변경', fake: '영어 문구는 설정과 하늘 정보에만 있음\n다른 화면은 한국어', set: { lang: 'en' } },
    { id: '48-blocked-winds', title: '막은 바람', what: '내 하늘과 날짜만 표시\n막은 사람과 글은 표시하지 않음\n막은 것을 푸는 기능 없음', tap: '‘지우기’ → 목록에서 삭제. 막은 것은 유지' },
    { id: '49-notices', title: '공지사항', what: '제목과 날짜를 줄로 나열', tap: '줄 → 그 공지 열기' },
    { id: '50-terms', title: '이용약관', what: '조 제목만 굵은 글씨\n긴 글은 아래 버튼 뒤로 흐려지며 지나감', fake: '약관 내용은 임시 글\n개인정보 처리방침 등 다른 문서는 제목만 있음', set: { doc: 'terms' } },
    { id: '51-delete-account', title: '계정 삭제', what: '하늘, 받은 바람, 별이 모두 삭제되고 되돌릴 수 없음을 안내\n묻는 말에 물음표, 설명에 마침표', tap: '‘계정 삭제’ → 첫 화면', fake: '실제로 지워지지 않음' },
  ] },
  { name: '나중에 채운 화면', items: [
    { id: '52-map-load-failed', title: '지도를 못 불러올 때', what: '안내 한 줄과 다시 시도 버튼만 표시\n카메라와 내 하늘은 그대로 사용 가능', tap: '가운데 버튼 → 지도', fake: LIST_ONLY },
    { id: '53-upload-consent', title: '찍기 전에 동의를 다시 물을 때', what: '가입 때 아래 두 가지 동의를 건너뛴 사람이 카메라를 누르면 표시\n둘 다 동의해야 찍기 가능', tap: '두 줄 동의 → ‘하늘 찍기’ 켜짐\n앱 안에서는 필수 두 가지만 동의하고 지도에서 카메라를 누르면 진입' },
    { id: '54-logout', title: '로그아웃', what: '한 번 더 확인', tap: '‘로그아웃’ → 첫 화면\n설정의 ‘로그아웃’에서 진입', fake: '실제로 로그아웃되지 않음' },
    { id: '55-blocked-empty', title: '막은 바람이 없을 때', what: '안내 한 줄만 표시', fake: '막은 바람(48번)에서 두 줄을 모두 지워도 같은 모습' },
    { id: '56-notices-empty', title: '공지사항이 없을 때', what: '안내 한 줄만 표시', fake: LIST_ONLY },
    { id: '57-notice', title: '공지 한 건', what: '제목, 날짜, 내용 순서\n약관과 같은 모양', tap: '공지사항(49번)에서 줄을 누르면 진입', fake: '공지 내용은 임시 글' },
  ] },
]

export const ALL: Info[] = GROUPS.flatMap(g => g.items)
export const INFO = (id: string) => ALL.find(x => x.id === id) || ALL[0]
