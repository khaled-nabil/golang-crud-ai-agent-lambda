import { ListItem, ListItemButton, ListItemText, Box } from '@mui/material'
import { Link as RouterLink } from '@tanstack/react-router'

import { List } from '@mui/material'
import { useTranslation } from 'react-i18next'

interface MenuProps {
	onToggle: (open: boolean) => void
}

const Menu: React.FC<MenuProps> = ({ onToggle }) => {
	const { t } = useTranslation()

	return (
		<Box sx={{ width: 250 }} role="presentation" onClick={() => onToggle(false)}>
			<List>
				<ListItem disablePadding>
					<ListItemButton component={RouterLink} to="/dashboard">
						<ListItemText primary={t('dashboard.title')} />
					</ListItemButton>
				</ListItem>
				<ListItem disablePadding>
					<ListItemButton component={RouterLink} to="/book">
						<ListItemText primary={t('book.title')} />
					</ListItemButton>
				</ListItem>
				<ListItem disablePadding>
					<ListItemButton component={RouterLink} to="/book/recommend">
						<ListItemText primary={t('bookRecommend.title')} />
					</ListItemButton>
				</ListItem>
			</List>
		</Box>
	)
}

export default Menu
