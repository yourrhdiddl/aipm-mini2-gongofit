export interface ToastItem {
  id: number
  text: string
}

export function ToastRegion({ toasts, lifted }: { toasts: ToastItem[]; lifted?: boolean }) {
  return (
    <div className={`toast-region${lifted ? ' lifted' : ''}`} role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          {t.text}
        </div>
      ))}
    </div>
  )
}
