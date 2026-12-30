import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react'
import { useStore } from '@/context/StoreContext'

export function ToastContainer() {
  const { toasts, dismissToast } = useStore()

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center justify-between gap-3 rounded-[12px] border border-[#E8E6E0] bg-[#25352B] px-4 py-3 text-sm text-white shadow-lg"
        >
          <div className="flex items-center gap-2.5">
            {toast.type === 'success' && <CheckCircle2 className="h-4 w-4 text-[#A7C4A0] shrink-0" />}
            {toast.type === 'info' && <Info className="h-4 w-4 text-[#E9E1D4] shrink-0" />}
            {toast.type === 'error' && <AlertCircle className="h-4 w-4 text-[#F3A69E] shrink-0" />}
            <span className="leading-snug">{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-white/70 hover:text-white cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  )
}
