import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import ProtectedRoute from './components/ProtectedRoute'
import BookRecommendPage from './pages/BookRecommendPage'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'

const Router = () => (
	<BrowserRouter>
		<Routes>
			<Route path="/login" element={<LoginPage />} />
			<Route element={<ProtectedRoute />}>
				<Route path="/dashboard" element={<DashboardPage />} />
				<Route path="/book" element={<Navigate to="/book/recommend" replace />} />
				<Route path="/book/recommend" element={<BookRecommendPage />} />
			</Route>
			<Route path="*" element={<Navigate to="/dashboard" replace />} />
		</Routes>
	</BrowserRouter>
)

export default Router
