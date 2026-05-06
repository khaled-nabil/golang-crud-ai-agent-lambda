import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { CookiesProvider } from 'react-cookie'
import App from './App'

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<QueryClientProvider client={queryClient}>
			<CookiesProvider defaultSetOptions={{ path: '/' }}>
				<App />
			</CookiesProvider>
		</QueryClientProvider>
	</StrictMode>,
)
