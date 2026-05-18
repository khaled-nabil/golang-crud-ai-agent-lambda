import { queryOptions } from '@tanstack/react-query'
import { signOut, fetchUserAttributes } from 'aws-amplify/auth'

const queryKey = ['user_attributes']

export const createUserQueryOptions = () =>
	queryOptions({
		queryKey,
		queryFn: async () => {
			const { given_name, email } = await fetchUserAttributes()

			if (!given_name || !email) {
				console.error('Authentication', { cause: 'user info corrupt' })
				await signOut()
			}

			return {
				given_name,
				email,
			}
		},
		select: (data) => ({
			name: data.given_name!,
			email: data.email!,
		}),
	})
