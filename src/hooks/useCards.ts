import { useEffect, useState, useCallback } from 'react'
import { getCardsByDeck, saveCard, deleteCard, type Card } from '../db/database'

export function useCards(deckId: string) {
  const [cards, setCards] = useState<Card[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const data = await getCardsByDeck(deckId)
    setCards(data)
    setLoading(false)
  }, [deckId])

  useEffect(() => { refresh() }, [refresh])

  const addCard = useCallback(async (card: Omit<Card, 'id' | 'createdAt'>) => {
    await saveCard({ ...card, deckId })
    await refresh()
  }, [deckId, refresh])

  const updateCard = useCallback(async (card: Card) => {
    await saveCard(card)
    await refresh()
  }, [refresh])

  const removeCard = useCallback(async (id: string) => {
    await deleteCard(id)
    await refresh()
  }, [refresh])

  return { cards, loading, refresh, addCard, updateCard, removeCard }
}
