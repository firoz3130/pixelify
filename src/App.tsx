import { useState } from 'react'
import Editor from './pages/Editor'
import Home from './pages/Home'
import './App.css'

function App() {
  const [page, setPage] = useState<'home' | 'editor'>('home')

  const openEditor = () => {
    setPage('editor')
    window.scrollTo(0, 0)
  }

  const openHome = () => {
    setPage('home')
    window.scrollTo(0, 0)
  }

  return page === 'home' ? <Home onStart={openEditor} /> : <Editor onHome={openHome} />
}

export default App
