export default function StatusBadge({ status }) {
  const s = status?.toLowerCase()
  return (
    <span className={`tag ${s}`}>
      <span className={`dot ${s}`} />
      {status}
    </span>
  )
}
