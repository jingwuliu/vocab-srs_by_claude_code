import { useState } from 'react'
import type { Card, PartOfSpeech, Difficulty } from '../db/database'

interface Props {
  card?: Card | null
  onSave: (card: Omit<Card, 'id' | 'createdAt'> & { id?: string }) => void
  onCancel: () => void
}

export default function CardForm({ card, onSave, onCancel }: Props) {
  const [word, setWord] = useState(card?.word ?? '')
  const [phonetic, setPhonetic] = useState(card?.phonetic ?? '')
  const [partOfSpeech, setPartOfSpeech] = useState<PartOfSpeech | ''>(card?.partOfSpeech ?? '')
  const [difficulty, setDifficulty] = useState<Difficulty | ''>(card?.difficulty ?? '')
  const [meaning, setMeaning] = useState(card?.meaning ?? '')
  const [image, setImage] = useState(card?.image ?? '')
  const [example, setExample] = useState(card?.example ?? '')
  const [exampleTranslation, setExampleTranslation] = useState(card?.exampleTranslation ?? '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!word.trim() || !meaning.trim()) return
    onSave({
      id: card?.id,
      deckId: card?.deckId ?? '',
      word: word.trim(),
      phonetic: phonetic.trim() || undefined,
      partOfSpeech: (partOfSpeech as PartOfSpeech) || undefined,
      difficulty: (difficulty as Difficulty) || undefined,
      meaning: meaning.trim(),
      image: image.trim() || undefined,
      example: example.trim() || undefined,
      exampleTranslation: exampleTranslation.trim() || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input value={word} onChange={e => setWord(e.target.value)} placeholder="英文单词 *" required
        className="w-full bg-[#16213e] border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />

      <input value={phonetic} onChange={e => setPhonetic(e.target.value)} placeholder="音标，如 /ˈæp.l/"
        className="w-full bg-[#16213e] border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />

      <div className="flex gap-3">
        <select value={partOfSpeech} onChange={e => setPartOfSpeech(e.target.value as PartOfSpeech)}
          className="flex-1 bg-[#16213e] border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">
          <option value="">词性</option>
          <option value="noun">名词 (n.)</option>
          <option value="verb">动词 (v.)</option>
          <option value="adjective">形容词 (adj.)</option>
          <option value="adverb">副词 (adv.)</option>
          <option value="phrase">短语 (phrase)</option>
        </select>
        <select value={difficulty} onChange={e => setDifficulty(e.target.value as Difficulty)}
          className="flex-1 bg-[#16213e] border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">
          <option value="">难度</option>
          <option value="basic">⭐ 基础</option>
          <option value="common">⭐⭐ 常用</option>
          <option value="advanced">⭐⭐⭐ 进阶</option>
        </select>
      </div>

      <input value={meaning} onChange={e => setMeaning(e.target.value)} placeholder="中文释义 *" required
        className="w-full bg-[#16213e] border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />

      <input value={image} onChange={e => setImage(e.target.value)} placeholder="图片链接（可选）"
        className="w-full bg-[#16213e] border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />

      <input value={example} onChange={e => setExample(e.target.value)} placeholder="例句（英文）"
        className="w-full bg-[#16213e] border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />
      <input value={exampleTranslation} onChange={e => setExampleTranslation(e.target.value)} placeholder="例句翻译（中文）"
        className="w-full bg-[#16213e] border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel}
          className="flex-1 bg-transparent border border-gray-600 text-gray-400 rounded-lg py-2 text-sm">取消</button>
        <button type="submit"
          className="flex-1 bg-[#e94560] text-white rounded-lg py-2 text-sm font-bold">保存</button>
      </div>
    </form>
  )
}
