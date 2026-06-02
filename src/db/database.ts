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

  // Seed vocabulary cards if no cards exist yet
  const decks = await db.decks.toArray()
  if (decks.length > 0 && (await db.cards.count()) === 0) {
    const seedCards: Array<{ deckName: string; cards: Array<{ word: string; meaning: string; phonetic?: string; example?: string; exampleTranslation?: string }> }> = [
      {
        deckName: '日常饮食',
        cards: [
          { word: 'avocado', meaning: '牛油果', phonetic: "/ˌævəˈkɑːdoʊ/", example: "I'd like an avocado salad.", exampleTranslation: "我想要一份牛油果沙拉。" },
          { word: 'appetizer', meaning: '开胃菜', phonetic: "/ˈæpɪtaɪzər/", example: "We ordered two appetizers.", exampleTranslation: "我们点了两份开胃菜。" },
          { word: 'receipt', meaning: '收据/小票', phonetic: "/rɪˈsiːt/", example: "Can I have the receipt, please?", exampleTranslation: "请给我收据。" },
          { word: 'leftovers', meaning: '剩菜', phonetic: "/ˈleftoʊvərz/", example: "I'll take the leftovers home.", exampleTranslation: "我把剩菜打包带回家。" },
          { word: 'tip', meaning: '小费', example: "How much should I tip?", exampleTranslation: "我该给多少小费？" },
        ],
      },
      {
        deckName: '出行交通',
        cards: [
          { word: 'transfer', meaning: '换乘', phonetic: "/trænsˈfɜːr/", example: "You need to transfer at the next station.", exampleTranslation: "你需要在下一站换乘。" },
          { word: 'round-trip', meaning: '往返', example: "A round-trip ticket, please.", exampleTranslation: "请给我一张往返票。" },
          { word: 'platform', meaning: '站台', phonetic: "/ˈplætfɔːrm/", example: "The train departs from platform 3.", exampleTranslation: "火车从3号站台出发。" },
          { word: 'delay', meaning: '延误', phonetic: "/dɪˈleɪ/", example: "My flight was delayed.", exampleTranslation: "我的航班延误了。" },
          { word: 'gas station', meaning: '加油站', example: "Is there a gas station nearby?", exampleTranslation: "附近有加油站吗？" },
        ],
      },
      {
        deckName: '租房住房',
        cards: [
          { word: 'landlord', meaning: '房东', phonetic: "/ˈlændlɔːrd/", example: "My landlord raised the rent.", exampleTranslation: "房东涨了房租。" },
          { word: 'deposit', meaning: '押金', phonetic: "/dɪˈpɑːzɪt/", example: "We paid a security deposit.", exampleTranslation: "我们付了押金。" },
          { word: 'lease', meaning: '租约', phonetic: "/liːs/", example: "The lease is for one year.", exampleTranslation: "租约是一年的。" },
          { word: 'utilities', meaning: '水电费', phonetic: "/juːˈtɪlətiz/", example: "Are utilities included?", exampleTranslation: "水电费包含在内吗？" },
          { word: 'furnished', meaning: '带家具的', phonetic: "/ˈfɜːrnɪʃt/", example: "The apartment is fully furnished.", exampleTranslation: "公寓家具齐全。" },
        ],
      },
      {
        deckName: '银行办事',
        cards: [
          { word: 'savings account', meaning: '储蓄账户', example: "I'd like to open a savings account.", exampleTranslation: "我想开一个储蓄账户。" },
          { word: 'withdraw', meaning: '取款', phonetic: "/wɪðˈdrɔː/", example: "I need to withdraw some cash.", exampleTranslation: "我需要取一些现金。" },
          { word: 'transfer', meaning: '转账', example: "Can I transfer money online?", exampleTranslation: "我可以在线转账吗？" },
          { word: 'statement', meaning: '账单/对账单', example: "I need my bank statement.", exampleTranslation: "我需要银行对账单。" },
          { word: 'interest rate', meaning: '利率', example: "What's the interest rate?", exampleTranslation: "利率是多少？" },
        ],
      },
      {
        deckName: '社交寒暄',
        cards: [
          { word: 'How have you been?', meaning: '你最近怎么样？', example: "Hey! How have you been?", exampleTranslation: "嘿！你最近怎么样？" },
          { word: 'Excuse me', meaning: '打扰一下/对不起', example: "Excuse me, could you help me?", exampleTranslation: "打扰一下，你能帮我吗？" },
          { word: 'No worries', meaning: '没关系/别担心', example: "No worries, it happens.", exampleTranslation: "没关系，这种事情常有。" },
          { word: 'Take care', meaning: '保重', example: "See you tomorrow, take care!", exampleTranslation: "明天见，保重！" },
          { word: 'I appreciate it', meaning: '我很感激', example: "Thank you, I really appreciate it.", exampleTranslation: "谢谢，我真的很感激。" },
        ],
      },
    ]

    const deckMap = new Map(decks.map(d => [d.name, d.id]))
    for (const group of seedCards) {
      const deckId = deckMap.get(group.deckName)
      if (!deckId) continue
      for (const c of group.cards) {
        await db.cards.add({
          id: uuid(),
          deckId,
          word: c.word,
          meaning: c.meaning,
          phonetic: c.phonetic,
          example: c.example,
          exampleTranslation: c.exampleTranslation,
          partOfSpeech: undefined,
          difficulty: undefined,
          image: undefined,
          createdAt: Date.now(),
        })
      }
    }

    // Create initial review records for each card (both directions) so they appear as "due" immediately
    const allCards = await db.cards.toArray()
    const yesterday = Date.now() - 24 * 60 * 60 * 1000
    for (const card of allCards) {
      for (const direction of ['en-zh', 'zh-en'] as const) {
        await db.reviews.add({
          id: uuid(),
          cardId: card.id,
          direction,
          rating: 0,
          reviewedAt: yesterday,
          nextReviewAt: yesterday,
          interval: 0,
          easeFactor: 2.5,
          repetitions: 0,
        })
      }
    }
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
