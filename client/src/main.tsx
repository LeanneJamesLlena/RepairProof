import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CustomerProposal } from './pages/CustomerProposal'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter><Routes>
      <Route path="/customer/:token" element={<CustomerProposal />} />
      <Route path="/" element={<App />} />
      <Route path="*" element={<main><h1>Page not found</h1></main>} />
    </Routes></BrowserRouter>
  </StrictMode>,
)
