import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { createFileRoute, Outlet, redirect, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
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
import { getCurrentUser, signOut } from 'aws-amplify/auth'

import Menu from '../components/menu'
import { createUserQueryOptions } from '../queryOptions/userQuery'

const AuthenticatedLayout = () => {
	const navigate = useNavigate()
	const { t } = useTranslation()
	const [open, setOpen] = useState(false)
	const { data, isLoading } = useQuery(createUserQueryOptions())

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
						<Grid container sx={{ flexGrow: 1 }}>
							<Grid>
								<IconButton size="large" onClick={toggleDrawer(true)}>
									<MenuIcon />
								</IconButton>
							</Grid>
							{data && !isLoading && (
								<Grid container>
									<Grid sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
										<Avatar sx={{ bgcolor: deepOrange[500] }} variant="square">
											{data.name[0]}
										</Avatar>
										{data.name}
									</Grid>
								</Grid>
							)}
						</Grid>
						<Box sx={{ typography: 'h6', flexGrow: 1 }}>{t('dashboard.title')}</Box>
						<Grid>
							<Tooltip title={t('dashboard.logoutTooltip')}>
								<IconButton onClick={handleLogout} aria-label={t('dashboard.logoutAriaLabel')}>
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
