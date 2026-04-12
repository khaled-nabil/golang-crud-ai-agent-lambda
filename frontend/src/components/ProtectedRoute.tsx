import { Navigate, Outlet } from 'react-router-dom'

function getCookie(name: string): string | undefined {
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`))
  return match ? match.split('=')[1] : undefined
}

export default function ProtectedRoute() {
  const userId = getCookie('user_id')
  return userId ? <Outlet /> : <Navigate to="/login" replace />
}
