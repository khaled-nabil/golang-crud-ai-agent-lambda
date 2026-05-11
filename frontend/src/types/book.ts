export interface Book {
	title: string
	author: string
	genre: string
	summary: string
	reason: string
}

export interface RecommendResponse {
	description: string
	recommended_books: Book[]
}
