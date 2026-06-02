import { useNavigate } from 'react-router-dom'
import type { Deck } from '../db/database'

interface Props {
  deck: Deck & { cardCount: number; dueCount: number }
}

export default function DeckCard({ deck }: Props) {
  const navigate = useNavigate()
  const isMastered = deck.cardCount > 0 && deck.dueCount === 0

  return (
    <div
      onClick={() => navigate(`/review/${deck.id}`)}
      className={`rounded-xl p-4 mb-3 flex justify-between items-center cursor-pointer transition-opacity ${
        isMastered ? 'opacity-40' : 'opacity-100 hover:opacity-80'
      }`}
      style={{ backgroundColor: '#16213e' }}
    >
      <div>
        <div className="font-bold text-base">
          {deck.icon} {deck.name}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          {deck.cardCount} 张卡片
          {deck.dueCount > 0 && (
            <span className="text-[#e94560] ml-2">· 待复习 {deck.dueCount}</span>
          )}
          {isMastered && <span className="text-[#4ecca3] ml-2">· 全部掌握 ✅</span>}
        </div>
      </div>
      <span className="text-[#e94560] text-xl">▶</span>
    </div>
  )
}
