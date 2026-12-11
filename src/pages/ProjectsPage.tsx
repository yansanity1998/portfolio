import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'
import { FaGithub } from 'react-icons/fa'
import { projects } from '../data/projects'
import type { Project } from '../types'
import { useTheme } from '../context/ThemeContext'

const TECH_BADGE_STYLES: Record<string, string> = {
  React: 'border-sky-400/25 bg-sky-500/15 text-sky-200',
  NextJS: 'border-white/20 bg-white/10 text-zinc-100',
  TSX: 'border-blue-400/25 bg-blue-500/15 text-blue-200',
  JSX: 'border-amber-400/25 bg-amber-500/15 text-amber-200',
  JavaScript: 'border-amber-400/25 bg-amber-500/15 text-amber-200',
  Laravel: 'border-rose-400/25 bg-rose-500/15 text-rose-200',
  'Laravel Blade': 'border-rose-400/25 bg-rose-500/15 text-rose-200',
  PHP: 'border-indigo-400/25 bg-indigo-500/15 text-indigo-200',
  MySQL: 'border-orange-400/25 bg-orange-500/15 text-orange-200',
  NodeJS: 'border-emerald-400/25 bg-emerald-500/15 text-emerald-200',
  Supabase: 'border-emerald-400/25 bg-emerald-500/15 text-emerald-200',
  Tailwind: 'border-cyan-400/25 bg-cyan-500/15 text-cyan-200',
  Figma: 'border-violet-400/25 bg-violet-500/15 text-violet-200',
}

export default function ProjectsPage() {
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  const [imageIndex, setImageIndex] = useState(0)
  const { isCustomAccent } = useTheme()

  const openModal = (project: Project, startIdx = 0) => {
    setActiveProject(project)
    setImageIndex(startIdx)
  }

  useEffect(() => {
    if (!activeProject) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null)
      else if (e.key === 'ArrowRight') {
        setImageIndex((i) => (i + 1) % activeProject.images.length)
      } else if (e.key === 'ArrowLeft') {
        setImageIndex((i) => (i - 1 + activeProject.images.length) % activeProject.images.length)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [activeProject])

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="mx-auto max-w-[920px] px-6 py-12 sm:px-10 md:py-16"
    >
      {/* Header */}
      <header className="max-w-2xl">
        <h1
          style={
            isCustomAccent
              ? {
                  color: 'var(--accent-color)',
                  textShadow: '0 0 35px rgba(var(--accent-rgb), 0.35)',
                }
              : undefined
          }
          className="font-mono text-3xl font-semibold tracking-tight text-[var(--text-primary)] transition-colors"
        >
          Projects
        </h1>
        <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
          A collection of digital experiences combining robust backends with immersive frontends — spanning web platforms, institutional systems, and UI/UX prototypes.
        </p>
      </header>

      {/* Modern 2-Column Card Grid */}
      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
        {projects.map((project) => {
          const firstParagraph = project.description.split('\n\n')[0]
          const visibleTech = project.techStack.slice(0, 4)
          const remainingTech = project.techStack.length - visibleTech.length

          return (
            <article
              key={project.title}
              onClick={() => openModal(project, 0)}
              className="group relative flex h-[350px] sm:h-[370px] flex-col justify-end overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-zinc-950 transition-all duration-500 ease-out hover:scale-[1.02] hover:border-[var(--border-strong)] hover:shadow-xl cursor-pointer"
            >
              {/* Full-bleed background image — upper area stays completely unobstructed */}
              <img
                src={project.images[0]}
                alt={project.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-top pointer-events-none"
              />

              {/* Bottom frosted glass panel */}
              <div className="relative z-10 mt-auto w-full border-t border-white/15 bg-black/55 p-4 sm:p-5 backdrop-blur-md">
                <h2 className="font-mono text-[17px] font-semibold tracking-tight text-white line-clamp-1 transition-colors group-hover:text-[var(--accent-color)]">
                  {project.title}
                </h2>
                <p className="mt-1 line-clamp-2 text-justify text-[12.5px] leading-relaxed text-zinc-200/90">
                  {firstParagraph}
                </p>

                {/* Single-line color-coded tech stack badges */}
                <div className="mt-3 flex flex-nowrap items-center gap-1.5 overflow-hidden">
                  {visibleTech.map((tech) => (
                    <span
                      key={tech}
                      className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-[2px] font-mono text-[9.5px] tracking-wider uppercase backdrop-blur-xs ${
                        TECH_BADGE_STYLES[tech] ??
                        'border-white/15 bg-white/10 text-zinc-200'
                      }`}
                    >
                      {tech}
                    </span>
                  ))}
                  {remainingTech > 0 && (
                    <span className="shrink-0 whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-1.5 py-[2px] font-mono text-[9.5px] text-zinc-200 backdrop-blur-xs">
                      +{remainingTech}
                    </span>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {/* Full Case Study & Screenshots Lightbox Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeProject && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveProject(null)}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 sm:p-6 md:p-8 backdrop-blur-md"
              >
                <motion.div
                  initial={{ scale: 0.96, opacity: 0, y: 12 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.96, opacity: 0, y: 12 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative flex h-[78vh] sm:h-[82vh] md:h-[620px] max-h-[calc(100dvh-3.5rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-zinc-950 md:flex-row shadow-2xl my-auto"
                >
                  {/* Full-Screen Background Image */}
                  <img
                    src={activeProject.images[imageIndex]}
                    alt={`${activeProject.title} preview ${imageIndex + 1}`}
                    className="absolute inset-0 h-full w-full object-cover object-top pointer-events-none"
                  />

                  {/* Left Unobstructed Image Controls Area */}
                  <div className="relative flex-1 min-h-0">
                    {activeProject.images.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setImageIndex(
                              (i) =>
                                (i - 1 + activeProject.images.length) %
                                activeProject.images.length,
                            )
                          }
                          aria-label="Previous image"
                          className="absolute left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md hover:bg-white hover:text-black transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setImageIndex((i) => (i + 1) % activeProject.images.length)
                          }
                          aria-label="Next image"
                          className="absolute right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md hover:bg-white hover:text-black transition-colors cursor-pointer"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-black/55 px-3.5 py-1 font-mono text-[11px] text-white backdrop-blur-md">
                          {imageIndex + 1} / {activeProject.images.length}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Right Frosted Glass Details Panel */}
                  <div className="relative z-10 flex w-full max-h-[58dvh] shrink-0 flex-col overflow-y-auto overscroll-contain border-t border-white/15 bg-black/60 p-5 sm:p-7 md:h-full md:max-h-full md:w-[46%] md:border-t-0 md:border-l md:p-8 backdrop-blur-xl">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-300/80">
                          {activeProject.role}
                        </span>
                        <h2 className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-white">
                          {activeProject.title}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveProject(null)}
                        aria-label="Close modal"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/40 text-zinc-200 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {activeProject.techStack.map((tech) => (
                        <span
                          key={tech}
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] tracking-wider uppercase backdrop-blur-xs ${
                            TECH_BADGE_STYLES[tech] ??
                            'border-white/15 bg-white/10 text-zinc-200'
                          }`}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 space-y-3 text-justify text-[13.5px] leading-relaxed text-zinc-200">
                      {activeProject.description.split('\n\n').map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>

                    <div className="mt-auto flex flex-wrap gap-2.5 pt-6">
                      {activeProject.demo !== '#' && (
                        <a
                          href={
                            /^https?:\/\//.test(activeProject.demo)
                              ? activeProject.demo
                              : `https://${activeProject.demo}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 font-mono text-[12px] font-medium text-zinc-950 hover:bg-zinc-200 transition-colors"
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {activeProject.github !== '#' && (
                        <a
                          href={activeProject.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-black/40 px-4 py-2 font-mono text-[12px] text-white hover:bg-white/15 transition-colors"
                        >
                          <FaGithub className="h-3.5 w-3.5" />
                          <span>GitHub Repo</span>
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </motion.div>
  )
}
