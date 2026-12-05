
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { StyledEngineProvider } from "@mui/material"
import {Provider} from "react-redux"
import { store } from './reduxStore/store.jsx'

if (import.meta.env.VITE_PROJECT_SITE !== 'true') createRoot(document.getElementById('root')).render(
  <>
    <StyledEngineProvider injectFirst>
    <Provider store={store}>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App />
    </BrowserRouter>
    </Provider>
    </StyledEngineProvider>
  </>,
)
