import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import BookRecommendPage from './pages/BookRecommendPage'
import ProtectedRoute from './components/ProtectedRoute'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { CookiesProvider } from 'react-cookie'
import Router from './Router'

const queryClient = new QueryClient()

const App = () => (
	<QueryClientProvider client={queryClient}>
		<CookiesProvider defaultSetOptions={{ path: '/' }}>
			<Router />
		</CookiesProvider>
	</QueryClientProvider>
)

export default App
