package handler

import (
	"ai-agent/entity"
	"ai-agent/handler/handler_dto"
	_interface "ai-agent/interface"
	"fmt"
	"log"
	"net/http"
	"slices"

	"ai-agent/entity/errormodels"

	"github.com/gin-gonic/gin"
)

type BookHandler struct {
	bu       _interface.BookUsecase
	au       _interface.AgentAdapter
	du       _interface.DomainUsecase
	errorMgr errormodels.Errors
}

const (
	BookDomain = "book"
)

func NewBookHandler(bu _interface.BookUsecase, au _interface.AgentAdapter, du _interface.DomainUsecase, e errormodels.Errors) *BookHandler {
	return &BookHandler{
		bu:       bu,
		au:       au,
		du:       du,
		errorMgr: e,
	}
}

func (b *BookHandler) CreateBook(c *gin.Context) {
	var rq handler_dto.BookRequest
	if err := c.BindJSON(&rq); err != nil {
		b.handleError(c, errormodels.ErrBadRequest, err.Error())
		return
	}

	err := b.bu.Insert(rq.ToBookEntity())
	if err != nil {
		b.handleError(c, errormodels.ErrGeneric, err.Error())
		return
	}

	c.JSON(http.StatusCreated, handler_dto.BookRequest{
		Title:         rq.Title,
		Subtitle:      rq.Subtitle,
		Authors:       rq.Authors,
		Categories:    rq.Categories,
		Description:   rq.Description,
		Year:          rq.Year,
		AverageRating: rq.AverageRating,
		RatingsCount:  rq.RatingsCount,
		PagesCount:    rq.PagesCount,
	})
}

func (b *BookHandler) GetBookRecommendations(c *gin.Context) {
	query := c.Query("query")
	if query == "" {
		b.handleError(c, errormodels.ErrBadRequest, "query is required", "Get Parameter \"prompt\" is required")
		return
	}

	books, err := b.bu.SearchForRelevantBooksByUserQuery(query)
	if err != nil {
		b.handleError(c, errormodels.ErrGeneric, err.Error())
		return
	}

	sysIns, err := b.du.GetInstructions(BookDomain)
	if err != nil {
		b.handleError(c, errormodels.ErrGeneric, err.Error())
		return
	}

	recommendations, err := b.au.RecommendBookFromList(query, sysIns, books)
	if err != nil {
		b.handleError(c, errormodels.ErrGeneric, err.Error())
		return
	}

	enriched, errors := enrichBookRecommendations(recommendations, books)
	if len(errors) > 0 {
		b.handleError(c, errormodels.ErrGeneric, "Some books could not be enriched with details: "+fmt.Sprint(errors))
		return
	}

	c.JSON(http.StatusOK, enriched)
}

func (b *BookHandler) SearchForRelevantBooks(c *gin.Context) {
	query := c.Query("query")
	if query == "" {
		b.handleError(c, errormodels.ErrBadRequest, "query is required", "Get Parameter \"prompt\" is required")
		return
	}

	books, err := b.bu.SearchForRelevantBooksByUserQuery(query)
	if err != nil {
		b.handleError(c, errormodels.ErrGeneric, err.Error())
		return
	}

	resp := make([]*handler_dto.BookResponse, len(books))
	for i, book := range books {
		resp[i] = handler_dto.BookEntityToBookResponse(&book)
	}

	c.JSON(http.StatusOK, resp)
}

func (ctrl *BookHandler) handleError(c *gin.Context, code errormodels.ErrorCodes, debugMsg string, userMessage ...string) {
	log.Printf("Error [%s]: %s", code, debugMsg)

	formatted := ctrl.errorMgr.GetFormattedError(code, userMessage...)

	c.AbortWithStatusJSON(formatted.Code, gin.H{
		"message": formatted.Message,
	})
}

func enrichBookRecommendations(r *entity.BookRecommendationEntity, books []entity.BookEntity) (*handler_dto.RecommendResponseDTO, []error) {
	recommendedBooks := make([]handler_dto.RecommendedBookResponse, 0, len(r.RecommendedBooks))
	err := make([]error, 0)

	for _, rec := range r.RecommendedBooks {
		index := slices.IndexFunc(books, func(b entity.BookEntity) bool {
			return *b.ID == *rec.ID
		})

		if index == -1 {
			err = append(err, fmt.Errorf("%s", *rec.ID))
			continue
		}

		recommendedBooks = append(recommendedBooks, handler_dto.RecommendedBookResponse{
			BookResponse: handler_dto.BookEntityToBookResponse(&books[index]),
			Reason:       rec.Reason,
		})
	}
	return &handler_dto.RecommendResponseDTO{Description: r.Description, Books: recommendedBooks}, err
}
