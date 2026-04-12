package app

import (
	"fmt"
	"os"

	"ai-agent/adapters/gemini"
	"ai-agent/adapters/ollama"
	"ai-agent/adapters/secrets"
	"ai-agent/handler"
	"ai-agent/repositories/db"
	"ai-agent/router"
	"ai-agent/usecase"

	"github.com/gin-gonic/gin"
)

// NewEngine wires all dependencies, registers routes, and returns a ready Gin engine.
func NewEngine() (*gin.Engine, error) {
	gin.SetMode(os.Getenv("GIN_MODE"))
	engine := gin.New()

	appConfig, err := secrets.NewSecretsManager()
	if err != nil {
		return nil, fmt.Errorf("failed to load secrets: %w", err)
	}

	geminiClient, err := gemini.NewGeminiAdapter(appConfig)
	if err != nil {
		return nil, fmt.Errorf("failed to initialize Gemini: %w", err)
	}

	fmt.Printf("Gemini client initialized with model: %v\n", geminiClient)

	ollamaClient, err := ollama.NewOllama()
	if err != nil {
		return nil, fmt.Errorf("failed to initialize Ollama: %w", err)
	}

	v, err := ollamaClient.EmbedSearchQuery("fdsa")
	if err != nil {
		return nil, fmt.Errorf("failed to embed search query: %w", err)
	}
	fmt.Printf("Ollama client initialized with model: %v\n", v)

	repository, err := db.NewPostgresRepo(appConfig)
	if err != nil {
		return nil, fmt.Errorf("failed to initialize DB: %w", err)
	}

	chatRepo := db.NewChatRepository(repository)
	bookRepo := db.NewBookRepository(repository)
	domainRepo := db.NewDomainRepository(repository)

	agentUsecase := usecase.NewAIAgentUsecase(geminiClient, chatRepo)
	bookUsecase := usecase.NewBookUsecase(ollamaClient, bookRepo)
	domainUsecase := usecase.NewDomainUsecase(domainRepo)
	errorHandler := usecase.NewErrorHandler()

	hh := handler.NewHealthHandler()
	ch := handler.NewChatHandler(agentUsecase, domainUsecase, errorHandler)
	bh := handler.NewBookHandler(bookUsecase, geminiClient, domainUsecase, errorHandler)

	r := router.New(engine, hh, ch, bh)
	r.Route()

	return engine, nil
}
