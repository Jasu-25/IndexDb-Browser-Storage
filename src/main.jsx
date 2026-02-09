import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <>
    <title>IndexDB - Browser Storage</title>
    <StrictMode>
      <App />
    </StrictMode>
  </>
)
