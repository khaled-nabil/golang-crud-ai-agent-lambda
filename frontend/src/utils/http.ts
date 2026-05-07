import axios from 'axios'

const baseURL = (import.meta.env.VITE_SERVER as string) || window.location.origin

const http = axios.create({
	baseURL,
	headers: {
		Accept: 'application/json',
	},
})

export default http
