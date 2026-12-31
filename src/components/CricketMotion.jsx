import { useEffect, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'

export function CricketBallCursor({ enabled = true, format = 'T20' }) {
  const ballRef = useRef(null)
  const coreRef = useRef(null)
  const ringRef = useRef(null)
  const [available, setAvailable] = useState(false)

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setAvailable(canHover && !reduced)
  }, [])

  useEffect(() => {
    if (!enabled || !available) {
      document.documentElement.classList.remove('crease-ball-cursor')
      return
    }
    document.documentElement.classList.add('crease-ball-cursor')

    let targetX = -100
    let targetY = -100
    let curX = -100
    let curY = -100
    let lastX = -100
    let lastY = -100
    let angle = 0
    let scale = 1
    let targetScale = 1
    let visible = false
    let rafId = 0

    const interactiveSelector = 'a, button, label, [role="button"], input[type="range"]'
    const nativeInputSelector = 'input[type="text"], input[type="number"], textarea, select'

    const onMove = (e) => {
      targetX = e.clientX
      targetY = e.clientY
      if (!visible) {
        curX = targetX
        curY = targetY
        lastX = targetX
        lastY = targetY
        visible = true
      }
      const el = e.target
      if (el?.closest?.(nativeInputSelector)) {
        document.documentElement.classList.remove('crease-ball-cursor')
        targetScale = 0.72
      } else {
        document.documentElement.classList.add('crease-ball-cursor')
        targetScale = el?.closest?.(interactiveSelector) ? 1.38 : 1
      }
    }

    const onLeave = () => {
      visible = false
      if (ballRef.current) ballRef.current.style.opacity = '0'
    }

    const onDown = (e) => {
      targetScale = 0.84
      const ring = ringRef.current
      if (!ring) return
      ring.style.left = `${e.clientX}px`
      ring.style.top = `${e.clientY}px`
      ring.classList.remove('is-popping')
      // Force restart of CSS animation
      void ring.offsetWidth
      ring.classList.add('is-popping')
    }

    const onUp = (e) => {
      targetScale = e.target?.closest?.(interactiveSelector) ? 1.38 : 1
    }

    const tick = () => {
      curX += (targetX - curX) * 0.28
      curY += (targetY - curY) * 0.28
      scale += (targetScale - scale) * 0.22
      const dx = curX - lastX
      const dy = curY - lastY
      const speed = Math.hypot(dx, dy)
      angle += speed * 2.4 + 0.35
      lastX = curX
      lastY = curY

      const ball = ballRef.current
      const core = coreRef.current
      if (ball && core) {
        ball.style.opacity = visible ? '1' : '0'
        ball.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`
        const tilt = Math.max(-28, Math.min(28, dx * 2.2))
        core.style.transform = `rotate(${angle.toFixed(1)}deg) rotateY(${tilt.toFixed(1)}deg)`
      }
      rafId = window.requestAnimationFrame(tick)
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointerup', onUp, { passive: true })
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      document.documentElement.classList.remove('crease-ball-cursor')
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerup', onUp)
    }
  }, [enabled, available])

  if (!enabled || !available) return null

  const isOdi = format === 'ODI'

  return (
    <>
      <div
        ref={ballRef}
        aria-hidden="true"
        className={`crease-cursor-ball no-print ${isOdi ? 'is-odi-ball' : ''}`}
      >
        <div ref={coreRef} className="crease-cursor-core">
          <span className="crease-cursor-seam" />
        </div>
        <span className="crease-cursor-glint" />
      </div>
      <div ref={ringRef} aria-hidden="true" className="crease-cursor-ring no-print" />
    </>
  )
}

export function BallCursorToggle({ enabled, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      title={enabled ? 'Disable 3D cricket ball cursor' : 'Enable 3D cricket ball cursor'}
      className={`no-print cursor-pointer fixed bottom-4 left-4 z-40 hidden md:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold shadow-lg transition-all ${
        enabled
          ? 'border-[#b91c1c]/35 bg-white/95 text-[#0f172a] hover:border-[#b91c1c]/60'
          : 'border-slate-300 bg-white/90 text-slate-600 hover:text-slate-900'
      }`}
    >
      <span
        className={`inline-block h-2.5 w-2.5 rounded-full ${
          enabled ? 'bg-gradient-to-br from-rose-500 to-red-900 shadow-sm' : 'bg-slate-400'
        }`}
      />
      <Sparkles className="h-3 w-3 text-[#65a30d]" />
      3D Ball Cursor: {enabled ? 'On' : 'Off'}
    </button>
  )
}

export function AmbientBackdrop() {
  return (
    <div aria-hidden="true" className="crease-ambient no-print">
      <div className="crease-orb crease-orb-1" />
      <div className="crease-orb crease-orb-2" />
      <div className="crease-floating-seam crease-seam-left" />
      <div className="crease-floating-seam crease-seam-right" />
    </div>
  )
}
