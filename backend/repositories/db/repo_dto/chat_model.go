package repo_dto

import (
	"ai-agent/entity"
	"time"

	"github.com/jackc/pgx/v5/pgtype"
)

type (
	ChatModel struct {
		ID       *pgtype.UUID `db:"id"`
		UserID   pgtype.UUID  `db:"user_id"`
		Message  string       `db:"message"`
		Response string       `db:"response"`
		CreateAt *time.Time   `db:"created_at"`
	}

	ChatEmbeddingModel struct {
		*ChatModel
		Embedding []float32 `db:"embedding"`
	}
)

func (c *ChatModel) ChatToHistoryContext() *entity.ChatHistoryEntity {
	return &entity.ChatHistoryEntity{
		UserInput: c.Message,
		Response:  c.Response,
	}
}

func ChatListToHistoryContextList(c []ChatModel) []entity.ChatHistoryEntity {
	var history []entity.ChatHistoryEntity

	for _, chat := range c {
		history = append(history, *chat.ChatToHistoryContext())
	}

	return history
}
