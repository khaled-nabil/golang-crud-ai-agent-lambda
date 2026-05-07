import LogoutIcon from '@mui/icons-material/Logout'
import { AppBar, Box, IconButton, Toolbar, Tooltip } from '@mui/material'
import { useNavigate } from 'react-router-dom'

import { COOKIE_NAMES, useCookies } from '../utils/cookies'

const DashboardPage = () => {
	const navigate = useNavigate()
	const { removeCookie } = useCookies([COOKIE_NAMES.USER_ID])

	const handleLogout = () => {
		removeCookie(COOKIE_NAMES.USER_ID)
		navigate('/login', { replace: true })
	}

	return (
		<Box>
			<AppBar position="static">
				<Toolbar>
					<Box sx={{ typography: 'h6', flexGrow: 1 }}>Dashboard</Box>
					<Tooltip title="Logout">
						<IconButton color="inherit" onClick={handleLogout} aria-label="logout">
							<LogoutIcon />
						</IconButton>
					</Tooltip>
				</Toolbar>
			</AppBar>

			<Box sx={{ p: 4 }}>
				<Box sx={{ typography: 'h4' }}>Welcome!</Box>
				<Box sx={{ typography: 'body1', color: 'text.secondary', mt: 1 }}>You are logged in.</Box>
			</Box>
		</Box>
	)
}

export default DashboardPage
