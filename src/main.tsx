import {createRoot} from 'react-dom/client'
import {BrowserRouter, HashRouter, MemoryRouter, Route, Routes} from 'react-router-dom'
import {App} from './App'
import {CatalogProvider} from './Catalog'
import {AdminRoute} from './admin/AdminRoute'
import './style.css'

const isPreview = document.querySelector('meta[name=doremiland-preview]')
const Router = !isPreview ? BrowserRouter : window.self === window.top ? HashRouter : MemoryRouter

createRoot(document.getElementById('root')!).render(<Router><Routes><Route path="/idareetme/*" element={<AdminRoute/>}/><Route path="*" element={<CatalogProvider><App/></CatalogProvider>}/></Routes></Router>)
