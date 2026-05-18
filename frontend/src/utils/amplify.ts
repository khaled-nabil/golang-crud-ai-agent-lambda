import { Amplify } from 'aws-amplify'

export const connectAmplify = () =>
	Amplify.configure({
		Auth: {
			Cognito: {
				userPoolClientId: import.meta.env.VITE_COGNITO_USER_POOL_CLIENT_ID,
				userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID,
				userPoolEndpoint: import.meta.env.VITE_COGNITO_ENDPOINT,
			},
		},
	})
