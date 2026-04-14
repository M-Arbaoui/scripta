import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Discover from './pages/Discover'
import DiscoverDetail from './pages/DiscoverDetail'
import BookDetail from './pages/BookDetail'
import Reader from './pages/Reader'
import Login from './pages/Login'
import Admin from './pages/Admin'

export default function App() {
  return (
    <Routes>
      <Route path="/"                  element={<Home />} />
      <Route path="/discover"          element={<Discover />} />
      <Route path="/discover/book"     element={<DiscoverDetail />} />
      <Route path="/books/:id"         element={<BookDetail />} />
      <Route path="/read/:id"          element={<Reader />} />
      <Route path="/login"             element={<Login />} />
      <Route path="/admin/*"           element={<Admin />} />
    </Routes>
  )
}
