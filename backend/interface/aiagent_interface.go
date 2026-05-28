package _interface

import (
	"ai-agent/entity"
)

type (
	AgentAdapter interface {
		Chat(userInput string, systemPrompt string, h []entity.ChatHistoryEntity) (*entity.ChatHistoryEntity, error)
		EmbedQuery(t string) ([]float32, error)
		EmbedDocument(t string) ([]float32, error)
		RecommendBookFromList(userPrompt, systemPrompt string, b []entity.BookEntity) (*entity.BookRecommendationEntity, error)
	}

	AgentUsecase interface {
		SendMessageWithHistory(userID, message, systemPrompt string) (string, error)
	}
)
