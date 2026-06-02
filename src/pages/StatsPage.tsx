import { useStats } from '../hooks/useStats'
import BarChart from '../components/BarChart'
import ProgressBar from '../components/ProgressBar'

function getProgressColor(pct: number): string {
  if (pct >= 80) return '#4ecca3'
  if (pct >= 50) return '#e67e22'
  return '#e94560'
}

export default function StatsPage() {
  const { totalCards, masteredCards, streakDays, dailyVolumes, deckProgress, loading } = useStats()

  if (loading) {
    return <div className="text-center text-gray-500 mt-20">加载中...</div>
  }

  const avgDaily = dailyVolumes.reduce((s, d) => s + d.count, 0) / dailyVolumes.length

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">📊 学习统计</h1>

      {/* Overview cards */}
      <div className="flex gap-3 mb-6">
        <div className="flex-1 bg-[#16213e] rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-[#e94560]">{totalCards}</div>
          <div className="text-xs text-gray-500 mt-1">总卡片</div>
        </div>
        <div className="flex-1 bg-[#16213e] rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-[#4ecca3]">{masteredCards}</div>
          <div className="text-xs text-gray-500 mt-1">已掌握</div>
        </div>
        <div className="flex-1 bg-[#16213e] rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-[#3498db]">{streakDays}</div>
          <div className="text-xs text-gray-500 mt-1">连续天数</div>
        </div>
      </div>

      {/* Daily volume chart */}
      <div className="bg-[#16213e] rounded-xl p-4 mb-6">
        <h3 className="font-bold text-sm mb-4">📈 每日复习量</h3>
        <BarChart data={dailyVolumes} />
        <div className="flex justify-between items-center mt-3 text-xs text-gray-500">
          <span>🔴 复习</span>
          <span>日均 {Math.round(avgDaily)} 张</span>
        </div>
      </div>

      {/* Per-deck progress */}
      <div className="bg-[#16213e] rounded-xl p-4 mb-6">
        <h3 className="font-bold text-sm mb-4">📚 各牌组进度</h3>
        {deckProgress.map(dp => (
          <div key={dp.deckId} className="mb-3 last:mb-0">
            <div className="flex justify-between text-sm mb-1">
              <span>{dp.deckIcon} {dp.deckName}</span>
              <span style={{ color: getProgressColor(dp.percentage) }}>{dp.percentage}%</span>
            </div>
            <ProgressBar value={dp.percentage} />
          </div>
        ))}
        {deckProgress.length === 0 && (
          <div className="text-center text-gray-500 py-4 text-sm">还没有牌组数据</div>
        )}
      </div>
    </div>
  )
}
