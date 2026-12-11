import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { projects } from '../data/projects'
import { useTheme } from '../context/ThemeContext'

function getWrappedOffset(index: number, activeIndex: number, total: number): number {
  let diff = index - activeIndex
  if (diff > total / 2) diff -= total
  if (diff < -total / 2) diff += total
  return diff
}

export default function ProjectShowcaseCarousel() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false,
  )
  const { theme, isCustomAccent } = useTheme()
  const isLight = theme === 'light'

  const total = projects.length

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const next = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total)
  }, [total])

  const prev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total)
  }, [total])

  // Auto-advance smoothly every 3 seconds
  useEffect(() => {
    if (isPaused || total <= 1) return
    const timer = window.setInterval(next, 3000)
    return () => window.clearInterval(timer)
  }, [isPaused, next, total, activeIndex])

  const stepX = isMobile ? 135 : 240

  return (
    <section
      className="mt-20 sm:mt-28 pt-10 border-t border-[var(--border-subtle)]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Centered Header */}
      <div className="mx-auto max-w-xl text-center">
        <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-[var(--text-muted)]">
          PROJECTS
        </span>
        <h2
          style={
            isCustomAccent
              ? {
                  color: 'var(--accent-color)',
                  textShadow: '0 0 30px rgba(var(--accent-rgb), 0.35)',
                }
              : undefined
          }
          className="mt-2 font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]"
        >
          Selected Works
        </h2>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
          A glimpse into the web platforms, institutional systems, and UI/UX prototypes I&apos;ve built and shipped.
        </p>
      </div>

      {/* Overlapping Coverflow Carousel */}
      <div className="relative mt-8 h-[260px] sm:h-[350px] w-full overflow-hidden select-none">
        <div className="relative flex h-full w-full items-center justify-center">
          {projects.map((project, idx) => {
            const offset = getWrappedOffset(idx, activeIndex, total)
            const absOffset = Math.abs(offset)

            if (absOffset > 2) return null

            const isCenter = offset === 0
            const scale = isCenter ? 1 : absOffset === 1 ? 0.84 : 0.68
            const x = offset * stepX
            const zIndex = 30 - absOffset * 10
            const opacity = isCenter ? 1 : absOffset === 1 ? 0.85 : 0.5

            return (
              <motion.div
                key={project.title}
                initial={false}
                animate={{
                  x,
                  scale,
                  opacity,
                  zIndex,
                }}
                transition={{
                  duration: 0.65,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => {
                  if (!isCenter) setActiveIndex(idx)
                }}
                style={{ zIndex }}
                className={`absolute h-[220px] w-[300px] sm:h-[320px] sm:w-[490px] overflow-hidden rounded-lg border bg-zinc-950 ${
                  isLight ? 'shadow-none' : 'shadow-2xl'
                } ${
                  isCenter
                    ? isLight
                      ? 'border-black/15 cursor-default'
                      : 'border-white/25 cursor-default'
                    : isLight
                      ? 'border-black/10 cursor-pointer'
                      : 'border-white/10 cursor-pointer'
                }`}
              >
                <img
                  src={project.images[0]}
                  alt={project.title}
                  loading="lazy"
                  className="h-full w-full object-cover object-top pointer-events-none"
                />

                {/* Subtle bottom glass caption on the active center card */}
                <div
                  className={`absolute inset-x-0 bottom-0 border-t border-white/15 bg-black/55 px-4 py-3 backdrop-blur-md transition-opacity duration-500 ${
                    isCenter ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-[13px] font-semibold text-white">
                      {project.title}
                    </span>
                    <Link
                      to="/projects"
                      className="shrink-0 font-mono text-[10.5px] text-zinc-300 hover:text-white transition-colors"
                    >
                      Explore →
                    </Link>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Circular Prev / Next Controls */}
      <div className="mt-2 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous project"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-all hover:scale-105 hover:bg-[var(--bg-pill)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next project"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-all hover:scale-105 hover:bg-[var(--bg-pill)] cursor-pointer"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  )
}
