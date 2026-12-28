import { StrictMode, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import { AppCtx, StatusBar } from './app/ui'
import { FAMILY, Screen, WHITE_BAR } from './app/screens'
import { DIARY, LONG, STACK_DEFAULT } from './app/mock'
import { ALL, GROUPS, INFO } from './demo/screens'
import { SPEC } from './demo/spec'

const Lines = ({ t }: { t: string }) => <ul>{t.split('\n').map((x, i) => <li key={i}>{x}</li>)}</ul>

const DEFAULTS = {
  agreed: [true, true, true, true], notice: 0, skyPhoto: '012c', myPhoto: '022', from: '04-map', mapId: '04-map', stack: STACK_DEFAULT,
  wind: '', diary: '', picked: '', windIdx: 0, read: false, reported: 'sky', doc: 'terms', docBack: '46-settings', lang: 'ko', feedWords: true, cardHide: { word: false, wind: false, star: false, date: false, place: false },
  auto: false, landing: null, down: false, downOpen: false, asked: false, wordless: false, withWord: true, shot: '022', starred: false, sent: false, notif: true, incoming: true, unblocked: [] as string[],
}
const EXTRA: Record<string, any> = { '01-first': { agreed: [false, false, false, false] }, '02-agree': { agreed: [false, false, false, false] }, '53-upload-consent': { agreed: [true, true, false, false] }, '10-sky-starred': { starred: true }, '19-wind-sent': { sent: true } }
const preset = (id: string) => {
  const s: any = { ...(INFO(id).set || {}), ...(EXTRA[id] || {}) }
  if (s.diary === 'DIARY') s.diary = DIARY
  if (s.diary === 'LONG') s.diary = LONG
  return { ...DEFAULTS, ...s }
}

const q = new URLSearchParams(location.search)
if (q.has('still')) document.documentElement.classList.add('still')
const first = ALL.some(x => x.id === q.get('screen')) ? q.get('screen')! : '01-first'

function Root() {
  const [id, setId] = useState(first)
  const [st, setSt] = useState<any>(() => preset(first))
  const [theme, setTheme] = useState<'dark' | 'light'>(q.get('theme') === 'light' ? 'light' : 'dark')
  const [fs, setFs] = useState(1)
  const [spec, setSpec] = useState(q.has('spec'))
  const [size, setSize] = useState([innerWidth, innerHeight])
  useEffect(() => { const f = () => setSize([innerWidth, innerHeight]); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  const bare = q.has('bare') || size[0] < 900
  const scale = bare ? 1 : Math.min(1, (size[1] - 48) / 852)

  const ctx = useMemo(() => ({
    id, st, theme, fs, setFs, framed: !bare || q.has('bare'), setTheme,
    go: (to: string, patch?: any) => { if (patch) setSt((s: any) => ({ ...s, ...patch })); setId(to) },
    set: (patch: any) => setSt((s: any) => ({ ...s, ...patch })),
  }), [id, st, theme, fs, bare])
  const jump = (to: string) => { setSt(preset(to)); setId(to); setSpec(false) }
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])

  const phone = (
    <div className={'phone' + (ctx.framed ? ' framed' : '')} data-theme={theme} data-fs={fs} data-screen={id} style={{ '--cover': ctx.framed ? 1 : Math.max(size[0] / 393, size[1] / 852) } as any}>
      <AppCtx.Provider value={ctx}>
        <div className="screen" key={FAMILY[id] || id}><Screen id={id} /></div>
      </AppCtx.Provider>
      {ctx.framed && <StatusBar white={WHITE_BAR.includes(id)} />}
    </div>
  )
  if (bare) return phone

  const info = INFO(id), no = id.slice(0, 2)
  return (
    <div className="demo">
      <aside className="d-list">
        <h1>하늘과 바람과 별과 시</h1>
        <p className="d-sub">시연용 · 화면 57가지</p>
        <div className="d-seg">
          <button className={theme === 'dark' ? 'on' : ''} onClick={() => setTheme('dark')}>다크</button>
          <button className={theme === 'light' ? 'on' : ''} onClick={() => setTheme('light')}>라이트</button>
        </div>
        <nav>
          <button className={'d-specbtn' + (spec ? ' on' : '')} onClick={() => setSpec(true)}>기능 정리</button>
          {GROUPS.map(g => (
            <section key={g.name}>
              <h2>{g.name}</h2>
              {g.items.map(x => (
                <button key={x.id} className={!spec && x.id === id ? 'on' : ''} onClick={() => jump(x.id)}><i>{x.id.slice(0, 2)}</i>{x.title}</button>
              ))}
            </section>
          ))}
        </nav>
      </aside>

      {spec && (
        <main className="d-spec">
          <h2>기능 정리</h2>
          <p className="d-spec-sub">화면만 봐서는 알 수 없는 규칙과 아직 정하지 않은 것. 화면은 왼쪽 목록에서 선택</p>
          <div className="d-spec-grid">
            {SPEC.map(s => (
              <section key={s.title}>
                <h3>{s.title}{s.note && <small>{s.note}</small>}</h3>
                <dl>{s.items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              </section>
            ))}
          </div>
        </main>
      )}

      {!spec && <>
      <main className="d-stage">
        <div className="d-phone" style={{ width: 393 * scale, height: 852 * scale }}><div style={{ transform: `scale(${scale})` }}>{phone}</div></div>
      </main>

      <aside className="d-note">
        <p className="d-no">{`${no} / 57`}</p>
        <h2>{info.title}</h2>
        <h3>화면</h3><Lines t={info.what} />
        {info.tap && <><h3>눌러 보기</h3><Lines t={info.tap} /></>}
        {info.fake && <><h3>시연용이라 가짜인 것</h3><Lines t={info.fake} /></>}
        <div className="d-foot">
          <p>왼쪽 목록에서 화면 선택. 휴대폰 안은 실제 앱처럼 눌러서 이동</p>
          <p>서버, 로그인, 결제, 카메라, 알림, 지도는 모두 가짜. 이 설명판은 앱에 포함되지 않음</p>
        </div>
      </aside>
      </>}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><Root /></StrictMode>)
