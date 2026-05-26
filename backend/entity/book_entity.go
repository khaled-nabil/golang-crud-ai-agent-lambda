package entity

import (
	"strings"

	"github.com/google/uuid"
)

type (
	BookEntity struct {
		ID            *uuid.UUID
		Year          int16
		RatingCount   int
		PageCount     int
		AverageRating float32
		Title         string
		Subtitle      string
		Description   string
		Thumb         string
		Authors       []BookAuthorEntity
		Categories    []BookCategoryEntity
		Embedding     []float32
	}

	BookAuthorEntity struct {
		ID   *uuid.UUID
		Name string
	}

	BookCategoryEntity struct {
		ID   *uuid.UUID
		Name string
	}

	BookRecommendationEntity struct {
		Description      string `json:"description" jsonschema:"description=Description of the set of books selected and the user's prompt,example=The user is looking for science fiction books with strong female protagonists. They enjoy fast-paced plots and well-developed characters."`
		RecommendedBooks []struct {
			ID     *uuid.UUID `json:"id" jsonschema:"description=ID of the recommended book, exactly from provided list,example=165b4046-7daf-466c-8430-7c6c2dc2e527"`
			Reason string     `json:"reason" jsonschema:"description=The reason this book was selected and how it matches the user's expectations,example=This book features a strong female protagonist in a fast-paced science fiction setting matching the user's preferences."`
		} `json:"recommended_books" jsonschema:"description=list of recommended books,type=array,maxLength=10,minLength=1"`
	}
)

func (b *BookEntity) GetAuthorNames() string {
	var names strings.Builder
	for _, author := range b.Authors {
		_, _ = names.WriteString(author.Name + ", ")
	}
	return names.String()
}

func (b *BookEntity) GetCategoryNames() string {
	var names strings.Builder
	for _, category := range b.Categories {
		_, _ = names.WriteString(category.Name + ", ")
	}
	return names.String()
}
