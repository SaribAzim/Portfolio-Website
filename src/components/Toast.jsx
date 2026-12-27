export default function Toast({ message }) {
  return (
    <div className={`toast ${message ? 'is-on' : ''}`} role="status" aria-live="polite">
      <span className="toast-tick">✓</span> {message}
    </div>
  )
}
