import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDecks } from '../hooks/useDecks'
import DeckCard from '../components/DeckCard'

const ICONS = ['🍔', '🚇', '🏠', '🏦', '👋', '💼', '🏥', '📱', '✈️', '📖']

export default function HomePage() {
  const { decks, loading, addDeck } = useDecks()
  const [showNew, setShowNew] = useState(false)
  const [newName, setNewName] = useState('')
  const [newIcon, setNewIcon] = useState('📖')
  const navigate = useNavigate()

  const handleAdd = async () => {
    if (!newName.trim()) return
    await addDeck(newName.trim(), newIcon)
    setNewName('')
    setShowNew(false)
  }

  const totalDue = decks.reduce((sum, d) => sum + d.dueCount, 0)

  if (loading) {
    return <div className="text-center text-gray-500 mt-20">加载中...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">📚 我的牌组</h1>
        {totalDue > 0 && (
          <span className="bg-[#0f3460] text-[#e94560] px-3 py-1 rounded-full text-sm">
            待复习 {totalDue}
          </span>
        )}
      </div>

      {/* Quick review all button */}
      {totalDue > 0 && (
        <button
          onClick={() => navigate('/review')}
          className="w-full bg-[#e94560] text-white rounded-xl py-3 font-bold mb-4 hover:opacity-90 transition-opacity"
        >
          🔄 开始复习 ({totalDue} 张待复习)
        </button>
      )}

      {/* Deck list */}
      {decks.map(deck => (
        <DeckCard key={deck.id} deck={deck} />
      ))}

      {/* New deck form */}
      {showNew ? (
        <div className="bg-[#16213e] rounded-xl p-4 mb-3">
          <input
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder="牌组名称"
            className="w-full bg-[#0f3460] border border-gray-700 rounded-lg px-3 py-2 text-white mb-3 text-sm"
            autoFocus
          />
          <div className="flex gap-2 mb-3 flex-wrap">
            {ICONS.map(icon => (
              <button
                key={icon}
                onClick={() => setNewIcon(icon)}
                className={`text-xl p-1 rounded ${newIcon === icon ? 'bg-[#e94560]' : 'bg-[#0f3460]'}`}
              >
                {icon}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowNew(false)}
              className="flex-1 bg-transparent border border-gray-600 text-gray-400 rounded-lg py-2 text-sm"
            >
              取消
            </button>
            <button
              onClick={handleAdd}
              className="flex-1 bg-[#e94560] text-white rounded-lg py-2 text-sm font-bold"
            >
              创建
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowNew(true)}
          className="w-full border-2 border-dashed border-[#e94560] bg-[#0f3460] text-[#e94560] rounded-xl py-3 font-bold text-sm"
        >
          + 新建牌组
        </button>
      )}
    </div>
  )
}
