import { Navigate, Outlet } from 'react-router-dom'

import { COOKIE_NAMES, useCookies } from '../../utils/cookies'

const ProtectedRoute = () => {
	const { cookies } = useCookies([COOKIE_NAMES.USER_ID])
	return cookies[COOKIE_NAMES.USER_ID] ? <Outlet /> : <Navigate to="/login" replace />
}

export default ProtectedRoute
