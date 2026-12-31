export default function BrandMark({ className = "" }: { className?: string }) {
  return <span className={`brand-mark ${className}`} aria-hidden="true">
    <svg viewBox="0 0 36 36" fill="none">
      <path d="M8 10.5 19 5l9 4.5-11 5.6-9-4.6Z" fill="#E7E3FF" />
      <path d="M8 15.3 17 20l11-5.6v5.1L17 25 8 20.4v-5.1Z" fill="#A799FF" />
      <path d="M8 25.1 17 29.8l11-5.6v-4.7L17 25 8 20.4v4.7Z" fill="#78E5D0" />
    </svg>
  </span>;
}
