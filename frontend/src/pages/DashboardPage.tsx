import { useNavigate } from 'react-router-dom'
import {
  AppBar,
  Box,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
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
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Dashboard
          </Typography>
          <Tooltip title="Logout">
            <IconButton color="inherit" onClick={handleLogout} aria-label="logout">
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: 4 }}>
        <Typography variant="h4">Welcome!</Typography>
        <Typography variant="body1" color="text.secondary" mt={1}>
          You are logged in.
        </Typography>
      </Box>
    </Box>
  )
}
