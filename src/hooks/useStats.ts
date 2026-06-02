import { useEffect, useState, useCallback } from 'react'
import { db, type Review } from '../db/database'

export interface DeckProgress {
  deckId: string
  deckName: string
  deckIcon: string
  totalCards: number
  masteredCards: number
  percentage: number
}

export interface DailyVolume {
  day: string
  count: number
}

export function useStats() {
  const [totalCards, setTotalCards] = useState(0)
  const [masteredCards, setMasteredCards] = useState(0)
  const [streakDays, setStreakDays] = useState(0)
  const [dailyVolumes, setDailyVolumes] = useState<DailyVolume[]>([])
  const [deckProgress, setDeckProgress] = useState<DeckProgress[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    // Total cards
    const cards = await db.cards.toArray()
    setTotalCards(cards.length)

    // Mastered cards
    const reviews = await db.reviews.toArray()
    const cardReviewMap = new Map<string, Review[]>()
    for (const r of reviews) {
      const list = cardReviewMap.get(r.cardId) || []
      list.push(r)
      cardReviewMap.set(r.cardId, list)
    }

    const now = Date.now()
    let mastered = 0
    for (const cardId of cardReviewMap.keys()) {
      const revs = cardReviewMap.get(cardId)!
      const hasBothDirections = revs.some(r => r.direction === 'en-zh') && revs.some(r => r.direction === 'zh-en')
      const allFuture = revs.every(r => r.nextReviewAt > now && r.repetitions >= 3)
      if (hasBothDirections && allFuture) mastered++
    }
    setMasteredCards(mastered)

    // Streak
    const reviewDates = reviews.map(r => {
      const d = new Date(r.reviewedAt)
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    })
    const uniqueDates = [...new Set(reviewDates)].sort().reverse()
    let streak = 0
    const today = new Date()
    for (let i = 0; i < 365; i++) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      if (uniqueDates.includes(dateStr)) streak++
      else break
    }
    setStreakDays(streak)

    // Daily volumes — last 7 days
    const volumes: DailyVolume[] = []
    const dayNames = ['日', '一', '二', '三', '四', '五', '六']
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      const count = reviews.filter(r => {
        const rd = new Date(r.reviewedAt)
        return `${rd.getFullYear()}-${String(rd.getMonth() + 1).padStart(2, '0')}-${String(rd.getDate()).padStart(2, '0')}` === dateStr
      }).length
      volumes.push({ day: dayNames[d.getDay()], count })
    }
    setDailyVolumes(volumes)

    // Deck progress
    const decks = await db.decks.toArray()
    const progress: DeckProgress[] = []
    for (const deck of decks) {
      const deckCards = await db.cards.where('deckId').equals(deck.id).toArray()
      const deckCardIds = new Set(deckCards.map(c => c.id))
      let deckMastered = 0
      for (const cardId of deckCardIds) {
        const revs = cardReviewMap.get(cardId) || []
        const hasBoth = revs.some(r => r.direction === 'en-zh') && revs.some(r => r.direction === 'zh-en')
        const allFuture = revs.every(r => r.nextReviewAt > now && r.repetitions >= 3)
        if (hasBoth && allFuture) deckMastered++
      }
      progress.push({
        deckId: deck.id,
        deckName: deck.name,
        deckIcon: deck.icon,
        totalCards: deckCards.length,
        masteredCards: deckMastered,
        percentage: deckCards.length > 0 ? Math.round((deckMastered / deckCards.length) * 100) : 0,
      })
    }
    setDeckProgress(progress)

    setLoading(false)
  }, [])

  useEffect(() => { refresh() }, [refresh])

  return { totalCards, masteredCards, streakDays, dailyVolumes, deckProgress, loading }
}
