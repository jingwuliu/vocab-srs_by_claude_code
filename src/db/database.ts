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
          { word: 'menu', meaning: '菜单', phonetic: "/ˈmenjuː/", example: "Could I see the menu?", exampleTranslation: "我能看一下菜单吗？" },
          { word: 'napkin', meaning: '餐巾纸', phonetic: "/ˈnæpkɪn/", example: "Can I have some napkins?", exampleTranslation: "能给我一些餐巾纸吗？" },
          { word: 'medium rare', meaning: '五分熟', example: "I'd like my steak medium rare.", exampleTranslation: "我的牛排要五分熟。" },
          { word: 'refill', meaning: '续杯', phonetic: "/ˈriːfɪl/", example: "Is the refill free?", exampleTranslation: "续杯免费吗？" },
          { word: 'check', meaning: '账单（餐厅）', example: "Can we get the check, please?", exampleTranslation: "请给我们买单。" },
          { word: 'reservation', meaning: '预订', phonetic: "/ˌrezərˈveɪʃn/", example: "I have a reservation for two.", exampleTranslation: "我预订了两个人的位置。" },
          { word: 'takeout', meaning: '外卖', phonetic: "/ˈteɪkaʊt/", example: "I'd like to order takeout.", exampleTranslation: "我想点外卖。" },
          { word: 'spicy', meaning: '辣的', phonetic: "/ˈspaɪsi/", example: "Is this dish very spicy?", exampleTranslation: "这道菜很辣吗？" },
          { word: 'allergic', meaning: '过敏的', phonetic: "/əˈlɜːrdʒɪk/", example: "I'm allergic to peanuts.", exampleTranslation: "我对花生过敏。" },
          { word: 'buffet', meaning: '自助餐', phonetic: "/bəˈfeɪ/", example: "Is breakfast a buffet?", exampleTranslation: "早餐是自助餐吗？" },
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
          { word: 'one-way', meaning: '单程', example: "A one-way ticket to Chicago, please.", exampleTranslation: "请给我一张去芝加哥的单程票。" },
          { word: 'depart', meaning: '出发', phonetic: "/dɪˈpɑːrt/", example: "What time does the bus depart?", exampleTranslation: "巴士几点出发？" },
          { word: 'arrival', meaning: '到达', phonetic: "/əˈraɪvl/", example: "What's the arrival time?", exampleTranslation: "到达时间是几点？" },
          { word: 'boarding pass', meaning: '登机牌', example: "Here's my boarding pass.", exampleTranslation: "这是我的登机牌。" },
          { word: 'carry-on', meaning: '随身行李', example: "Is this bag okay as a carry-on?", exampleTranslation: "这个包可以当随身行李吗？" },
          { word: 'terminal', meaning: '航站楼', phonetic: "/ˈtɜːrmɪnl/", example: "Which terminal is my flight?", exampleTranslation: "我的航班在哪个航站楼？" },
          { word: 'rush hour', meaning: '高峰期', example: "Avoid the subway during rush hour.", exampleTranslation: "高峰期避开地铁。" },
          { word: 'fare', meaning: '票价', phonetic: "/fer/", example: "How much is the bus fare?", exampleTranslation: "巴士票价多少？" },
          { word: 'toll', meaning: '过路费', phonetic: "/toʊl/", example: "This road has a toll.", exampleTranslation: "这条路有过路费。" },
          { word: 'parking lot', meaning: '停车场', example: "Where is the parking lot?", exampleTranslation: "停车场在哪里？" },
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
          { word: 'maintenance', meaning: '维修', phonetic: "/ˈmeɪntənəns/", example: "Can you send someone for maintenance?", exampleTranslation: "能派人来维修吗？" },
          { word: 'thermostat', meaning: '温控器', phonetic: "/ˈθɜːrməstæt/", example: "How do I set the thermostat?", exampleTranslation: "怎么设置温控器？" },
          { word: 'renew', meaning: '续约', phonetic: "/rɪˈnuː/", example: "I'd like to renew my lease.", exampleTranslation: "我想续约我的租约。" },
          { word: 'neighborhood', meaning: '社区/街区', phonetic: "/ˈneɪbərhʊd/", example: "The neighborhood is very safe.", exampleTranslation: "这个社区很安全。" },
          { word: 'roommate', meaning: '室友', phonetic: "/ˈruːmmeɪt/", example: "I'm looking for a roommate.", exampleTranslation: "我在找室友。" },
          { word: 'move out', meaning: '搬出去', example: "I plan to move out next month.", exampleTranslation: "我计划下个月搬出去。" },
          { word: 'lease break', meaning: '提前解约', example: "Is there a fee to break the lease?", exampleTranslation: "提前解约有费用吗？" },
          { word: 'inspection', meaning: '检查/验房', phonetic: "/ɪnˈspekʃn/", example: "The landlord is doing an inspection.", exampleTranslation: "房东要做一次检查。" },
          { word: 'laundry', meaning: '洗衣房', phonetic: "/ˈlɔːndri/", example: "Is there a laundry room in the building?", exampleTranslation: "楼里有洗衣房吗？" },
          { word: 'storage', meaning: '储物空间', phonetic: "/ˈstɔːrɪdʒ/", example: "Is there extra storage?", exampleTranslation: "有额外的储物空间吗？" },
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
          { word: 'checking account', meaning: '支票账户', example: "I need both a checking and savings account.", exampleTranslation: "我需要一个支票账户和一个储蓄账户。" },
          { word: 'deposit', meaning: '存款', example: "I'd like to deposit this check.", exampleTranslation: "我想存入这张支票。" },
          { word: 'overdraft', meaning: '透支', phonetic: "/ˈoʊvərdræft/", example: "Is there an overdraft fee?", exampleTranslation: "有透支费吗？" },
          { word: 'wire transfer', meaning: '电汇', example: "I need to make a wire transfer.", exampleTranslation: "我需要做一笔电汇。" },
          { word: 'PIN', meaning: '密码/PIN码', example: "I forgot my PIN number.", exampleTranslation: "我忘了我的密码。" },
          { word: 'credit score', meaning: '信用分数', example: "How can I check my credit score?", exampleTranslation: "我怎么查信用分数？" },
          { word: 'mortgage', meaning: '按揭贷款', phonetic: "/ˈmɔːrɡɪdʒ/", example: "We applied for a mortgage.", exampleTranslation: "我们申请了按揭贷款。" },
          { word: 'direct deposit', meaning: '直接存款', example: "Can I set up direct deposit?", exampleTranslation: "我能设置直接存款吗？" },
          { word: 'fee', meaning: '手续费', phonetic: "/fiː/", example: "Is there a monthly fee?", exampleTranslation: "有月费吗？" },
          { word: 'exchange rate', meaning: '汇率', example: "What's the exchange rate today?", exampleTranslation: "今天的汇率是多少？" },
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
          { word: 'What do you do?', meaning: '你做什么工作？', example: "So, what do you do for a living?", exampleTranslation: "那么，你是做什么工作的？" },
          { word: 'Sounds good', meaning: '听起来不错', example: "Dinner at 7? Sounds good!", exampleTranslation: "7点吃饭？听起来不错！" },
          { word: 'My pleasure', meaning: '我的荣幸/不客气', example: "Thank you! — My pleasure.", exampleTranslation: "谢谢！——不客气。" },
          { word: 'Long time no see', meaning: '好久不见', example: "Hey! Long time no see!", exampleTranslation: "嘿！好久不见！" },
          { word: 'Have a good one', meaning: '祝你有美好的一天', example: "See you later, have a good one!", exampleTranslation: "回头见，祝你有美好的一天！" },
          { word: 'I have no idea', meaning: '我完全不知道', example: "I have no idea where it is.", exampleTranslation: "我完全不知道它在哪里。" },
          { word: 'Make yourself at home', meaning: '别客气/当自己家', example: "Come in, make yourself at home!", exampleTranslation: "进来吧，别客气！" },
          { word: 'It depends', meaning: '看情况', example: "Will you go? — It depends on the weather.", exampleTranslation: "你会去吗？——看天气再说。" },
          { word: 'By the way', meaning: '顺便说一下', example: "By the way, have you met Sarah?", exampleTranslation: "顺便问一下，你见过Sarah吗？" },
          { word: "I'm looking forward to it", meaning: '我很期待', example: "I'm looking forward to the trip!", exampleTranslation: "我很期待这次旅行！" },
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

    // Create initial review record for each card (zh-en only) so they appear as "due" immediately
    const allCards = await db.cards.toArray()
    const yesterday = Date.now() - 24 * 60 * 60 * 1000
    for (const card of allCards) {
      await db.reviews.add({
        id: uuid(),
        cardId: card.id,
        direction: 'zh-en',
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
