import type { RecommendResponse } from '../../../../types/book'

export interface HistoryEntry {
	prompt: string
	data: RecommendResponse
}

export interface FormValues {
	prompt: string
}
