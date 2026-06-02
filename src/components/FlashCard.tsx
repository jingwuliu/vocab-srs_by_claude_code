import type { Card, ReviewDirection } from '../db/database'

interface Props {
  card: Card
  direction: ReviewDirection
  flipped: boolean
  onFlip: () => void
}

export default function FlashCard({ card, direction, flipped, onFlip }: Props) {
  const isEnToZh = direction === 'en-zh'

  return (
    <div
      onClick={onFlip}
      className="bg-[#16213e] rounded-2xl p-8 max-w-sm w-full mx-auto cursor-pointer min-h-[220px] flex flex-col items-center justify-center text-center transition-all duration-300"
    >
      {/* Direction badge */}
      <span className={`text-xs px-3 py-1 rounded-full mb-6 ${
        isEnToZh ? 'bg-[#0f3460] text-[#3498db]' : 'bg-[#2d132c] text-[#e94560]'
      }`}>
        {isEnToZh ? '📖 英 → 中' : '🗣️ 中 → 英'}
      </span>

      {!flipped ? (
        /* Front side */
        <div>
          <div className="font-bold text-3xl mb-2">
            {isEnToZh ? card.word : card.meaning}
          </div>
          <div className="text-gray-500 text-sm mt-4">点击卡片翻转</div>
        </div>
      ) : (
        /* Back side — full info */
        <div>
          <div className="text-2xl font-bold mb-2">{card.word}</div>
          {card.phonetic && <div className="text-gray-400 text-sm mb-2">{card.phonetic}</div>}
          <div className="text-xl text-[#4ecca3] mb-4">{card.meaning}</div>
          {card.image && (
            <img src={card.image} alt={card.word} className="max-h-32 rounded-lg mb-4 mx-auto" />
          )}
          {card.example && (
            <>
              <div className="border-t border-gray-700 pt-3 mt-2">
                <div className="text-gray-300 text-sm">{card.example}</div>
                {card.exampleTranslation && (
                  <div className="text-gray-500 text-xs mt-1">{card.exampleTranslation}</div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
