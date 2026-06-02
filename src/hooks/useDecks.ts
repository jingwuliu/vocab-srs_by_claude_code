import { useEffect, useState, useCallback } from 'react'
import { getAllDecks, createDeck, deleteDeck, seedIfEmpty, type Deck } from '../db/database'

export function useDecks() {
  const [decks, setDecks] = useState<(Deck & { cardCount: number; dueCount: number })[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    await seedIfEmpty()
    const data = await getAllDecks()
    setDecks(data)
    setLoading(false)
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const addDeck = useCallback(async (name: string, icon: string) => {
    await createDeck(name, icon)
    await refresh()
  }, [refresh])

  const removeDeck = useCallback(async (id: string) => {
    await deleteDeck(id)
    await refresh()
  }, [refresh])

  return { decks, loading, refresh, addDeck, removeDeck }
}
