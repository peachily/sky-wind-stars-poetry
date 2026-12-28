import { createContext, useContext, type ReactNode, type CSSProperties } from 'react'
import { photo, type Sky } from './mock'

const raw = import.meta.glob('../assets/icons/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const ICONS: Record<string, string> = {}
for (const k in raw) ICONS[k.split('/').pop()!.replace('.svg', '')] = raw[k]
const SIZE: Record<string, number> = { 'star-on': 28, 'star-off': 28, 'plane-on': 28, 'plane-off': 28, shutter: 72, 'shutter-checking': 72, 'chevron-small': 18 }

export type Ctx = { id: string; st: any; theme: 'dark' | 'light'; fs: number; setFs: (k: number) => void; framed: boolean; go: (id: string, patch?: any) => void; set: (patch: any) => void; setTheme: (t: 'dark' | 'light') => void }
export const AppCtx = createContext<Ctx>(null as any)
export const useApp = () => useContext(AppCtx)

export function Icon({ name, size, className = '', style }: { name: string; size?: number; className?: string; style?: CSSProperties }) {
  const s = size || SIZE[name] || 24
  return <span className={'ic ' + className} style={{ width: s, height: s, ...style }} dangerouslySetInnerHTML={{ __html: ICONS[name] }} />
}

const NUDGE: Record<string, number> = { camera: 1.1, back: 8.1, close: 5.1, 'my-sky': 2.1, settings: 4.1, more: 3.1, forward: 8.1, upload: 4.1, loading: 2.1, retake: 2.1 }
export function IconBtn({ icon, side, label, onClick, off, spin }: { icon: string; side: 'L' | 'R'; label: string; onClick?: () => void; off?: boolean; spin?: boolean }) {
  const d = NUDGE[icon] || 0
  return (
    <button className={'ibtn ' + side} aria-label={label} disabled={off || !onClick} onClick={onClick}>
      <Icon name={icon} className={spin ? 'spin' : ''} style={{ [side === 'L' ? 'left' : 'right']: -d, opacity: off ? 0.5 : 1 }} />
    </button>
  )
}
export function TextBtn({ children, off, onClick }: { children: ReactNode; off?: boolean; onClick?: () => void }) {
  return <button className="tbtn t17" disabled={off} onClick={onClick}>{children}</button>
}

export function Bar({ left, right, children }: { left?: ReactNode; right?: ReactNode; children?: ReactNode }) {
  return (
    <div className="bar">
      <div className="bar-c">{children}</div>
      {left && <div className="bar-l">{left}</div>}
      {right && <div className="bar-r">{right}</div>}
    </div>
  )
}

export function TopRight({ children, onPhoto }: { children: ReactNode; onPhoto?: boolean }) {
  return <div className={'topr' + (onPhoto ? ' on-photo' : '')}>{children}</div>
}

export function Star({ on, onClick }: { on?: boolean; onClick?: () => void }) {
  return <button className="plain" aria-label="별 주기" onClick={onClick} disabled={!onClick}><Icon name={on ? 'star-on' : 'star-off'} /></button>
}
export function Plane({ on, dot, onClick }: { on?: boolean; dot?: boolean; onClick?: () => void }) {
  return (
    <button className="plain plane" aria-label="바람 보내기" onClick={onClick} disabled={!onClick}>
      <Icon name={on ? 'plane-on' : 'plane-off'} />
      {dot && <i className="dot" />}
    </button>
  )
}

export function BigSky({ p, empty }: { p?: string; empty?: boolean }) {
  return <div className={'bigsky' + (empty ? ' empty' : '')}>{p && <img src={photo(p)} alt="" draggable={false} />}</div>
}
export function BlurBack({ p }: { p: string }) {
  return <div className="blurback"><img src={photo(p)} alt="" draggable={false} /></div>
}
export function SmallSky({ p }: { p: string }) {
  return <img className="smallsky" src={photo(p)} alt="" draggable={false} />
}

export function SkyInfo({ sky, en, right }: { sky: Sky; en?: boolean; right: ReactNode }) {
  return (
    <div className="info">
      <div className="info-top">
        <div className="info-word">
          <span className="t28">{sky.word?.word}</span>
          <span className="info-icons">{right}</span>
        </div>
        {sky.word && (en
          ? <p className="t15 one"><span className="sub">{sky.word.roman} · </span>{sky.word.en}</p>
          : <p className="t15">{sky.word.meaning}</p>)}
      </div>
      <hr />
      <p className="t15 sub when"><span>{en ? sky.dateEn : sky.date}</span><span>{sky.time}</span><span>{en ? sky.placeEn : sky.place}</span></p>
    </div>
  )
}

export function Row({ y, children, onClick, sub, right, left }: { y: number; children: ReactNode; onClick?: () => void; sub?: boolean; right?: ReactNode; left?: ReactNode }) {
  const C: any = onClick ? 'button' : 'div'
  return (
    <C className={'row t17' + (sub ? ' sub' : '')} style={{ top: y }} onClick={onClick}>
      {left}<span className="row-t">{children}</span>{right}
    </C>
  )
}
export function Switch({ on, onClick }: { on: boolean; onClick: () => void }) {
  return <span role="switch" aria-checked={on} className={'switch' + (on ? ' on' : '')} onClick={e => { e.stopPropagation(); onClick() }}><i /></span>
}
export function Choice({ opts, at, onPick }: { opts: string[]; at: number; onPick: (k: number) => void }) {
  return (
    <span className="either">
      {opts.map((o, k) => <button key={o} className={'pick small' + (k === at ? ' p-on' : ' p-dim')} onClick={() => onPick(k)}>{o}</button>)}
    </span>
  )
}

export function Menu({ rows }: { rows: [string, (() => void)?, string?][] }) {
  return (
    <>
      <div className="menu-shade" style={{ height: `calc(var(--top) + ${48 + rows.length * 48 + 120}px)` }} />
      <div className="menu">
        {rows.map(([t, fn, desc]) => (
          <div className="menu-row" key={t}>
            {desc && <span className="t15 menu-desc">{desc}</span>}
            <button className="t17" onClick={fn}>{t}</button>
          </div>
        ))}
      </div>
    </>
  )
}
export function Msg({ top, title, desc }: { top: string | number; title: string; desc?: string }) {
  return (
    <div className="msg" style={{ top }}>
      <p className={desc ? 't20' : 't17'}>{title}</p>
      {desc && <p className="t15 sub">{desc}</p>}
    </div>
  )
}
export const Fade = () => <div className="fade" />

export function StatusBar({ white }: { white?: boolean }) {
  return (
    <div className={'sbar' + (white ? ' white' : '')} aria-hidden>
      <span>9:41</span>
      <svg width="78" height="14" viewBox="0 0 78 14" fill="currentColor">
        <rect x="0" y="9" width="3.2" height="4" rx=".8" /><rect x="5" y="6.5" width="3.2" height="6.5" rx=".8" /><rect x="10" y="4" width="3.2" height="9" rx=".8" /><rect x="15" y="1.5" width="3.2" height="11.5" rx=".8" />
        <path d="M31.5 4.2a8.6 8.6 0 0 1 6.1 2.5l1-1.1a10.1 10.1 0 0 0-14.2 0l1 1.1a8.6 8.6 0 0 1 6.1-2.5Zm0 3.4a5.2 5.2 0 0 1 3.7 1.5l1-1.1a6.7 6.7 0 0 0-9.4 0l1 1.1a5.2 5.2 0 0 1 3.7-1.5Zm0 3.3-2.2 1.9 2.2 2.2 2.2-2.2Z" transform="translate(0 -1.6)" />
        <rect x="46.6" y="1.6" width="25" height="11.6" rx="3.6" fill="none" stroke="currentColor" strokeOpacity=".4" /><rect x="48.4" y="3.4" width="21.4" height="8" rx="2" /><rect x="73" y="5.4" width="1.6" height="4" rx=".8" opacity=".45" />
      </svg>
    </div>
  )
}
const KEYS = ['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ'.split(''), 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ'.split(''), ['⇧', 'ㅋ', 'ㅌ', 'ㅊ', 'ㅍ', 'ㅠ', 'ㅜ', 'ㅡ', '⌫'], ['123', ' ', '⏎']]
export function Keyboard() {
  return (
    <div className="kbd" aria-hidden>
      {KEYS.map((r, j) => (
        <div className="kbd-row" key={j} style={{ padding: j === 1 ? '0 22px' : '0 3px' }}>
          {r.map(k => <span key={k} className={k === ' ' ? 'sp' : '⇧⌫⏎123'.includes(k) ? 'fn' : ''}>{k.trim()}</span>)}
        </div>
      ))}
    </div>
  )
}
