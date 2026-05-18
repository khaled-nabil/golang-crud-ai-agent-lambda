import { useEffect } from 'react'
import { getCurrentUser } from '@aws-amplify/auth'
import { Box, Container } from '@mui/material'
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { Authenticator, useAuthenticator } from '@aws-amplify/ui-react'

type LoginSearch = {
	redirect?: string
}

const RedirectWhenAuthenticated = ({ redirectTo }: { redirectTo?: string }) => {
	const navigate = useNavigate()
	const { authStatus } = useAuthenticator((ctx) => [ctx.authStatus])

	useEffect(() => {
		if (authStatus === 'authenticated') {
			navigate({ to: redirectTo ?? '/', replace: true })
		}
	}, [authStatus, navigate, redirectTo])

	return null
}

const LoginPage = () => {
	const { redirect: redirectTo } = Route.useSearch()

	return (
		<Container maxWidth="xs" sx={{ mt: 12 }}>
			<Box>
				<Authenticator formFields={{ signUp: { given_name: { isRequired: true } } }} />
				<RedirectWhenAuthenticated redirectTo={redirectTo} />
			</Box>
		</Container>
	)
}

export const Route = createFileRoute('/login/')({
	validateSearch: (search: Record<string, unknown>): LoginSearch => ({
		redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
	}),
	beforeLoad: async ({ search }) => {
		try {
			await getCurrentUser()
			throw redirect({ to: search.redirect ?? '/', replace: true })
		} catch {}
	},
	component: LoginPage,
})
