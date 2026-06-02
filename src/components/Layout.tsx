import { Outlet, useLocation, useNavigate } from 'react-router-dom'

const NAV_ITEMS = [
  { path: '/', label: '牌组', icon: '📚' },
  { path: '/review', label: '复习', icon: '🔄' },
  { path: '/stats', label: '统计', icon: '📊' },
]

export default function Layout() {
  const location = useLocation()
  const navigate = useNavigate()

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <div className="min-h-screen pb-16">
      <main className="max-w-lg mx-auto px-4 py-4">
        <Outlet />
      </main>
      <nav className="fixed bottom-0 left-0 right-0 bg-[#16213e] border-t border-[#0f3460] flex justify-around py-3 max-w-lg mx-auto rounded-t-xl">
        {NAV_ITEMS.map(item => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center gap-1 text-xs transition-colors ${
              isActive(item.path) ? 'text-[#e94560]' : 'text-gray-500'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
