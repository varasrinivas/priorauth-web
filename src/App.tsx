import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom'
import { Dashboard } from './pages/Dashboard'
import { RequestDetail } from './pages/RequestDetail'
import { ReviewQueue } from './pages/ReviewQueue'
import { SubmitRequest } from './pages/SubmitRequest'

function App() {
  return (
    <BrowserRouter>
      <header className="topbar">
        <span className="brand">PRIOR AUTH PORTAL</span>
        <nav>
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/submit">Submit</NavLink>
          <NavLink to="/review-queue">Review queue</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/requests/:id" element={<RequestDetail />} />
          <Route path="/submit" element={<SubmitRequest />} />
          <Route path="/review-queue" element={<ReviewQueue />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

export default App
