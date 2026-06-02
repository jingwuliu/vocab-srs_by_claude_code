import type { DailyVolume } from '../hooks/useStats'

interface Props {
  data: DailyVolume[]
  maxHeight?: number
}

export default function BarChart({ data, maxHeight = 100 }: Props) {
  const maxCount = Math.max(...data.map(d => d.count), 1)

  return (
    <div className="flex items-end gap-2 h-[100px]">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center">
          <div
            className="w-full bg-[#e94560] rounded-t-sm transition-all"
            style={{ height: `${Math.max(2, (d.count / maxCount) * maxHeight)}px` }}
          />
          <div className="text-xs text-gray-500 mt-2">{d.day}</div>
        </div>
      ))}
    </div>
  )
}
