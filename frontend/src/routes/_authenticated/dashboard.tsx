import { Box } from '@mui/material'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

const DashboardPage = () => {
	const { t } = useTranslation()

	return (
		<Box sx={{ p: 4 }}>
			<Box sx={{ typography: 'h4' }}>{t('dashboard.welcomeTitle')}</Box>
			<Box sx={{ typography: 'body1', color: 'text.secondary', mt: 1 }}>
				{t('dashboard.welcomeBody')}
			</Box>
		</Box>
	)
}

export const Route = createFileRoute('/_authenticated/dashboard')({
	component: DashboardPage,
})
