import { useState, useMemo } from 'react'

interface Props {
  deckId: string
  onImport: (cards: Array<{ word: string; meaning: string; example?: string }>) => void
  onCancel: () => void
}

export default function BatchImport({ onImport, onCancel }: Props) {
  const [text, setText] = useState('')

  const parsed = useMemo(() => {
    const lines = text.trim().split('\n').filter(Boolean)
    return lines.map((line) => {
      const parts = line.split(/\t|，|,/).map(s => s.trim()).filter(Boolean)
      return {
        word: parts[0] ?? '',
        meaning: parts[1] ?? '',
        example: parts[2] ?? '',
      }
    }).filter(p => p.word && p.meaning)
  }, [text])

  const handleImport = () => {
    if (parsed.length === 0) return
    onImport(parsed.map(p => ({ word: p.word, meaning: p.meaning, example: p.example || undefined })))
    setText('')
  }

  return (
    <div>
      <div className="bg-[#16213e] border border-dashed border-gray-600 rounded-xl p-4 text-center mb-3">
        <div className="text-3xl mb-2">📋</div>
        <div className="text-gray-400 text-sm">粘贴表格数据</div>
        <div className="text-gray-600 text-xs mt-1">
          每行一张卡片，用 Tab/逗号 分隔<br />
          英文 | 中文 | 例句（可选）
        </div>
      </div>

      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder={"avocado\t牛油果\nlandlord\t房东\tMy landlord raised the rent."}
        className="w-full h-32 bg-[#16213e] border border-gray-700 rounded-lg px-3 py-2 text-white text-sm font-mono resize-none"
      />

      {parsed.length > 0 && (
        <div className="text-[#4ecca3] text-xs mt-2 mb-3">✓ 识别到 {parsed.length} 张卡片</div>
      )}

      <div className="flex gap-3">
        <button onClick={onCancel}
          className="flex-1 bg-transparent border border-gray-600 text-gray-400 rounded-lg py-2 text-sm">取消</button>
        <button onClick={handleImport} disabled={parsed.length === 0}
          className="flex-1 bg-[#e94560] text-white rounded-lg py-2 text-sm font-bold disabled:opacity-50">
          导入 {parsed.length} 张卡片
        </button>
      </div>
    </div>
  )
}
