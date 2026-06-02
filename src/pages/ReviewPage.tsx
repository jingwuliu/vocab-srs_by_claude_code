import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useReviews } from '../hooks/useReviews'
import { getReviewForCard, saveReview, type Rating } from '../db/database'
import { computeSM2, initialSM2State } from '../engine/sm2'
import FlashCard from '../components/FlashCard'
import RatingButtons from '../components/RatingButtons'
import ProgressBar from '../components/ProgressBar'

function shuffle<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export default function ReviewPage() {
  const { deckId } = useParams<{ deckId?: string }>()
  const navigate = useNavigate()
  const { items: dueItems, loading } = useReviews(deckId)

  const [sessionItems, setSessionItems] = useState<Array<{ card: typeof dueItems[0]['card']; direction: 'en-zh' | 'zh-en' }>>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [started, setStarted] = useState(false)

  const startSession = () => {
    // Generate bidirectional items for each card
    const items = dueItems.flatMap(item => [
      { card: item.card, direction: 'en-zh' as const },
      { card: item.card, direction: 'zh-en' as const },
    ])
    setSessionItems(shuffle(items))
    setCurrentIndex(0)
    setFlipped(false)
    setStarted(true)
  }

  const handleRate = async (rating: Rating) => {
    const current = sessionItems[currentIndex]
    if (!current) return

    const existingReview = await getReviewForCard(current.card.id, current.direction)
    const prevState = existingReview
      ? { interval: existingReview.interval, easeFactor: existingReview.easeFactor, repetitions: existingReview.repetitions }
      : initialSM2State()

    const result = computeSM2({
      rating,
      previousInterval: prevState.interval,
      previousEaseFactor: prevState.easeFactor,
      previousRepetitions: prevState.repetitions,
    })

    await saveReview({
      id: existingReview?.id,
      cardId: current.card.id,
      direction: current.direction,
      rating,
      reviewedAt: Date.now(),
      ...result,
    })

    if (currentIndex + 1 >= sessionItems.length) {
      // Session complete
      setStarted(false)
    } else {
      setCurrentIndex(i => i + 1)
      setFlipped(false)
    }
  }

  if (!started) {
    return (
      <div className="text-center mt-20">
        <h1 className="text-xl font-bold mb-4">🔄 SRS 复习</h1>
        {loading ? (
          <p className="text-gray-500">加载中...</p>
        ) : (
          <>
            <p className="text-gray-400 mb-6">
              {dueItems.length > 0
                ? `有 ${dueItems.length} 张卡片待复习（含双向共 ${dueItems.length * 2} 次）`
                : '🎉 没有待复习的卡片！'}
            </p>
            {dueItems.length > 0 && (
              <button
                onClick={startSession}
                className="bg-[#e94560] text-white rounded-xl px-8 py-3 font-bold hover:opacity-90"
              >
                开始复习
              </button>
            )}
            <button
              onClick={() => navigate(-1)}
              className="block mx-auto mt-4 text-gray-500 text-sm"
            >
              ← 返回
            </button>
          </>
        )}
      </div>
    )
  }

  // Active review
  const current = sessionItems[currentIndex]
  const progress = (currentIndex / sessionItems.length) * 100

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <button onClick={() => setStarted(false)} className="text-gray-500 text-sm">← 退出</button>
        <span className="text-gray-500 text-sm">{currentIndex + 1} / {sessionItems.length}</span>
      </div>

      <ProgressBar value={progress} className="mb-6" />

      <FlashCard
        card={current.card}
        direction={current.direction}
        flipped={flipped}
        onFlip={() => setFlipped(true)}
      />

      {flipped && (
        <RatingButtons onRate={handleRate} />
      )}
    </div>
  )
}
