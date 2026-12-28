import wordsJson from '../data/words.json'

export type Word = { word: string; roman: string; meaning: string; en: string; group: string }
export const WORDS = wordsJson as Word[]
export const W = (w: string) => WORDS.find(x => x.word === w) as Word

const base = import.meta.env.BASE_URL
export const photo = (n: string) => `${base}photos/${n === '커피' ? 'coffee' : n}.jpg`
export const img = (n: string) => `${base}img/${n}`
export const mapImg = (theme: string, zoom: string) => `${base}map/map-${theme}-${zoom}.png`

const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
const PLACES = [['마포구', 'Mapo-gu'], ['성동구', 'Seongdong-gu'], ['용산구', 'Yongsan-gu'], ['종로구', 'Jongno-gu'], ['서대문구', 'Seodaemun-gu']]

export type Sky = { photo: string; word: Word | null; date: string; dateEn: string; time: string; place: string; placeEn: string }

export function otherSky(p: string): Sky {
  if (p === '012c') return { photo: p, word: W('홀가분하다'), date: '12월 28일', dateEn: 'Dec 28', time: '07:58', place: '마포구', placeEn: 'Mapo-gu' }
  const h = hash(p), pl = PLACES[h % PLACES.length]
  const t = `${String(6 + (h % 12)).padStart(2, '0')}:${String((h >> 4) % 60).padStart(2, '0')}`
  return { photo: p, word: WORDS[h % WORDS.length], date: '12월 28일', dateEn: 'Dec 28', time: t, place: pl[0], placeEn: pl[1] }
}
export const NO_WORD = ['091', '058']
export function mySky(p: string): Sky & { stars: number; winds: number } {
  if (p === '022') return { winds: 3, photo: p, word: W('야속하다'), date: '12월 18일', dateEn: 'Dec 18', time: '18:02', place: '성동구', placeEn: 'Seongdong-gu', stars: 12 }
  const h = hash('my' + p), d = 1 + (h % 17)
  return { ...otherSky(p), winds: 0, word: NO_WORD.includes(p) ? null : WORDS[(h >> 3) % WORDS.length], date: `12월 ${d}일`, dateEn: `Dec ${d}`, place: '성동구', placeEn: 'Seongdong-gu', stars: h % 9 }
}

export const MY_GRID = '022 042 089 094 023 067 010 091 007 108 049 058 070 101 030 087 012c 043 070 023 108'.split(' ')
export const STACK_DEFAULT = '030 094 007 091 070 023 043 101'.split(' ')

export type Pin = [number, number, number, string[]]
export const PINS: Record<string, { zoom: 'default' | 'near' | 'wide'; me?: number; pins: Pin[] }> = {
  '04-map': { zoom: 'default', me: 456, pins: [[306, 190, 40, ['049']], [108, 226, 44, ['012c', '101']], [270, 352, 52, ['058', '108', '087']], [64, 392, 54, ['089']], [318, 618, 64, ['067', '010']], [128, 694, 70, ['030', '094', '007']]] },
  '05-map-near': { zoom: 'near', me: 522, pins: [[300, 214, 82, ['058']], [94, 258, 84, ['012c']], [318, 424, 90, ['087']], [82, 470, 92, ['101']], [290, 652, 102, ['030']], [92, 672, 104, ['094']]] },
  '06-map-empty-nearby': { zoom: 'wide', me: 396, pins: [[318, 232, 42, ['049']], [70, 286, 46, ['089']]] },
  '07-map-no-location': { zoom: 'wide', pins: [[250, 204, 32, ['049']], [118, 222, 34, ['091', '010']], [332, 262, 37, ['089']], [190, 296, 40, ['012c', '101', '087']], [66, 330, 41, ['023']], [290, 380, 45, ['058', '108']], [140, 436, 48, ['042', '070', '010']], [330, 520, 52, ['067']], [72, 566, 54, ['007', '094']], [226, 640, 58, ['030', '094', '007']]] },
}

export const LONG = '퇴근길에 한 정거장 먼저 내려서 걸었다. 하늘이 온통 분홍색이었다.\n낮에 들은 말 때문에 종일 화가 났는데, 걷다 보니 화가 난 게 아니라 알아주길 바랐던 것 같다.\n처음 이 동네로 이사 왔을 때도 이 길을 자주 걸었다. 그때는 모르는 가게뿐이었는데 이제는 어디 불이 먼저 꺼지는지도 안다.\n집에 거의 다 왔는데 들어가기 아쉬워서 한 바퀴 더 돌았다. 분홍색은 금방 없어지고 달만 남았다. 내일은 먼저 말을 꺼내 볼까 한다.'
export const DIARY = LONG.split('\n').slice(0, 2).join('\n')
export const WIND_DRAFT = '출근길에 저도 이 구름 봤어요.\n찍어줘서 고마워요.'
export const BLOCKED_OK = '구름 예쁘네요. '
export const BLOCKED_BAD = '연락처 좀 주세요 010 0000 0000'

export const PICKS = ['서운하다', '속상하다', '누그러지다', '섭섭하다', '야속하다', '고깝다', '아쉽다', '시원섭섭하다', '토라지다']

export const WINDS = ['저도 그날 이 하늘 보고 한참 서 있었어요. 집에 가는 길이 조금 덜 추웠어요.', '달이 같이 찍혔네요!', '구름이 붓으로 그린 것 같아요.']
export const WIND_TO_REPORT = '어디 사는지 알 것 같은데 혹시 거기 맞나요?'

export const REPORT_SKY = ['하늘이 아니에요.', '사람이나 집이 보여요.', '불쾌해요.', '광고예요.', '다른 이유예요.']
export const DOWN_WHY = '사람이나 집이 보여요.'
export const REPORT_WIND = ['괴롭히거나 위협해요.', '성적인 말이에요.', '개인정보를 물어요.', '광고예요.', '다른 이유예요.']

export const SETTINGS = {
  ko: ['화면', '다크', '라이트', '언어', '내 하늘에 시', '알림', '불어오는 바람', '막은 바람', '공지사항', '문의하기', '이용약관', '개인정보 처리방침', '로그아웃', '계정 삭제'],
  en: ['Appearance', 'Dark', 'Light', 'Language', 'Poetry on my skies', 'Notifications', 'Incoming winds', 'Blocked winds', 'Announcements', 'Contact us', 'Terms of service', 'Privacy policy', 'Log out', 'Delete account'],
}
export const BLOCKED = [['022', '12월 21일'], ['067', '12월 9일']]
export const NOTICES = [
  ['1.1 업데이트', '1월 12일', '글씨 크기를 세 단계로 고를 수 있어요.\n내 하늘을 카드 한 장으로 저장할 수 있어요.'],
  ['서버 점검 안내', '1월 5일', '1월 7일 새벽 2시부터 4시까지 점검해요.\n그동안은 하늘을 올리거나 볼 수 없어요.'],
  ['이용약관 변경 안내', '12월 30일', '이용약관이 1월 6일부터 바뀌어요.\n바뀐 내용은 설정의 이용약관에서 볼 수 있어요.'],
]
export const TERMS = [
  ['제1조 목적', '이 약관은 하늘과 바람과 별과 시(이하 ‘서비스’)를 이용하는 조건과 절차, 회원과 회사의 권리와 의무를 정합니다.'],
  ['제2조 약관의 변경', '약관을 바꿀 때는 적용일과 이유를 적어 7일 전부터 공지사항으로 알립니다.'],
]
export const DOC_TITLE: Record<string, string> = { terms: '이용약관', privacy: '개인정보 처리방침', location: '위치기반서비스 이용약관', ai: '사진과 글을 AI에 전달' }

export const APP_NAME: Record<string, string> = { ko: '하늘과 바람과 별과 시', en: 'Sky, Wind, Stars and Poetry' }
