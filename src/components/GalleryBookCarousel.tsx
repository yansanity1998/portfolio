import { useState, useEffect, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react'
import { galleryImages } from '../data/gallery'
import { useTheme } from '../context/ThemeContext'

export default function GalleryBookCarousel() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [flipState, setFlipState] = useState<{
    from: number
    to: number
    dir: 1 | -1
    key: number
  } | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false,
  )
  const flipKeyRef = useRef(0)
  const { theme, isCustomAccent } = useTheme()
  const isLight = theme === 'light'

  const total = galleryImages.length

  // Preload & decode all gallery images on mount so flips never stutter
  useEffect(() => {
    galleryImages.forEach(({ url }) => {
      const img = new Image()
      img.src = url
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {})
      }
    })
  }, [])

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const goTo = useCallback(
    (targetIndex: number, dir: 1 | -1) => {
      if (total <= 1 || targetIndex === activeIndex) return
      flipKeyRef.current += 1
      setFlipState({
        from: activeIndex,
        to: targetIndex,
        dir,
        key: flipKeyRef.current,
      })
      setActiveIndex(targetIndex)
    },
    [activeIndex, total],
  )

  const next = useCallback(() => {
    if (activeIndex < total - 1) {
      goTo(activeIndex + 1, 1)
    } else {
      goTo(0, -1)
    }
  }, [activeIndex, goTo, total])

  const prev = useCallback(() => {
    if (activeIndex > 0) {
      goTo(activeIndex - 1, -1)
    } else {
      goTo(total - 1, 1)
    }
  }, [activeIndex, goTo, total])

  // Auto-flip every 2.2 seconds
  useEffect(() => {
    if (isPaused || total <= 1) return
    const timer = window.setInterval(next, 2200)
    return () => window.clearInterval(timer)
  }, [isPaused, next, total])

  const maxStack = isMobile ? 3 : 6
  const fanStep = isMobile ? 9 : 18

  const isFlippingForward = flipState?.dir === 1
  const isFlippingBackward = flipState?.dir === -1
  const leftBaseIndex = isFlippingForward ? flipState.from : activeIndex
  const rightBaseIndex = isFlippingBackward ? flipState.from : activeIndex

  const leftPhoto = galleryImages[leftBaseIndex]
  const rightPhoto = galleryImages[rightBaseIndex]

  const leftCount = Math.min(activeIndex, maxStack)
  const rightCount = Math.min(total - 1 - activeIndex, maxStack)

  return (
    <section className="mt-20 sm:mt-24 pt-12 pb-6 border-t border-[var(--border-subtle)]">
      {/* Centered Header */}
      <div className="mx-auto max-w-xl text-center">
        <h2
          style={
            isCustomAccent
              ? {
                  color: 'var(--accent-color)',
                  textShadow: '0 0 30px rgba(var(--accent-rgb), 0.35)',
                }
              : undefined
          }
          className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]"
        >
          Gallery
        </h2>
        <div className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--text-muted)]">
          <BookOpen className="h-3.5 w-3.5" />
          <span>{total} Photos</span>
        </div>
      </div>

      {/* 3D Open-Book Stage */}
      <div className="relative mt-8 flex h-[220px] sm:h-[360px] md:h-[420px] lg:h-[460px] w-full items-center justify-center overflow-hidden select-none">
        <div className="relative h-[175px] w-[240px] sm:h-[300px] sm:w-[450px] md:h-[360px] md:w-[560px] lg:h-[400px] lg:w-[640px]">
          {/* Left Stack: Previous Pages */}
          {Array.from({ length: leftCount }).map((_, idx) => {
            const depth = leftCount - idx
            const imgIndex = activeIndex - depth
            const photo = galleryImages[imgIndex]
            const offsetX = -depth * fanStep
            const scale = 1 - depth * 0.032

            return (
              <div
                key={`left-stack-${imgIndex}`}
                onClick={() => goTo(imgIndex, -1)}
                style={{
                  transformOrigin: 'right center',
                  transform: `perspective(1200px) translate3d(${offsetX}px, 0, 0) rotateY(8deg) scale(${scale})`,
                  zIndex: 20 - depth,
                  contain: 'layout style paint',
                }}
                className="absolute left-0 top-0 h-full w-1/2 overflow-hidden border border-black/20 bg-[#f4f1ea] p-1 pr-0.5 cursor-pointer"
              >
                <div className="relative h-full w-full overflow-hidden">
                  <img
                    src={photo.url}
                    alt={photo.name}
                    decoding="async"
                    className="h-full w-[200%] max-w-none object-cover pointer-events-none"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-black/20" />
                </div>
              </div>
            )
          })}

          {/* Right Stack: Upcoming Pages */}
          {Array.from({ length: rightCount }).map((_, idx) => {
            const depth = rightCount - idx
            const imgIndex = activeIndex + depth
            const photo = galleryImages[imgIndex]
            const offsetX = depth * fanStep
            const scale = 1 - depth * 0.032

            return (
              <div
                key={`right-stack-${imgIndex}`}
                onClick={() => goTo(imgIndex, 1)}
                style={{
                  transformOrigin: 'left center',
                  transform: `perspective(1200px) translate3d(${offsetX}px, 0, 0) rotateY(-8deg) scale(${scale})`,
                  zIndex: 20 - depth,
                  contain: 'layout style paint',
                }}
                className="absolute right-0 top-0 h-full w-1/2 overflow-hidden border border-black/20 bg-[#f4f1ea] p-1 pl-0.5 cursor-pointer"
              >
                <div className="relative h-full w-full overflow-hidden">
                  <img
                    src={photo.url}
                    alt={photo.name}
                    decoding="async"
                    className="h-full w-[200%] max-w-none -translate-x-1/2 object-cover pointer-events-none"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-black/20" />
                </div>
              </div>
            )
          })}

          {/* Active Center Open-Book Spread */}
          <div
            style={{ zIndex: 30, perspective: '1400px' }}
            className={`relative flex h-full w-full ${
              isLight ? '' : 'shadow-[0_18px_40px_rgba(0,0,0,0.55)]'
            }`}
          >
            {/* Left Page */}
            <div
              style={{
                transformOrigin: 'right center',
                transform: 'rotateY(4deg)',
              }}
              className="relative h-full w-1/2 overflow-hidden border border-r-0 border-black/20 bg-[#f4f1ea] p-1 pr-0.5"
            >
              <div className="relative h-full w-full overflow-hidden">
                <img
                  src={leftPhoto.url}
                  alt={leftPhoto.name}
                  decoding="sync"
                  className="h-full w-[200%] max-w-none object-cover pointer-events-none"
                />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-black/35 via-black/10 to-transparent" />
              </div>
            </div>

            {/* Right Page */}
            <div
              style={{
                transformOrigin: 'left center',
                transform: 'rotateY(-4deg)',
              }}
              className="relative h-full w-1/2 overflow-hidden border border-l-0 border-black/20 bg-[#f4f1ea] p-1 pl-0.5"
            >
              <div className="relative h-full w-full overflow-hidden">
                <img
                  src={rightPhoto.url}
                  alt={rightPhoto.name}
                  decoding="sync"
                  className="h-full w-[200%] max-w-none -translate-x-1/2 object-cover pointer-events-none"
                />
                <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black/35 via-black/10 to-transparent" />
              </div>
            </div>

            {/* Center Spine Crease */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-black/25"
            />
          </div>

          {/* GPU-Composited 3D Turning Page Leaf */}
          <div
            style={{ perspective: '1400px', zIndex: 45 }}
            className="pointer-events-none absolute inset-0"
          >
            {flipState && (
              <div
                key={flipState.key}
                onAnimationEnd={() => {
                  setFlipState((curr) =>
                    curr && curr.key === flipState.key ? null : curr,
                  )
                }}
                style={{
                  transformOrigin:
                    flipState.dir === 1 ? 'left center' : 'right center',
                  transformStyle: 'preserve-3d',
                  willChange: 'transform',
                }}
                className={`absolute top-0 h-full w-1/2 ${
                  flipState.dir === 1
                    ? 'right-0 animate-book-flip-forward'
                    : 'left-0 animate-book-flip-backward'
                }`}
              >
                {/* Front Face */}
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  className={`absolute inset-0 overflow-hidden border border-black/20 bg-[#f4f1ea] ${
                    flipState.dir === 1 ? 'p-1 pl-0.5' : 'p-1 pr-0.5'
                  }`}
                >
                  <div className="relative h-full w-full overflow-hidden">
                    <img
                      src={galleryImages[flipState.from].url}
                      alt=""
                      decoding="sync"
                      className={`h-full w-[200%] max-w-none object-cover ${
                        flipState.dir === 1 ? '-translate-x-1/2' : ''
                      }`}
                    />
                    <div
                      className={`absolute inset-y-0 w-8 ${
                        flipState.dir === 1
                          ? 'left-0 bg-gradient-to-r from-black/35 to-transparent'
                          : 'right-0 bg-gradient-to-l from-black/35 to-transparent'
                      }`}
                    />
                  </div>
                </div>

                {/* Back Face */}
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                  className={`absolute inset-0 overflow-hidden border border-black/20 bg-[#f4f1ea] ${
                    flipState.dir === 1 ? 'p-1 pr-0.5' : 'p-1 pl-0.5'
                  }`}
                >
                  <div className="relative h-full w-full overflow-hidden">
                    <img
                      src={galleryImages[flipState.to].url}
                      alt=""
                      decoding="sync"
                      className={`h-full w-[200%] max-w-none object-cover ${
                        flipState.dir === 1 ? '' : '-translate-x-1/2'
                      }`}
                    />
                    <div
                      className={`absolute inset-y-0 w-8 ${
                        flipState.dir === 1
                          ? 'right-0 bg-gradient-to-l from-black/35 to-transparent'
                          : 'left-0 bg-gradient-to-r from-black/35 to-transparent'
                      }`}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Pill & Circular Controls */}
      <div
        className="mt-2 flex items-center justify-center gap-2.5"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <button
          type="button"
          onClick={prev}
          aria-label="Previous photo"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-all hover:scale-105 hover:bg-[var(--bg-pill)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <Link
          to="/gallery"
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 font-mono text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-pill)]"
        >
          <span>View Gallery</span>
          <ArrowRight className="h-3 w-3" />
        </Link>

        <button
          type="button"
          onClick={next}
          aria-label="Next photo"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-all hover:scale-105 hover:bg-[var(--bg-pill)] cursor-pointer"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  )
}
