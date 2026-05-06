import { useCookies as useReactCookies } from 'react-cookie'

export const COOKIE_NAMES = {
	USER_ID: 'user_id',
	THEME: 'theme',
} as const

type CookieName = (typeof COOKIE_NAMES)[keyof typeof COOKIE_NAMES]

type CookieValues = {
	[COOKIE_NAMES.USER_ID]?: string
	[COOKIE_NAMES.THEME]?: 'light' | 'dark'
}

const useCookies = (cookieNames: CookieName[]) => {
	const [cookies, setCookies, removeCookie] = useReactCookies<CookieName, CookieValues>(cookieNames)

	return { cookies, setCookies, removeCookie }
}

export { useCookies }
