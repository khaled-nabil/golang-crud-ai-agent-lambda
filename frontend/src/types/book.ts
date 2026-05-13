export interface Book {
	id: string
	year: number
	ratingCount: number
	pageCount: number
	averageRating: number
	title: string
	subtitle: string
	description: string
	thumb: string
	authors: Author[]
	categories: Category[]
}

export interface Author {
	id: string
	name: string
}

export interface Category {
	id: string
	name: string
}

export interface RecommendBook extends Book {
	reason: string
}

export interface RecommendResponse {
	description: string
	books: RecommendBook[]
}
