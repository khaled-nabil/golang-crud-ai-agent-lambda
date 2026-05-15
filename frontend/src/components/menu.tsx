import { useTranslation } from 'react-i18next'
import { ListItem, ListItemButton, ListItemText, Box, List, ListItemAvatar } from '@mui/material'
import { Link as RouterLink } from '@tanstack/react-router'
import HomeFilledIcon from '@mui/icons-material/HomeFilled'
import ManageSearchIcon from '@mui/icons-material/ManageSearch'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'

interface MenuProps {
	onToggle: (open: boolean) => void
}

const Menu: React.FC<MenuProps> = ({ onToggle }) => {
	const { t } = useTranslation()

	return (
		<Box sx={{ width: 250 }} role="presentation" onClick={() => onToggle(false)}>
			<List>
				<ListItemButton component={RouterLink} to="/dashboard">
					<ListItemAvatar>
						<HomeFilledIcon />
					</ListItemAvatar>
					<ListItemText primary={t('dashboard.title')} />
				</ListItemButton>
				<ListItemButton component={RouterLink} to="/book">
					<ListItemAvatar>
						<ManageSearchIcon />
					</ListItemAvatar>
					<ListItemText primary={t('bookSearch.title')} />
				</ListItemButton>
				<ListItemButton component={RouterLink} to="/book/recommend">
					<ListItemAvatar>
						<AutoAwesomeIcon />
					</ListItemAvatar>
					<ListItemText primary={t('bookRecommend.title')} />
				</ListItemButton>
			</List>
		</Box>
	)
}

export default Menu
