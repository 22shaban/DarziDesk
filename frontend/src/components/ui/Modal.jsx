import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

export function Modal({ open, onClose, title, subtitle, children, width = 'w-[480px]' }) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55"
          />
          <motion.div
            initial={{ x: 480 }}
            animate={{ x: 0 }}
            exit={{ x: 480 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className={`relative z-10 ${width} max-w-full h-screen flex flex-col border-l-[1.5px] border-[var(--dd-border-strong)] bg-[var(--dd-surface)] text-[var(--dd-ink)] overflow-y-auto`}
          >
            <div className="flex items-start justify-between px-5 py-4 border-b-[1.5px] border-[var(--dd-border)] shrink-0">
              <div>
                <h2 className="text-[15.5px] font-bold tracking-tight">{title}</h2>
                {subtitle && (
                  <p className="text-[12px] font-medium text-[var(--dd-muted)] mt-0.5">
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="p-1.5 rounded-[8px] border-[1.5px] border-transparent hover:border-[var(--dd-border-strong)] hover:bg-[var(--dd-tint)] text-[var(--dd-muted)] hover:text-[var(--dd-ink)] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 flex flex-col justify-between">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
