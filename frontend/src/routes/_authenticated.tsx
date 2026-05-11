import { useTranslation } from 'react-i18next'
import { createFileRoute, Outlet, redirect, useNavigate } from '@tanstack/react-router'
import { AppBar, Tooltip, Box, Toolbar, IconButton } from '@mui/material'
import LogoutIcon from '@mui/icons-material/Logout'

import { COOKIE_NAMES, getCookie, useCookies } from '../utils/cookies'

export const Route = createFileRoute('/_authenticated')({
	beforeLoad: ({ location }) => {
		if (!getCookie(COOKIE_NAMES.USER_ID)) {
			throw redirect({
				to: '/login',
				search: { redirect: location.href },
			})
		}
	},
	component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
	const { t } = useTranslation()
	const navigate = useNavigate()
	const { removeCookie } = useCookies([COOKIE_NAMES.USER_ID])

	const handleLogout = () => {
		removeCookie(COOKIE_NAMES.USER_ID)
		navigate({ to: '/login', replace: true })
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
			<Outlet />
		</Box>
	)
}
