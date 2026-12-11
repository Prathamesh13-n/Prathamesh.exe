import React from 'react'
import { createRoot } from 'react-dom/client'
import SiteRoutes from './SiteRoutes'
import 'lenis/dist/lenis.css'
import './styles.css'

createRoot(document.getElementById('root')).render(<SiteRoutes />)
