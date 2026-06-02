import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import ReviewPage from './pages/ReviewPage'
import CardEditorPage from './pages/CardEditorPage'
import StatsPage from './pages/StatsPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/review/:deckId" element={<ReviewPage />} />
        <Route path="/editor" element={<CardEditorPage />} />
        <Route path="/editor/:deckId" element={<CardEditorPage />} />
        <Route path="/editor/:deckId/:cardId" element={<CardEditorPage />} />
        <Route path="/stats" element={<StatsPage />} />
      </Route>
    </Routes>
  )
}
