import { Modal } from '../ui/Modal'

const SHORTCUT_ITEMS = [
  { keys: '⌘K / Ctrl+K', desc: 'Open global command & record search' },
  { keys: 'N', desc: 'Create a new tailoring order' },
  { keys: '1 – 9', desc: 'Jump directly to any workspace module' },
  { keys: '↑ / ↓', desc: 'Navigate order rows & update detail panel' },
  { keys: '?', desc: 'Open or close this keyboard shortcuts guide' },
  { keys: 'Esc', desc: 'Close active dialog, popover, or palette' },
]

export function ShortcutsModal({ open, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Keyboard Shortcuts"
      subtitle="Navigate DarziDesk hands-free from anywhere in the workspace."
      width="max-w-[460px]"
    >
      <div className="p-5 space-y-2">
        {SHORTCUT_ITEMS.map((item) => (
          <div
            key={item.keys}
            className="px-3 py-2.5 rounded-[10px] border border-[var(--dd-border)] bg-[var(--bg-subtle)] flex items-center justify-between gap-4"
          >
            <span className="text-[12.5px] font-medium">{item.desc}</span>
            <kbd className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-[6px] border border-[var(--dd-border)] bg-[var(--bg-surface)] text-[var(--dd-ink)] shrink-0">
              {item.keys}
            </kbd>
          </div>
        ))}
      </div>
    </Modal>
  )
}
