import { useTranslation } from 'react-i18next'
import { createFileRoute, Outlet, redirect, useNavigate } from '@tanstack/react-router'
import { AppBar, Tooltip, Box, Toolbar, IconButton, Container, Drawer } from '@mui/material'
import LogoutIcon from '@mui/icons-material/Logout'
import MenuIcon from '@mui/icons-material/Menu'

import { COOKIE_NAMES, getCookie, useCookies } from '../utils/cookies'
import { useState } from 'react'
import Menu from '../components/menu'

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
	const [open, setOpen] = useState(false)

	const { t } = useTranslation()
	const navigate = useNavigate()
	const { removeCookie } = useCookies([COOKIE_NAMES.USER_ID])

	const handleLogout = () => {
		removeCookie(COOKIE_NAMES.USER_ID)
		navigate({ to: '/login', replace: true })
	}

	const toggleDrawer = (newOpen: boolean) => () => {
		setOpen(newOpen)
	}

	return (
		<Box>
			<AppBar position="static">
				<Container maxWidth="xl">
					<Toolbar>
						<Box sx={{ flexGrow: 1 }}>
							<IconButton size="large" onClick={toggleDrawer(true)}>
								<MenuIcon />
							</IconButton>
						</Box>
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
				</Container>
			</AppBar>
			<Drawer open={open} onClose={toggleDrawer(false)}>
				<Menu onToggle={toggleDrawer(false)} />
			</Drawer>

			<Container maxWidth="xl">
				<Outlet />
			</Container>
		</Box>
	)
}
