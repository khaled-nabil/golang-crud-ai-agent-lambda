import ReactDOM from 'react-dom/client'
import { StrictMode } from 'react'
import { CookiesProvider } from 'react-cookie'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { Authenticator } from '@aws-amplify/ui-react'

import { connectAmplify } from './utils/amplify'
import { routeTree } from './routeTree.gen'
import theme from './utils/theme'

import './utils/i18n'

import '@fontsource/roboto/300.css'
import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import '@fontsource/roboto/700.css'
import '@aws-amplify/ui-react/styles.css'

declare module '@tanstack/react-router' {
	interface Register {
		router: typeof router
	}
}

const rootElement = document.getElementById('root')!
const router = createRouter({ routeTree })
const queryClient = new QueryClient()

connectAmplify()

if (!rootElement.innerHTML) {
	const root = ReactDOM.createRoot(rootElement)
	root.render(
		<StrictMode>
			<QueryClientProvider client={queryClient}>
				<CookiesProvider defaultSetOptions={{ path: '/' }}>
					<ThemeProvider theme={theme}>
						<CssBaseline />
						<Authenticator.Provider>
							<RouterProvider router={router} />
						</Authenticator.Provider>
					</ThemeProvider>
				</CookiesProvider>
			</QueryClientProvider>
		</StrictMode>,
	)
}
