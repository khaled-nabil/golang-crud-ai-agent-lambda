import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { createFileRoute, Outlet, redirect, useNavigate } from '@tanstack/react-router'
import {
	AppBar,
	Tooltip,
	Box,
	Toolbar,
	IconButton,
	Container,
	Drawer,
	Avatar,
	Grid,
} from '@mui/material'
import { deepOrange } from '@mui/material/colors'
import LogoutIcon from '@mui/icons-material/Logout'
import MenuIcon from '@mui/icons-material/Menu'
import { getCurrentUser, signOut  } from 'aws-amplify/auth'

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
	const [user, setUser] = useState<{ username: string; id: string }>()

	const { t } = useTranslation()
	const navigate = useNavigate()

	const toggleDrawer = (newOpen: boolean) => () => {
		setOpen(newOpen)
	}

	const handleLogout = async () => {
		await signOut()
		navigate({ to: '/login', replace: true })
	}

	useEffect(() => {
		;(async () => {
			const { username, userId } = await getCurrentUser()
			setUser({ username, id: userId })
		})()
	}, [])

	return (
		<Box>
			<AppBar position="static">
				<Container maxWidth="xl">
					<Toolbar>
						<Grid container sx={{ flexGrow: 1 }}>
							<Grid>
								<IconButton size="large" onClick={toggleDrawer(true)}>
									<MenuIcon />
								</IconButton>
							</Grid>
							<Grid></Grid>
						</Grid>
						<Box sx={{ typography: 'h6', flexGrow: 1 }}>{t('dashboard.title')}</Box>
						<Grid container>
							<Grid>
								{user?.username}
								<Avatar sx={{ bgcolor: deepOrange[500] }} variant="square">
									{user?.username[0]}
								</Avatar>
							</Grid>
						</Grid>
						<Grid>
							<Tooltip title={t('dashboard.logoutTooltip')}>
								<IconButton
									color="inherit"
									onClick={handleLogout}
									aria-label={t('dashboard.logoutAriaLabel')}
								>
									<LogoutIcon />
								</IconButton>
							</Tooltip>
						</Grid>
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
