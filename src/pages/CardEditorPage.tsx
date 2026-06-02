import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useCards } from '../hooks/useCards'
import { getDeckById, saveCard, type Card, type Deck } from '../db/database'
import CardForm from '../components/CardForm'
import BatchImport from '../components/BatchImport'

export default function CardEditorPage() {
  const { deckId, cardId } = useParams<{ deckId?: string; cardId?: string }>()
  const navigate = useNavigate()
  const [deck, setDeck] = useState<Deck | null>(null)
  const [mode, setMode] = useState<'list' | 'single' | 'batch' | 'edit'>('list')

  const cardsHook = useCards(deckId ?? '')

  useEffect(() => {
    if (deckId) {
      getDeckById(deckId).then(d => setDeck(d ?? null))
      setMode(cardId ? 'edit' : 'list')
    }
  }, [deckId, cardId])

  const handleSaveSingle = async (cardData: Omit<Card, 'id' | 'createdAt'> & { id?: string }) => {
    await saveCard({ ...cardData, deckId: deckId! })
    await cardsHook.refresh()
    setMode('list')
  }

  const handleBatchImport = async (cards: Array<{ word: string; meaning: string; example?: string }>) => {
    const now = Date.now()
    for (const c of cards) {
      await saveCard({ deckId: deckId!, word: c.word, meaning: c.meaning, example: c.example, createdAt: now })
    }
    await cardsHook.refresh()
    setMode('list')
  }

  const handleDelete = async (id: string) => {
    await cardsHook.removeCard(id)
  }

  if (!deckId) {
    return (
      <div className="text-center mt-20 text-gray-500">
        请从牌组页面选择牌组进入
        <button onClick={() => navigate('/')} className="block mx-auto mt-4 text-[#e94560]">← 返回首页</button>
      </div>
    )
  }

  const editingCard = cardId ? cardsHook.cards.find(c => c.id === cardId) : null

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-gray-500">←</button>
        <h1 className="font-bold text-lg">{deck?.icon} {deck?.name}</h1>
      </div>

      {/* Edit mode */}
      {mode === 'edit' && editingCard && (
        <CardForm
          card={editingCard}
          onSave={handleSaveSingle}
          onCancel={() => { setMode('list'); navigate(`/editor/${deckId}`) }}
        />
      )}

      {/* List mode */}
      {mode === 'list' && (
        <>
          <div className="flex gap-3 mb-4">
            <button onClick={() => setMode('single')}
              className="flex-1 bg-[#16213e] rounded-xl py-3 text-sm font-bold hover:opacity-80">✏️ 单张添加</button>
            <button onClick={() => setMode('batch')}
              className="flex-1 bg-[#16213e] rounded-xl py-3 text-sm font-bold hover:opacity-80">📋 批量导入</button>
          </div>

          <div className="space-y-2">
            {cardsHook.cards.map(card => (
              <div key={card.id} className="bg-[#16213e] rounded-lg px-4 py-3 flex justify-between items-center">
                <div>
                  <span className="font-bold text-sm">{card.word}</span>
                  <span className="text-gray-500 text-xs ml-2">{card.meaning}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { navigate(`/editor/${deckId}/${card.id}`); setMode('edit') }}
                    className="text-gray-400 text-xs">编辑</button>
                  <button onClick={() => handleDelete(card.id)}
                    className="text-red-500 text-xs">删除</button>
                </div>
              </div>
            ))}
            {cardsHook.cards.length === 0 && (
              <div className="text-center text-gray-500 py-10">还没有卡片，添加第一张吧</div>
            )}
          </div>
        </>
      )}

      {mode === 'single' && (
        <CardForm onSave={handleSaveSingle} onCancel={() => setMode('list')} />
      )}

      {mode === 'batch' && (
        <BatchImport deckId={deckId} onImport={handleBatchImport} onCancel={() => setMode('list')} />
      )}
    </div>
  )
}
