import { useEffect, useState, useCallback } from 'react'
import { getDueReviews, saveReview, type Review, type Card, type Rating } from '../db/database'
import { computeSM2 } from '../engine/sm2'

export type ReviewItem = Review & { card: Card }

export function useReviews(deckId?: string) {
  const [items, setItems] = useState<ReviewItem[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const due = await getDueReviews(deckId)
    setItems(due)
    setLoading(false)
  }, [deckId])

  useEffect(() => { refresh() }, [refresh])

  const submitRating = useCallback(async (item: ReviewItem, rating: Rating) => {
    const sm2Result = computeSM2({
      rating,
      previousInterval: item.interval,
      previousEaseFactor: item.easeFactor,
      previousRepetitions: item.repetitions,
    })
    const { card, ...review } = item
    await saveReview({
      ...review,
      rating,
      reviewedAt: Date.now(),
      ...sm2Result,
    })
    setItems(prev => prev.filter(i => i.id !== item.id))
  }, [])

  return { items, loading, refresh, submitRating }
}
