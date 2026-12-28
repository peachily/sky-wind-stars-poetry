import { useEffect, useRef, useState, type ReactNode } from 'react'
import MapView from './MapView'
import { Bar, BigSky, BlurBack, Choice, TopRight, Fade, Icon, IconBtn, Keyboard, Menu, Msg, Plane, Row, SkyInfo, SmallSky, Star, Switch, TextBtn, useApp } from './ui'
import * as M from './mock'

export const FAMILY: Record<string, string> = {
  '02-agree': 'agree', '03-agree-all': 'agree',
  '09-sky': 'sky', '10-sky-starred': 'sky', '11-sky-menu': 'sky', '19-wind-sent': 'sky',
  '15-wind-write': 'windw', '17-wind-pay-failed': 'windw',
  '25-write-empty': 'write', '26-write-typing': 'write', '27-write-near-limit': 'write', '28-write-load-failed': 'write',
  '29-words': 'words', '30-words-picked': 'words', '31-upload': 'upload', '32-uploading': 'upload', '33-upload-failed': 'upload',
  '37-mysky': 'mysky', '38-mysky-delete': 'mysky', '39-mysky-taken-down': 'mysky',
  '41-wind-read': 'wind', '42-wind-read-next': 'wind', '43-wind-menu': 'wind',
  '46-settings': 'settings', '47-settings-english': 'settings',
}
export const WHITE_BAR = ['01-first', '09-sky', '10-sky-starred', '11-sky-menu', '12-sky-overseas', '19-wind-sent', '20-camera', '21-camera-checking', '22-camera-not-sky', '23-camera-no-location', '31-upload', '32-uploading', '33-upload-failed', '37-mysky', '38-mysky-delete', '39-mysky-taken-down', '43-wind-menu', '45-notification']

const skyId = (s: any) => (s.sent ? '19-wind-sent' : s.starred ? '10-sky-starred' : '09-sky')
const writeId = (t: string) => (!t ? '25-write-empty' : t.length >= 200 ? '27-write-near-limit' : '26-write-typing')
const BAD = /(연락처[\s\S]*|\d[\d\s-]{6,}\d)/

function First() {
  const { theme, go } = useApp()
  return (
    <>
      <img className="full" src={M.img(`first-${theme}.jpg`)} alt="" />
      <p className="t15 first-when"><span>06:47</span><span>성동구</span></p>
      <img className="logo" src={M.img(`logo-${theme}.svg`)} alt="하늘과 바람과 별과 시" />
      <div className="login">
        <button aria-label="구글로 시작하기" onClick={() => go('02-agree')}><img src={M.img('google.svg')} alt="" /></button>
        <button aria-label="애플로 시작하기" onClick={() => go('02-agree')}><img src={M.img('apple-temp.svg')} alt="" /></button>
      </div>
    </>
  )
}
function Agree() {
  const { id, st, go } = useApp()
  const a: boolean[] = st.agreed, all = a.every(Boolean)
  const put = (n: boolean[]) => go(n.every(Boolean) ? '03-agree-all' : '02-agree', { agreed: n })
  const Check = ({ i }: { i: number }) => <Icon name={(i < 0 ? all : a[i]) ? 'check-on' : 'check-off'} className="check" />
  const line = (y: number, i: number, t: string, doc?: string) => (
    <Row y={y} left={<Check i={i} />} onClick={() => put(a.map((v, k) => (k === i ? !v : v)))}
      right={doc && <span role="button" aria-label={t + ' 보기'} className="chev" onClick={e => { e.stopPropagation(); go('50-terms', { doc, docBack: id }) }}><Icon name="chevron-small" /></span>}>{t}</Row>
  )
  return (
    <>
      <Row y={96} left={<Check i={-1} />} onClick={() => put(a.map(() => !all))}>모두 동의</Row>
      <hr className="line" style={{ top: 152 }} />
      {line(161, 0, '만 14세 이상이에요.')}
      {line(209, 1, '이용약관', 'terms')}
      <p className="t15 sub abs" style={{ top: 281 }}>사진을 올릴 때만 필요해요.</p>
      {line(305, 2, '위치기반서비스 이용약관', 'location')}
      {line(353, 3, '사진과 글을 AI에 전달', 'ai')}
      <button className="t15 sub policy" onClick={() => go('50-terms', { doc: 'privacy', docBack: id })}>개인정보 처리방침</button>
      <Bar><TextBtn off={!(a[0] && a[1])} onClick={() => go('04-map')}>시작하기</TextBtn></Bar>
    </>
  )
}

function MapScreen() {
  const { id, st, theme, go } = useApp()
  const done = id === '34-uploaded', mid = done ? '04-map' : id
  const d = M.PINS[mid]
  const onPin = (ns: string[]) => {
    if (ns.length === 1) return go('09-sky', { skyPhoto: ns[0], from: mid, starred: false, sent: false })
    go('08-map-stacked', { stack: ns.join() === '030,094,007' ? M.STACK_DEFAULT : ns, mapId: mid })
  }
  const onZoom = mid === '04-map' ? (dir: string) => dir === 'in' && go('05-map-near') : id === '05-map-near' ? (dir: string) => dir === 'out' && go('04-map') : undefined
  return (
    <>
      <MapView theme={theme} zoom={d.zoom} pins={d.pins} me={d.me} landing={done ? st.landing : undefined} note={done ? (st.withWord ? '하늘과 시를 올렸어요.' : '하늘을 올렸어요.') : undefined} onPin={onPin} onZoom={onZoom} />
      <Bar left={<IconBtn icon="camera" side="L" label="하늘 찍기" onClick={() => go(st.agreed[2] && st.agreed[3] ? '20-camera' : '53-upload-consent')} />} right={<IconBtn icon="my-sky" side="R" label="내 하늘" onClick={() => go('35-mysky-grid')} />} />
    </>
  )
}
function Grid({ photos, dot, onPick, word, children }: { photos: string[]; dot?: boolean; onPick: (p: string) => void; word?: (p: string) => string | undefined; children?: ReactNode }) {
  return (
    <div className="grid">
      {children}
      {photos.map((p, i) => (
        <button key={i} onClick={() => onPick(p)} aria-label="하늘">
          <img src={M.photo(p)} alt="" draggable={false} />{word && <span className="cell-word">{word(p)}</span>}{dot && i === 0 && <i className="dot ring" />}
        </button>
      ))}
    </div>
  )
}
function Stacked() {
  const { st, go } = useApp()
  return (
    <>
      <Grid photos={st.stack} onPick={p => go('09-sky', { skyPhoto: p, from: '08-map-stacked', starred: false, sent: false })} />
      <Bar left={<IconBtn icon="close" side="L" label="닫기" onClick={() => go(st.mapId)} />} />
    </>
  )
}

function Sky() {
  const { id, st, go } = useApp()
  const over = id === '12-sky-overseas', menu = id === '11-sky-menu'
  const sky = over ? { ...M.mySky('022'), dateEn: 'Dec 28' } : M.otherSky(st.skyPhoto)
  const starred = !over && st.starred, sent = !over && st.sent
  return (
    <div className="on-blur">
      <BlurBack p={sky.photo} />
      <BigSky p={sky.photo} />
      <SkyInfo sky={sky} en={over || st.lang === 'en'} right={<>
        <Plane on={sent} onClick={() => go('15-wind-write')} />
        <Star on={starred} onClick={() => go(skyId({ ...st, starred: !starred }), { starred: !starred })} />
      </>} />
      {menu && <Menu rows={[['신고하기', () => go('13-sky-report')]]} />}
      {menu
        ? <TopRight onPhoto><IconBtn icon="close" side="R" label="메뉴 닫기" onClick={() => go(skyId(st))} /></TopRight>
        : <><TopRight onPhoto><IconBtn icon="more" side="R" label="더 보기" onClick={() => go('11-sky-menu')} /></TopRight>
          <Bar left={<IconBtn icon="close" side="L" label="닫기" onClick={() => go(over ? '04-map' : st.from)} />} /></>}
    </div>
  )
}
function SkyReport() {
  const { st, go } = useApp()
  return (
    <>
      <SmallSky p={st.skyPhoto} />
      {M.REPORT_SKY.map((t, i) => <Row key={t} y={232 + i * 48} onClick={() => go('14-sky-reported', { reported: 'sky' })}>{t}</Row>)}
      <Bar left={<IconBtn icon="close" side="L" label="닫기" onClick={() => go(skyId(st))} />} />
    </>
  )
}
function Reported() {
  const { st, go } = useApp()
  const wind = st.reported === 'wind'
  return (
    <>
      <Msg top="43.66cqh" title="신고했어요." desc={wind ? '이 바람은 이제 보이지 않아요.' : '이 하늘은 이제 보이지 않아요.'} />
      <Bar left={<IconBtn icon="close" side="L" label="닫기" onClick={() => go(wind ? '37-mysky' : st.mapId)} />} />
    </>
  )
}

function Writer({ value, onChange, max }: { value: string; onChange: (t: string) => void; max?: number }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [up, setUp] = useState(false)
  const check = () => { const e = ref.current; if (e) setUp(e.scrollTop > 2) }
  useEffect(() => { const e = ref.current; if (e) { e.scrollTop = e.scrollHeight; e.focus(); e.setSelectionRange(e.value.length, e.value.length); check() } }, [])
  return (
    <div className={'writer' + (up ? ' up' : '')}>
      <textarea ref={ref} className="t17" value={value} maxLength={max} spellCheck={false} aria-label="글 쓰기" onScroll={check}
        onChange={e => { onChange(e.target.value); requestAnimationFrame(check) }} />
    </div>
  )
}

function WindWrite() {
  const { id, st, go, set, framed } = useApp()
  const send = () => (BAD.test(st.wind) ? go('18-wind-blocked-text') : go('16-wind-pay'))
  return (
    <>
      <SmallSky p={st.skyPhoto} />
      <Writer value={st.wind} max={300} onChange={t => (id === '17-wind-pay-failed' ? go('15-wind-write', { wind: t }) : set({ wind: t }))} />
      {id === '17-wind-pay-failed' && <p className="t15 sub note">결제하지 못했어요.</p>}
      <div className="wbar">
        <IconBtn icon="close" side="L" label="닫기" onClick={() => go(skyId(st))} />
        <span className="grow" />
        <TextBtn off={!st.wind.trim()} onClick={send}>바람 보내기</TextBtn>
      </div>
      {framed && <Keyboard />}
    </>
  )
}
function WindBlocked() {
  const { st, go, framed } = useApp()
  const t: string = st.wind || M.BLOCKED_OK + M.BLOCKED_BAD
  const m = t.match(BAD), a = m ? m.index! : t.length
  return (
    <>
      <SmallSky p={st.skyPhoto} />
      <p className="t17 writer-static" onClick={() => go('15-wind-write', { wind: t })}>{t.slice(0, a)}<u>{t.slice(a)}</u></p>
      <p className="t15 sub note">보낼 수 없는 말이 있어요.</p>
      <div className="wbar">
        <IconBtn icon="close" side="L" label="닫기" onClick={() => go(skyId(st))} />
        <span className="grow" />
        <TextBtn onClick={() => go('15-wind-write', { wind: t })}>바람 보내기</TextBtn>
      </div>
      {framed && <Keyboard />}
    </>
  )
}
function WindPay() {
  const { st, go, theme } = useApp()
  return (
    <>
      <SmallSky p={st.skyPhoto} />
      <p className="t17 writer-static">{st.wind}</p>
      <div className="dim" onClick={() => go('15-wind-write')} />
      <div className={'paysheet ' + theme}>
        <span className="appicon"><img src={M.img('dark-background.png')} alt="" /><img src={M.img('dark-logo.png')} alt="" /></span>
        <b>{st.lang === 'en' ? 'Wind' : '바람'}</b><small>{M.APP_NAME[st.lang]}</small><strong>₩1,100</strong>
        <button onClick={() => go('19-wind-sent', { sent: true, wind: '' })}>구입</button>
      </div>
    </>
  )
}

function Camera() {
  const { id, st, go } = useApp()
  const next = <IconBtn icon="forward" side="R" label="지도로" onClick={() => go('04-map')} />
  useEffect(() => {
    if (id !== '21-camera-checking' || !st.auto) return
    const t = setTimeout(() => go('25-write-empty', { auto: false, diary: '' }), 1600)
    return () => clearTimeout(t)
  }, [id, st.auto])
  if (id === '24-camera-off') return (<>
    <div className="center-ask">
      <p className="t17">카메라를 허용하면 찍을 수 있어요.</p>
      <TextBtn>설정 열기</TextBtn>
    </div>
    <Bar right={next} />
  </>)
  const p = id === '22-camera-not-sky' ? '커피' : '022', noLoc = id === '23-camera-no-location'
  return (
    <div className="on-blur">
      <BlurBack p={p} />
      <BigSky p={p} />
      {id === '20-camera' && <Bar right={next}><button className="plain" aria-label="찍기" onClick={() => go('21-camera-checking', { auto: true, shot: '022' })}><Icon name="shutter" /></button></Bar>}
      {id === '21-camera-checking' && <Bar><Icon name="shutter-checking" className="spin" /></Bar>}
      {noLoc && <>
        <Msg top="calc(var(--skyh) + 48px)" title="위치를 허용하면 올릴 수 있어요." />
        <Bar left={<IconBtn icon="close" side="L" label="지도로" onClick={() => go('04-map')} />}><TextBtn>설정 열기</TextBtn></Bar>
      </>}
      {id === '22-camera-not-sky' && <>
        <Msg top="calc(var(--skyh) + 48px)" title="하늘이 보이지 않아요." />
        <Bar><button className="plain retake" aria-label="다시 찍기" onClick={() => go('20-camera')}><Icon name="retake" size={28} /></button></Bar>
      </>}
    </div>
  )
}

function Write() {
  const { id, st, go, framed } = useApp()
  const t: string = st.diary, failed = id === '28-write-load-failed'
  const note = failed ? '인터넷이 끊겼어요.' : t ? `${t.length} / 1000` : '글은 지워지고 시만 남아요.'
  return (
    <>
      <SmallSky p={st.shot} />
      <Writer value={t} max={1000} onChange={v => go(failed ? id : writeId(v), { diary: v })} />
      <div className="wbar">
        <IconBtn icon="back" side="L" label="뒤로" onClick={() => go('20-camera')} />
        <span className="grow t15 sub center">{note}</span>
        {failed
          ? <IconBtn icon="retake" side="R" label="다시 시도" onClick={() => go('29-words', { picked: '' })} />
          : t.trim()
            ? <IconBtn icon="forward" side="R" label="다음" onClick={() => go('29-words', { picked: '', wordless: false })} />
            : <IconBtn icon="forward" side="R" label="시 없이 올리기" onClick={() => go('31-upload', { picked: '', wordless: true })} />}
      </div>
      {framed && <Keyboard />}
    </>
  )
}
function Words() {
  const { id, st, go } = useApp()
  const sel: string = id === '29-words' ? '' : st.picked
  return (
    <>
      <SmallSky p={st.shot} />
      {sel && <p className="t17 abs meaning">{M.W(sel).meaning}</p>}
      <div className="picks">{M.PICKS.map(w => <button key={w} className={'pick mid' + (w === sel ? ' p-on' : sel ? ' p-dim' : '')} onClick={() => go('30-words-picked', { picked: w })}>{w}</button>)}</div>
      <Bar left={<IconBtn icon="back" side="L" label="뒤로" onClick={() => go(writeId(st.diary))} />}
        right={<IconBtn icon="forward" side="R" label="다음" off={!sel} onClick={() => go('31-upload', { wordless: false })} />} />
    </>
  )
}
function Upload() {
  const { id, st, go } = useApp()
  const busy = id === '32-uploading', failed = id === '33-upload-failed'
  const sky: M.Sky = { photo: st.shot, word: st.wordless || !st.picked ? null : M.W(st.picked), date: '12월 28일', dateEn: 'Dec 28', time: '18:02', place: '성동구', placeEn: 'Seongdong-gu' }
  const upload = () => go('32-uploading', { auto: true })
  useEffect(() => {
    if (!busy || !st.auto) return
    const t = setTimeout(() => go('34-uploaded', { auto: false, landing: st.shot, withWord: !!sky.word, diary: '', picked: '', wordless: false }), 1800)
    return () => clearTimeout(t)
  }, [busy, st.auto])
  return (
    <div className="on-blur">
      <BlurBack p={sky.photo} />
      <BigSky p={sky.photo} />
      <SkyInfo sky={sky} en={st.lang === 'en'} right={null} />
      <Bar
        left={!busy && <IconBtn icon="back" side="L" label="뒤로" onClick={() => go(sky.word ? '30-words-picked' : writeId(st.diary))} />}
        right={busy ? <IconBtn icon="loading" side="R" label="올리는 중" spin /> : failed ? <IconBtn icon="retake" side="R" label="다시 올리기" onClick={upload} /> : <IconBtn icon="upload" side="R" label="올리기" onClick={upload} />}>
        {failed && <span className="t15 sub">인터넷이 끊겼어요.</span>}
      </Bar>
    </div>
  )
}

function MyGrid() {
  const { id, st, go } = useApp()
  const bar = <Bar left={<IconBtn icon="back" side="L" label="지도로" onClick={() => go('04-map')} />} right={<IconBtn icon="settings" side="R" label="설정" onClick={() => go('46-settings')} />} />
  if (id === '36-mysky-empty') return (<>
    <div className="grid"><button className="cell-empty" aria-label="하늘 찍기" onClick={() => go('20-camera')}><Icon name="camera" /></button></div>{bar}
  </>)
  return (<><Grid photos={M.MY_GRID} dot={!st.read} word={st.feedWords ? p => M.mySky(p).word?.word : undefined} onPick={p => go('37-mysky', { myPhoto: p })} /><Fade />{bar}</>)
}
function MySky() {
  const { id, st, go, set } = useApp()
  const sky = M.mySky(st.myPhoto), has = st.myPhoto === '022'
  const menu = id === '38-mysky-delete', down = st.down || id === '39-mysky-taken-down'
  const here = down ? '39-mysky-taken-down' : '37-mysky'
  const why = down && st.downOpen && !menu
  return (
    <div className="on-blur">
      <BlurBack p={sky.photo} />
      <BigSky p={sky.photo} />
      <SkyInfo sky={sky} en={st.lang === 'en'} right={<>
        <Plane on={has} dot={has && !st.read && id === '37-mysky'} onClick={has ? () => go('41-wind-read', { windIdx: 0, read: true }) : undefined} />
        <span className="stars"><b className="t15">{sky.stars}</b><Star on /></span>
      </>} />
      {down && !menu && (st.asked
        ? <p className="t15 top-note">신고 내용을 다시 확인하고 있어요.</p>
        : <button className="t15 top-note" onClick={() => set({ downOpen: !st.downOpen })}>신고로 지도에서 내려갔어요.</button>)}
      {why && <Menu rows={[['다시 확인 요청', () => set({ asked: true, downOpen: false }), M.DOWN_WHY]]} />}
      {menu && <Menu rows={[['저장하기', () => go('40-save-card')], ['지우기', () => go('35-mysky-grid'), '바람과 별도 함께 지워져요.']]} />}
      {menu || why
        ? <TopRight onPhoto><IconBtn icon="close" side="R" label="닫기" onClick={() => go(here, { downOpen: false })} /></TopRight>
        : <><TopRight onPhoto><IconBtn icon="more" side="R" label="더 보기" onClick={() => go('38-mysky-delete', { down })} /></TopRight>
          <Bar left={<IconBtn icon="back" side="L" label="뒤로" onClick={() => go('35-mysky-grid')} />} /></>}
    </div>
  )
}

function WindRead() {
  const { id, st, go } = useApp()
  const i: number = st.windIdx, menu = id === '43-wind-menu'
  const to = (k: number) => k >= 0 && k < M.WINDS.length && go(k ? '42-wind-read-next' : '41-wind-read', { windIdx: k })
  const x0 = useRef<number | null>(null)
  const here = i ? '42-wind-read-next' : '41-wind-read'
  return (
    <>
      <SmallSky p={st.myPhoto} />
      <p className={'t20 abs windtext' + (menu ? ' under' : '')} key={i}>{M.WINDS[i]}</p>
      {!menu && <div className="swipe"
        onPointerDown={e => { x0.current = e.clientX }}
        onPointerUp={e => {
          const dx = e.clientX - (x0.current ?? e.clientX), r = e.currentTarget.getBoundingClientRect()
          if (Math.abs(dx) > 30) to(i + (dx < 0 ? 1 : -1))
          else to(i + (e.clientX - r.left > r.width / 2 ? 1 : -1))
        }} />}
      {menu
        ? <><Menu rows={[['지우기', () => go('37-mysky')], ['이 사람 바람 막기', () => go('37-mysky')], ['신고하기', () => go('44-wind-report')]]} />
          <TopRight onPhoto><IconBtn icon="close" side="R" label="메뉴 닫기" onClick={() => go(here)} /></TopRight></>
        : <Bar left={<IconBtn icon="close" side="L" label="닫기" onClick={() => go('37-mysky')} />}>
          <span className="pager">{M.WINDS.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</span>
        </Bar>}
      {!menu && <TopRight><IconBtn icon="more" side="R" label="더 보기" onClick={() => go('43-wind-menu')} /></TopRight>}
    </>
  )
}
function WindReport() {
  const { go } = useApp()
  return (
    <>
      <p className="t17 abs" style={{ top: 96 }}>{M.WIND_TO_REPORT}</p>
      {M.REPORT_WIND.map((t, i) => <Row key={t} y={232 + i * 48} onClick={() => go('14-sky-reported', { reported: 'wind' })}>{t}</Row>)}
      <Bar left={<IconBtn icon="close" side="L" label="닫기" onClick={() => go('41-wind-read')} />} />
    </>
  )
}
function Notification() {
  const { st, go } = useApp()
  return (
    <div className="lock">
      <img className="full" src={M.photo('042')} alt="" />
      <p className="lock-date">12월 28일 월요일</p>
      <p className="lock-time">9:41</p>
      <button className="notif" onClick={() => go('37-mysky', { myPhoto: '022', read: false })}>
        <span className="appicon"><img src={M.img('dark-background.png')} alt="" /><img src={M.img('dark-logo.png')} alt="" /></span>
        <b>{M.APP_NAME[st.lang]}</b><span>바람이 불어왔어요.</span><small>지금</small>
      </button>
    </div>
  )
}

function Settings() {
  const { st, theme, setTheme, fs, setFs, go, set } = useApp()
  const en = st.lang === 'en', t = M.SETTINGS[en ? 'en' : 'ko'], me = en ? '47-settings-english' : '46-settings'
  return (
    <>
      <div className="scrolly"><div style={{ position: 'relative', height: 852 }}>
        <Row y={96} right={<Choice opts={[t[1], t[2]]} at={theme === 'dark' ? 0 : 1} onPick={k => setTheme(k ? 'light' : 'dark')} />}>{t[0]}</Row>
        <Row y={140} right={<Choice opts={en ? ['Small', 'Medium', 'Large'] : ['작게', '보통', '크게']} at={fs} onPick={setFs} />}>{en ? 'Text size' : '글씨 크기'}</Row>
        <Row y={184} right={<Choice opts={['한국어', 'English']} at={en ? 1 : 0} onPick={k => go(k ? '47-settings-english' : '46-settings', { lang: k ? 'en' : 'ko' })} />}>{t[3]}</Row>
        <Row y={228} right={<Switch on={st.feedWords} onClick={() => set({ feedWords: !st.feedWords })} />}>{t[4]}</Row>
        <hr className="line wide" style={{ top: 284 }} />
        <Row y={292} right={<Switch on={st.notif} onClick={() => set({ notif: !st.notif })} />}>{t[5]}</Row>
        <Row y={336} right={<Switch on={st.incoming} onClick={() => set({ incoming: !st.incoming })} />}>{t[6]}</Row>
        <Row y={380} onClick={() => go('48-blocked-winds')}>{t[7]}</Row>
        <hr className="line wide" style={{ top: 436 }} />
        <Row y={444} onClick={() => go('49-notices')}>{t[8]}</Row>
        <Row y={488}>{t[9]}</Row>
        <Row y={532} onClick={() => go('50-terms', { doc: 'terms', docBack: me })}>{t[10]}</Row>
        <Row y={576} onClick={() => go('50-terms', { doc: 'privacy', docBack: me })}>{t[11]}</Row>
        <hr className="line wide" style={{ top: 632 }} />
        <Row y={640} sub onClick={() => go('54-logout')}>{t[12]}</Row>
        <Row y={684} sub onClick={() => go('51-delete-account')}>{t[13]}</Row>
      </div></div>
      <Bar left={<IconBtn icon="back" side="L" label="뒤로" onClick={() => go('35-mysky-grid')} />} />
    </>
  )
}
function BlockedWinds() {
  const { id, st, go, set } = useApp()
  const list = id === '55-blocked-empty' ? [] : M.BLOCKED.filter(b => !st.unblocked.includes(b[0]))
  return (
    <>
      {list.map(([p, d], i) => (
        <div className="skyrow t17" key={p} style={{ top: 96 + i * 80 }}>
          <img src={M.photo(p)} alt="" /><span className="row-t">{d}</span>
          <button className="t17" onClick={() => set({ unblocked: [...st.unblocked, p] })}>지우기</button>
        </div>
      ))}
      {!list.length && <Msg top="43.66cqh" title="막은 바람이 없어요." />}
      <Bar left={<IconBtn icon="back" side="L" label="뒤로" onClick={() => go('46-settings')} />} />
    </>
  )
}
function Notices() {
  const { id, go } = useApp()
  const list = id === '56-notices-empty' ? [] : M.NOTICES
  return (
    <>
      {list.map(([a, b], i) => <button className="notice" key={a} style={{ top: 96 + i * 78 }} onClick={() => go('57-notice', { notice: i })}><p className="t17">{a}</p><p className="t15 sub">{b}</p></button>)}
      {!list.length && <Msg top="43.66cqh" title="공지사항이 없어요." />}
      <Bar left={<IconBtn icon="back" side="L" label="뒤로" onClick={() => go('46-settings')} />} />
    </>
  )
}
function Notice() {
  const { st, go } = useApp()
  const [a, b, body] = M.NOTICES[st.notice] || M.NOTICES[0]
  return (
    <>
      <div className="terms">
        <div><h1 className="t20">{a}</h1><p className="t15 sub">{b}</p></div>
        <p className="t15">{body}</p>
      </div>
      <Fade />
      <Bar left={<IconBtn icon="back" side="L" label="뒤로" onClick={() => go('49-notices')} />} />
    </>
  )
}
function MapFailed() {
  const { go } = useApp()
  return (
    <>
      <Msg top="43.66cqh" title="지도를 불러오지 못했어요." />
      <Bar left={<IconBtn icon="camera" side="L" label="하늘 찍기" onClick={() => go('20-camera')} />} right={<IconBtn icon="my-sky" side="R" label="내 하늘" onClick={() => go('35-mysky-grid')} />}>
        <button className="plain retake" aria-label="다시 시도" onClick={() => go('04-map')}><Icon name="retake" size={28} /></button>
      </Bar>
    </>
  )
}
function Consent() {
  const { id, st, go, set } = useApp()
  const a: boolean[] = st.agreed
  const line = (y: number, i: number, t: string, doc: string) => (
    <Row y={y} left={<Icon name={a[i] ? 'check-on' : 'check-off'} className="check" />} onClick={() => set({ agreed: a.map((v, k) => (k === i ? !v : v)) })}
      right={<span role="button" aria-label={t + ' 보기'} className="chev" onClick={e => { e.stopPropagation(); go('50-terms', { doc, docBack: id }) }}><Icon name="chevron-small" /></span>}>{t}</Row>
  )
  return (
    <>
      <p className="t15 sub abs" style={{ top: 96 }}>사진을 올릴 때만 필요해요.</p>
      {line(120, 2, '위치기반서비스 이용약관', 'location')}
      {line(168, 3, '사진과 글을 AI에 전달', 'ai')}
      <Bar left={<IconBtn icon="close" side="L" label="닫기" onClick={() => go('04-map')} />}><TextBtn off={!(a[2] && a[3])} onClick={() => go('20-camera')}>하늘 찍기</TextBtn></Bar>
    </>
  )
}
function Logout() {
  const { go } = useApp()
  return (
    <>
      <Msg top="43.66cqh" title="로그아웃할까요?" />
      <Bar left={<IconBtn icon="close" side="L" label="닫기" onClick={() => go('46-settings')} />}><TextBtn onClick={() => go('01-first')}>로그아웃</TextBtn></Bar>
    </>
  )
}
function Terms() {
  const { st, go } = useApp()
  return (
    <>
      <div className="terms">
        <h1 className="t20">{M.DOC_TITLE[st.doc]}</h1>
        {st.doc === 'terms' && M.TERMS.map(([a, b]) => <section key={a}><h2 className="t15b">{a}</h2><p className="t15">{b}</p></section>)}
      </div>
      <Fade />
      <Bar left={<IconBtn icon="back" side="L" label="뒤로" onClick={() => go(st.docBack)} />} />
    </>
  )
}
function DeleteAccount() {
  const { go } = useApp()
  return (
    <>
      <Msg top="43.66cqh" title="계정을 삭제할까요?" desc={'하늘과 받은 바람, 별이 모두 지워지고\n되돌릴 수 없어요.'} />
      <Bar left={<IconBtn icon="close" side="L" label="닫기" onClick={() => go('46-settings')} />}><TextBtn onClick={() => go('01-first', { agreed: [false, false, false, false] })}>계정 삭제</TextBtn></Bar>
    </>
  )
}

const CARD_HIDE: [string, string][] = [['wind', '바람'], ['star', '별'], ['word', '시'], ['date', '날짜'], ['place', '장소']]
function Card() {
  const { st, theme, go, set } = useApp()
  const sky = M.mySky(st.myPhoto), h = st.cardHide
  const word = !h.word && sky.word
  const box = useRef<HTMLDivElement>(null), [k, setK] = useState(0.72)
  useEffect(() => {
    const fit = () => { const ph = box.current?.closest('.phone') as HTMLElement | null; if (ph) setK(Math.max(0.4, Math.min(0.72, (ph.clientHeight - 60 - 290) / 699))) }
    fit(); addEventListener('resize', fit); return () => removeEventListener('resize', fit)
  }, [])
  const counts = (
    <span className="counts t15">
      {!h.wind && <><Icon name={sky.winds ? 'plane-on' : 'plane-off'} size={22} /><b>{sky.winds}</b></>}
      {!h.star && <><Icon name="star-on" size={22} /><b>{sky.stars}</b></>}
    </span>
  )
  const when = (!h.date || !h.place) && <span className="t15 sub when">{!h.date && <><span>{sky.date}</span><span>{sky.time}</span></>}{!h.place && <span>{sky.place}</span>}</span>
  return (
    <>
      <div className="card" ref={box} style={{ transform: `scale(${k})` }}>
        <img className="card-bg" src={M.photo(sky.photo)} alt="" />
        <img className="card-photo" src={M.photo(sky.photo)} alt="" />
        <div className="card-text">
          <p className="card-word">{word ? <span className="t28">{word.word}</span> : when || <span />}{counts}</p>
          {word && <p className="t15">{word.meaning}</p>}
          {word && when}
        </div>
        <img className="card-logo" src={M.img(`logo-${theme}.svg`)} alt="" />
      </div>
      <p className="t15 sub card-label" style={{ top: 60 + 699 * k + 36 }}>가리기</p>
      <div className="card-opts" style={{ top: 60 + 699 * k + 68 }}>
        {CARD_HIDE.filter(([k]) => k !== 'word' || sky.word).map(([k, t]) => (
          <button key={k} className={'pick small' + (h[k] ? ' p-on' : ' p-dim')} aria-pressed={h[k]} onClick={() => set({ cardHide: { ...h, [k]: !h[k] } })}>{t}</button>
        ))}
      </div>
      <Bar left={<IconBtn icon="close" side="L" label="닫기" onClick={() => go('37-mysky')} />}><TextBtn>저장하기</TextBtn></Bar>
    </>
  )
}

export function Screen({ id }: { id: string }) {
  const n = +id.slice(0, 2)
  if (n === 1) return <First />
  if (n <= 3) return <Agree />
  if (n <= 7 || n === 34) return <MapScreen />
  if (n === 8) return <Stacked />
  if (n <= 12 || n === 19) return <Sky />
  if (n === 13) return <SkyReport />
  if (n === 14) return <Reported />
  if (n === 15 || n === 17) return <WindWrite />
  if (n === 16) return <WindPay />
  if (n === 18) return <WindBlocked />
  if (n <= 24) return <Camera />
  if (n <= 28) return <Write />
  if (n <= 30) return <Words />
  if (n <= 33) return <Upload />
  if (n <= 36) return <MyGrid />
  if (n <= 39) return <MySky />
  if (n === 40) return <Card />
  if (n <= 43) return <WindRead />
  if (n === 44) return <WindReport />
  if (n === 45) return <Notification />
  if (n <= 47) return <Settings />
  if (n === 48) return <BlockedWinds />
  if (n === 49) return <Notices />
  if (n === 50) return <Terms />
  if (n === 51) return <DeleteAccount />
  if (n === 52) return <MapFailed />
  if (n === 53) return <Consent />
  if (n === 54) return <Logout />
  if (n === 55) return <BlockedWinds />
  if (n === 56) return <Notices />
  return <Notice />
}
