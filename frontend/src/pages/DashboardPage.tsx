import { useNavigate } from 'react-router-dom'
import {
  AppBar,
  Box,
  IconButton,
  Toolbar,
  Tooltip,
} from '@mui/material'
import LogoutIcon from '@mui/icons-material/Logout'

function clearCookie(name: string) {
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Strict`
}

export default function DashboardPage() {
  const navigate = useNavigate()

  const handleLogout = () => {
    clearCookie('user_id')
    navigate('/login', { replace: true })
  }

  return (
    <Box>
      <AppBar position="static">
        <Toolbar>
          <Box sx={{ typography: 'h6', flexGrow: 1 }}>
            Dashboard
          </Box>
          <Tooltip title="Logout">
            <IconButton color="inherit" onClick={handleLogout} aria-label="logout">
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: 4 }}>
        <Box sx={{ typography: 'h4' }}>Welcome!</Box>
        <Box sx={{ typography: 'body1', color: 'text.secondary', mt: 1 }}>
          You are logged in.
        </Box>
      </Box>
    </Box>
  )
}
