import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

export function Modal({ open, onClose, title, subtitle, children, width = 'max-w-[560px]' }) {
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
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
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className={`relative z-10 w-full ${width} max-h-[90vh] flex flex-col rounded-[16px] border-[1.5px] border-[var(--dd-border-strong)] bg-[var(--dd-surface)] text-[var(--dd-ink)] shadow-[4px_4px_0px_#18181B] dark:shadow-[4px_4px_0px_#FAFAFA] overflow-hidden`}
          >
            <div className="flex items-start justify-between px-5 py-4 border-b-[1.5px] border-[var(--dd-border)] shrink-0">
              <div>
                <h2 className="text-[16px] font-extrabold tracking-tight">{title}</h2>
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
            <div className="flex-1 overflow-y-auto flex flex-col justify-between">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
