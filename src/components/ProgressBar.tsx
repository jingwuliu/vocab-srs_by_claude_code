interface Props {
  value: number
  className?: string
}

export default function ProgressBar({ value, className }: Props) {
  return (
    <div className={`w-full bg-[#16213e] rounded-full h-2 ${className ?? ''}`}>
      <div
        className="bg-[#e94560] h-2 rounded-full transition-all duration-300"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}
