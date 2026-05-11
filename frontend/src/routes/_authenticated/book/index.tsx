import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/book/')({
	beforeLoad: () => {
		throw redirect({ to: '/book/recommend', replace: true })
	},
})
