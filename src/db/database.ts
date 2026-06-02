import Dexie, { type Table } from 'dexie'
import { v4 as uuid } from 'uuid'

export interface Deck {
  id: string
  name: string
  icon: string
  createdAt: number
}

export type PartOfSpeech = 'noun' | 'verb' | 'adjective' | 'adverb' | 'phrase'
export type Difficulty = 'basic' | 'common' | 'advanced'
export type ReviewDirection = 'en-zh' | 'zh-en'
export type Rating = 0 | 1 | 2 | 3

export interface Card {
  id: string
  deckId: string
  word: string
  phonetic?: string
  partOfSpeech?: PartOfSpeech
  difficulty?: Difficulty
  meaning: string
  image?: string
  example?: string
  exampleTranslation?: string
  createdAt: number
}

export interface Review {
  id: string
  cardId: string
  direction: ReviewDirection
  rating: Rating
  reviewedAt: number
  nextReviewAt: number
  interval: number
  easeFactor: number
  repetitions: number
}

class VocabDatabase extends Dexie {
  decks!: Table<Deck, string>
  cards!: Table<Card, string>
  reviews!: Table<Review, string>

  constructor() {
    super('VocabSRS')
    this.version(1).stores({
      decks: 'id, createdAt',
      cards: 'id, deckId, createdAt',
      reviews: 'id, cardId, direction, nextReviewAt',
    })
  }
}

export const db = new VocabDatabase()

// ── Seed Helpers ──

const DEFAULT_DECKS: Omit<Deck, 'id' | 'createdAt'>[] = [
  { name: '日常饮食', icon: '🍔' },
  { name: '出行交通', icon: '🚇' },
  { name: '租房住房', icon: '🏠' },
  { name: '银行办事', icon: '🏦' },
  { name: '社交寒暄', icon: '👋' },
]

export async function seedIfEmpty() {
  const count = await db.decks.count()
  if (count > 0) return

  const now = Date.now()
  for (const d of DEFAULT_DECKS) {
    await db.decks.add({ id: uuid(), ...d, createdAt: now })
  }
}

// ── CRUD Helpers ──

export async function getAllDecks(): Promise<(Deck & { cardCount: number; dueCount: number })[]> {
  const decks = await db.decks.orderBy('createdAt').toArray()
  const now = Date.now()
  const result: (Deck & { cardCount: number; dueCount: number })[] = []

  for (const deck of decks) {
    const cards = await db.cards.where('deckId').equals(deck.id).toArray()
    const cardIds = cards.map(c => c.id)
    const dueCount = cardIds.length > 0
      ? await db.reviews.where('nextReviewAt').belowOrEqual(now).filter(r => cardIds.includes(r.cardId)).count()
      : 0
    result.push({ ...deck, cardCount: cards.length, dueCount })
  }
  return result
}

export async function getDeckById(id: string): Promise<Deck | undefined> {
  return db.decks.get(id)
}

export async function createDeck(name: string, icon: string): Promise<Deck> {
  const deck: Deck = { id: uuid(), name, icon, createdAt: Date.now() }
  await db.decks.add(deck)
  return deck
}

export async function deleteDeck(id: string) {
  const cardIds = (await db.cards.where('deckId').equals(id).toArray()).map(c => c.id)
  if (cardIds.length > 0) {
    await db.reviews.where('cardId').anyOf(cardIds).delete()
  }
  await db.cards.where('deckId').equals(id).delete()
  await db.decks.delete(id)
}

export async function getCardsByDeck(deckId: string): Promise<Card[]> {
  return db.cards.where('deckId').equals(deckId).toArray()
}

export async function getCardById(id: string): Promise<Card | undefined> {
  return db.cards.get(id)
}

export async function saveCard(card: Omit<Card, 'id' | 'createdAt'> & { id?: string; createdAt?: number }): Promise<Card> {
  if (card.id) {
    await db.cards.update(card.id, card)
    return (await db.cards.get(card.id))!
  }
  const newCard: Card = {
    id: uuid(),
    ...card,
    createdAt: card.createdAt ?? Date.now(),
  }
  await db.cards.add(newCard)
  return newCard
}

export async function deleteCard(id: string) {
  await db.reviews.where('cardId').equals(id).delete()
  await db.cards.delete(id)
}

export async function getDueReviews(deckId?: string): Promise<(Review & { card: Card })[]> {
  const now = Date.now()
  const dueReviews = await db.reviews.where('nextReviewAt').belowOrEqual(now).toArray()
  const cards = await db.cards.toArray()
  const cardMap = new Map(cards.map(c => [c.id, c]))

  const result = dueReviews
    .filter(r => cardMap.has(r.cardId))
    .map(r => ({ ...r, card: cardMap.get(r.cardId)! }))

  if (deckId) {
    return result.filter(r => r.card.deckId === deckId)
  }
  return result
}

export async function saveReview(review: Omit<Review, 'id'> & { id?: string }): Promise<Review> {
  if (review.id) {
    await db.reviews.update(review.id, review)
    return (await db.reviews.get(review.id))!
  }
  const newReview: Review = {
    id: uuid(),
    ...review,
  }
  await db.reviews.add(newReview)
  return newReview
}

export async function getReviewForCard(cardId: string, direction: ReviewDirection): Promise<Review | undefined> {
  return db.reviews.where({ cardId, direction }).first()
}
