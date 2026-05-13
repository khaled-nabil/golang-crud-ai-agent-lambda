package handler_dto

import (
	"ai-agent/entity"
)

type (
	BookRequest struct {
		Title         string   `json:"title"`
		Subtitle      string   `json:"subtitle"`
		Authors       []string `json:"authors"`
		Categories    []string `json:"categories"`
		Thumbnail     string   `json:"thumbnail"`
		Description   string   `json:"description"`
		Year          int16    `json:"published_year"`
		AverageRating float32  `json:"average_rating"`
		RatingsCount  int      `json:"ratings_count"`
		PagesCount    int      `json:"num_pages"`
	}

	BookResponse struct {
		ID            string                 `json:"id"`
		Title         string                 `json:"title"`
		Subtitle      string                 `json:"subtitle"`
		Description   string                 `json:"description"`
		Authors       []BookAuthorResponse   `json:"authors"`
		Categories    []BookCategoryResponse `json:"categories"`
		Thumb         string                 `json:"thumbnail"`
		Year          int16                  `json:"published_year"`
		AverageRating float32                `json:"average_rating"`
		RatingCount   int                    `json:"ratings_count"`
		PageCount     int                    `json:"num_pages"`
	}

	BookAuthorResponse struct {
		ID   string `json:"id"`
		Name string `json:"name"`
	}

	BookCategoryResponse struct {
		ID   string `json:"id"`
		Name string `json:"name"`
	}

	RecommendResponseDTO struct {
		Description string                    `json:"description"`
		Books       []RecommendedBookResponse `json:"books"`
	}

	RecommendedBookResponse struct {
		*BookResponse
		Reason string `json:"reason"`
	}
)

func (r *BookRequest) ToBookEntity() *entity.BookEntity {
	var authors []entity.BookAuthorEntity
	var categories []entity.BookCategoryEntity

	for _, author := range r.Authors {
		authors = append(authors, entity.BookAuthorEntity{
			Name: author,
		})
	}

	for _, category := range r.Categories {
		categories = append(categories, entity.BookCategoryEntity{
			Name: category,
		})
	}

	return &entity.BookEntity{
		Title:         r.Title,
		Subtitle:      r.Subtitle,
		Authors:       authors,
		Categories:    categories,
		Description:   r.Description,
		Year:          r.Year,
		AverageRating: r.AverageRating,
		RatingCount:   r.RatingsCount,
		PageCount:     r.PagesCount,
	}
}

func BookEntityToBookResponse(book *entity.BookEntity) *BookResponse {
	authors := make([]BookAuthorResponse, len(book.Authors))
	for i, author := range book.Authors {
		authors[i] = BookAuthorResponse{
			ID:   author.ID.String(),
			Name: author.Name,
		}
	}

	categories := make([]BookCategoryResponse, len(book.Categories))
	for i, category := range book.Categories {
		categories[i] = BookCategoryResponse{
			ID:   category.ID.String(),
			Name: category.Name,
		}
	}

	return &BookResponse{
		ID:            book.ID.String(),
		Title:         book.Title,
		Subtitle:      book.Subtitle,
		Description:   book.Description,
		Authors:       authors,
		Categories:    categories,
		Thumb:         book.Thumb,
		Year:          book.Year,
		AverageRating: book.AverageRating,
		RatingCount:   book.RatingCount,
		PageCount:     book.PageCount,
	}
}
