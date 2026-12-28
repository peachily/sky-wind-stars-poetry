import { useRef } from 'react'
import { mapImg, photo, type Pin } from './mock'

type Props = {
  theme: string
  zoom: 'default' | 'near' | 'wide'
  pins: Pin[]
  me?: number
  note?: string
  landing?: string
  onPin: (photos: string[]) => void
  onZoom?: (dir: 'in' | 'out') => void
}

export default function MapView({ theme, zoom, pins, me, landing, note, onPin, onZoom }: Props) {
  const last = useRef(0)
  const wheel = (e: React.WheelEvent) => {
    if (!onZoom || Math.abs(e.deltaY) < 8 || Date.now() - last.current < 500) return
    last.current = Date.now()
    onZoom(e.deltaY < 0 ? 'in' : 'out')
  }
  return (
    <div className="map" onWheel={wheel} onDoubleClick={() => onZoom && onZoom(zoom === 'near' ? 'out' : 'in')}>
      <div className="map-stage">
        <img className="map-img" src={mapImg(theme, zoom)} alt="" draggable={false} />
        {me !== undefined && !landing && <div className="me" style={{ left: 184, top: me - 20 }}><i /></div>}
        {pins.map(([x, y, s, ns], i) => {
          const k = ns.length, u = (5 * s) / 52, box = s + u * (k - 1)
          return (
            <button key={i} className="pin" aria-label="하늘" style={{ left: x - s / 2, top: y - box, width: box, height: box }}
              onClick={e => { e.stopPropagation(); onPin(ns) }} onDoubleClick={e => e.stopPropagation()}>
              {ns.map((n, q) => q).reverse().map(q => (
                <img key={q} src={photo(ns[q])} alt="" draggable={false} style={{ width: s, height: s, left: q * u, top: (k - 1 - q) * u }} />
              ))}
            </button>
          )
        })}
        {landing && me !== undefined && (
          <div className="landing" style={{ left: 204 - 32, top: me - 58 }}>
            {note && <p className="t15 done-note">{note}</p>}
            <img src={photo(landing)} alt="" />
          </div>
        )}
      </div>
      <div className={'map-fog ' + zoom} />
    </div>
  )
}
