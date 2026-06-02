import type { Rating } from '../db/database'

interface Props {
  onRate: (rating: Rating) => void
  disabled?: boolean
}

const RATINGS: { rating: Rating; label: string; icon: string; color: string; borderColor: string; bgColor: string }[] = [
  { rating: 0, label: '完全忘了', icon: '🔴', color: '#e74c3c', borderColor: '#c0392b', bgColor: '#2d132c' },
  { rating: 1, label: '有点印象', icon: '🟠', color: '#e67e22', borderColor: '#e67e22', bgColor: '#1a1a2e' },
  { rating: 2, label: '想起来了', icon: '🟢', color: '#2ecc71', borderColor: '#27ae60', bgColor: '#1a2e1a' },
  { rating: 3, label: '太简单了', icon: '🔵', color: '#3498db', borderColor: '#3498db', bgColor: '#0f3460' },
]

export default function RatingButtons({ onRate, disabled }: Props) {
  return (
    <div className="flex flex-col gap-3 w-full max-w-sm mx-auto mt-6">
      <div className="text-center text-gray-500 text-sm mb-1">你记得怎么样？</div>
      {RATINGS.map(r => (
        <button
          key={r.rating}
          onClick={() => onRate(r.rating)}
          disabled={disabled}
          className="rounded-xl py-3 font-bold text-sm transition-opacity hover:opacity-80 disabled:opacity-50"
          style={{ backgroundColor: r.bgColor, border: `1px solid ${r.borderColor}`, color: r.color }}
        >
          {r.icon} {r.label}
        </button>
      ))}
    </div>
  )
}
