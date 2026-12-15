import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

export function Modal({ open, onClose, title, subtitle, children }) {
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
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#203228]/55 backdrop-blur-xs"
          />
          <motion.div
            initial={{ x: 480 }}
            animate={{ x: 0 }}
            exit={{ x: 480 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="relative z-10 w-[480px] max-w-full h-screen flex flex-col border-l border-[#203228]/25 dark:border-[#F7E4E8]/20 bg-white dark:bg-[#192720] text-[#203228] dark:text-[#F7E4E8] overflow-y-auto"
          >
            <div className="flex items-start justify-between px-6 py-5 border-b border-[#203228]/20 dark:border-[#F7E4E8]/15 shrink-0">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight">{title}</h2>
                {subtitle && <p className="text-xs opacity-65 mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="p-1.5 rounded-[2px] border border-transparent hover:border-[#203228]/30 dark:hover:border-[#F7E4E8]/30 opacity-70 hover:opacity-100 transition-colors"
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
