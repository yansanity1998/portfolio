import { useEffect, useLayoutEffect, useRef } from 'react'
import { useTheme } from '../context/ThemeContext'

interface Node {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  isHub: boolean
  pulsePhase: number
  connectedToMouse: number // 0 to 1 intensity
}

function hexToRgbValues(hex: string, isLight: boolean): [number, number, number] {
  if (!hex) {
    return isLight ? [24, 24, 27] : [240, 240, 245]
  }
  const clean = hex.replace('#', '')
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ]
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.substring(0, 2), 16),
      parseInt(clean.substring(2, 4), 16),
      parseInt(clean.substring(4, 6), 16),
    ]
  }
  return isLight ? [24, 24, 27] : [240, 240, 245]
}

export default function NetworkBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { theme, accentColor, isCustomAccent } = useTheme()

  const colorRef = useRef({
    rgb: hexToRgbValues(accentColor, theme === 'light'),
    isCustom: isCustomAccent,
    isLight: theme === 'light',
  })

  useLayoutEffect(() => {
    colorRef.current = {
      rgb: hexToRgbValues(accentColor, theme === 'light'),
      isCustom: isCustomAccent,
      isLight: theme === 'light',
    }
  }, [theme, accentColor, isCustomAccent])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    let width = 0
    let height = 0
    const nodes: Node[] = []

    const mouse = { x: -1000, y: -1000, active: false }

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.active = true
    }

    const handleMouseLeave = () => {
      mouse.active = false
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('mouseleave', handleMouseLeave)

    const initNodes = () => {
      nodes.length = 0
      const isMobile = width < 768
      const count = isMobile ? 16 : Math.floor((width * height) / 48000)
      const clampedCount = Math.max(14, Math.min(count, 28))

      for (let i = 0; i < clampedCount; i++) {
        const isHub = Math.random() < 0.12
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
          radius: isHub ? 1.6 : Math.random() * 0.8 + 0.8,
          isHub,
          pulsePhase: Math.random() * Math.PI * 2,
          connectedToMouse: 0,
        })
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.scale(dpr, dpr)
      initNodes()
    }

    resize()
    window.addEventListener('resize', resize)

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let lastTime = performance.now()
    const maxDist = width < 768 ? 95 : 120
    const maxDistSq = maxDist * maxDist
    const mouseRadius = width < 768 ? 100 : 130
    const mouseRadiusSq = mouseRadius * mouseRadius

    const render = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1)
      lastTime = time

      ctx.clearRect(0, 0, width, height)

      const { rgb, isCustom, isLight } = colorRef.current
      const [r, g, b] = rgb

      const lineBaseAlpha = isCustom
        ? isLight ? 0.08 : 0.1
        : isLight ? 0.05 : 0.07
      const nodeBaseAlpha = isCustom
        ? isLight ? 0.22 : 0.26
        : isLight ? 0.15 : 0.2

      // 1. Update positions & subtle mouse proximity
      if (!prefersReducedMotion) {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i]
          n.x += n.vx * (dt * 60)
          n.y += n.vy * (dt * 60)
          n.pulsePhase += dt * 1.5

          // Check proximity to mouse
          if (mouse.active) {
            const mdx = mouse.x - n.x
            const mdy = mouse.y - n.y
            const mdSq = mdx * mdx + mdy * mdy
            if (mdSq < mouseRadiusSq) {
              const dist = Math.sqrt(mdSq)
              const factor = 1 - dist / mouseRadius
              n.connectedToMouse = factor
              // Very gentle attraction
              n.x += mdx * 0.004 * factor
              n.y += mdy * 0.004 * factor
            } else {
              n.connectedToMouse = Math.max(0, n.connectedToMouse - dt * 3)
            }
          } else {
            n.connectedToMouse = Math.max(0, n.connectedToMouse - dt * 3)
          }

          if (n.x < 5) {
            n.x = 5
            n.vx = Math.abs(n.vx)
          } else if (n.x > width - 5) {
            n.x = width - 5
            n.vx = -Math.abs(n.vx)
          }

          if (n.y < 5) {
            n.y = 5
            n.vy = Math.abs(n.vy)
          } else if (n.y > height - 5) {
            n.y = height - 5
            n.vy = -Math.abs(n.vy)
          }
        }
      }

      // 2. Draw connecting lines between nodes
      ctx.lineWidth = 0.6
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        for (let j = i + 1; j < nodes.length; j++) {
          const bNode = nodes[j]
          const dx = bNode.x - a.x
          const dy = bNode.y - a.y
          const dSq = dx * dx + dy * dy

          if (dSq < maxDistSq) {
            const dist = Math.sqrt(dSq)
            const alpha = (1 - dist / maxDist) * lineBaseAlpha
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(bNode.x, bNode.y)
            ctx.stroke()
          }
        }
      }

      // 3. Draw subtle connections near mouse cursor
      if (mouse.active && !prefersReducedMotion) {
        ctx.lineWidth = 0.6
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i]
          if (n.connectedToMouse > 0.05) {
            const factor = n.connectedToMouse
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${factor * (isCustom ? 0.16 : 0.11)})`
            ctx.beginPath()
            ctx.moveTo(n.x, n.y)
            ctx.lineTo(mouse.x, mouse.y)
            ctx.stroke()
          }
        }
      }

      // 4. Draw minimal nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        const factor = n.connectedToMouse

        const currentRadius = n.radius + factor * 0.4
        const currentAlpha = Math.min(0.45, nodeBaseAlpha + factor * 0.12)

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${currentAlpha})`
        ctx.beginPath()
        ctx.arc(n.x, n.y, currentRadius, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!document.hidden && !prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(render)
      }
    }

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        lastTime = performance.now()
        animationFrameId = requestAnimationFrame(render)
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    animationFrameId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full select-none"
    />
  )
}
