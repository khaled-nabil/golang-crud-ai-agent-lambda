import { useMutation } from '@tanstack/react-query'
import axios from 'axios'

import http from '../../../../utils/http'

import type { RecommendResponse } from '../../../../types/book'

export const useRecommendBooks = () =>
	useMutation<RecommendResponse, Error, string>({
		mutationFn: async (prompt) => {
			try {
				const { data } = await http.get<RecommendResponse>('/api/v1/book/recommendations', {
					params: { prompt },
				})
				return data
			} catch (err) {
				if (axios.isAxiosError(err) && err.response) {
					throw new Error(`Request failed: ${err.response.status} ${err.response.statusText}`)
				}
				throw err
			}
		},
	})
