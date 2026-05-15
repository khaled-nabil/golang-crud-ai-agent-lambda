import { useTranslation } from 'react-i18next'
import { createFileRoute, Outlet, redirect, useNavigate } from '@tanstack/react-router'
import { AppBar, Tooltip, Box, Toolbar, IconButton, Container, Drawer } from '@mui/material'
import LogoutIcon from '@mui/icons-material/Logout'
import MenuIcon from '@mui/icons-material/Menu'
import { getCurrentUser, signOut } from 'aws-amplify/auth'

import { COOKIE_NAMES, useCookies } from '../utils/cookies'
import { useState } from 'react'
import Menu from '../components/menu'

export const Route = createFileRoute('/_authenticated')({
	beforeLoad: async ({ location }) => {
		try {
			await getCurrentUser()
		} catch {
			throw redirect({
				to: '/login',
				search: { redirect: location.pathname + location.search },
			})
		}
	},
	component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
	const [open, setOpen] = useState(false)

	const { t } = useTranslation()
	const navigate = useNavigate()

	const toggleDrawer = (newOpen: boolean) => () => {
		setOpen(newOpen)
	}

	const handleLogout = async () => {
		await signOut()
		navigate({ to: '/login', replace: true })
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
