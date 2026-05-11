import { Alert, Box, Button, Container, Paper, TextField } from '@mui/material'
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import { COOKIE_NAMES, getCookie, useCookies } from '../../utils/cookies'

import type { LoginFormValues } from './-types'

const USER_LIST: { email: string; id: string }[] = [
	{ email: 'alice@example.com', id: '54a2e6bd-2ad5-4674-8963-15725c01d1da' },
	{ email: 'bob@example.com', id: '34a2e6bc-2ad5-4674-8963-15725c01d1d2' },
	{ email: 'charlie@example.com', id: '14a2e6bd-2ad5-4674-5963-15725c01d1dg' },
]

type LoginSearch = {
	redirect?: string
}

const LoginPage = () => {
	const { t } = useTranslation()
	const navigate = useNavigate()
	const { redirect: redirectTo } = Route.useSearch()
	const { setCookies } = useCookies([COOKIE_NAMES.USER_ID])
	const [error, setError] = useState<string | null>(null)

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors, isSubmitting },
	} = useForm<LoginFormValues>()

	const onSubmit = (data: LoginFormValues) => {
		const found = USER_LIST.find((u) => u.email.toLowerCase() === data.email.toLowerCase())

		if (!found) {
			setError(t('login.errors.emailNotFound'))
			reset()
			return
		}

		setCookies(COOKIE_NAMES.USER_ID, found.id)
		navigate({ to: redirectTo ?? '/dashboard', replace: true })
	}

	return (
		<Container maxWidth="xs" sx={{ mt: 12 }}>
			<Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
				<Box sx={{ typography: 'h5', fontWeight: 700, mb: 3, textAlign: 'center' }}>
					{t('login.title')}
				</Box>

				{error && (
					<Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
						{error}
					</Alert>
				)}

				<Box
					component="form"
					onSubmit={handleSubmit(onSubmit)}
					noValidate
					sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
				>
					<TextField
						label={t('login.emailLabel')}
						type="email"
						fullWidth
						autoComplete="email"
						error={!!errors.email}
						helperText={errors.email?.message}
						{...register('email', {
							required: t('login.errors.emailRequired'),
							pattern: {
								value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
								message: t('login.errors.emailInvalid'),
							},
						})}
					/>

					<TextField
						label={t('login.passwordLabel')}
						type="password"
						fullWidth
						autoComplete="current-password"
						error={!!errors.password}
						helperText={errors.password?.message}
						{...register('password', {
							required: t('login.errors.passwordRequired'),
							minLength: { value: 6, message: t('login.errors.passwordMinLength') },
						})}
					/>

					<Button
						type="submit"
						variant="contained"
						size="large"
						fullWidth
						disabled={isSubmitting}
						sx={{ mt: 1 }}
					>
						{t('login.submitButton')}
					</Button>
				</Box>
			</Paper>
		</Container>
	)
}

export const Route = createFileRoute('/login/')({
	validateSearch: (search: Record<string, unknown>): LoginSearch => ({
		redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
	}),
	beforeLoad: ({ search }) => {
		if (getCookie(COOKIE_NAMES.USER_ID)) {
			throw redirect({ to: search.redirect ?? '/dashboard', replace: true })
		}
	},
	component: LoginPage,
})
