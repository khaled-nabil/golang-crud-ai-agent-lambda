import LogoutIcon from '@mui/icons-material/Logout'
import { AppBar, Box, IconButton, Toolbar, Tooltip } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

import { COOKIE_NAMES, useCookies } from '../../utils/cookies'

const DashboardPage = () => {
	const { t } = useTranslation()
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
					<Box sx={{ typography: 'h6', flexGrow: 1 }}>{t('dashboard.title')}</Box>
					<Tooltip title={t('dashboard.logoutTooltip')}>
						<IconButton
							color="inherit"
							onClick={handleLogout}
							aria-label={t('dashboard.logoutAriaLabel')}
						>
							<LogoutIcon />
						</IconButton>
					</Tooltip>
				</Toolbar>
			</AppBar>

			<Box sx={{ p: 4 }}>
				<Box sx={{ typography: 'h4' }}>{t('dashboard.welcomeTitle')}</Box>
				<Box sx={{ typography: 'body1', color: 'text.secondary', mt: 1 }}>
					{t('dashboard.welcomeBody')}
				</Box>
			</Box>
		</Box>
	)
}

export default DashboardPage
