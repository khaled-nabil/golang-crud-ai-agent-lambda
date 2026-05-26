package app

import (
	"fmt"
	"os"

	"ai-agent/adapters/gemini"
	"ai-agent/adapters/ollama"
	openai_adapter "ai-agent/adapters/openai"
	"ai-agent/adapters/secrets"
	"ai-agent/handler"
	"ai-agent/repositories/db"
	"ai-agent/router"
	"ai-agent/usecase"

	_interface "ai-agent/interface"

	"github.com/gin-gonic/gin"
)

const (
	OLLAMA_HOST          = "OLLAMA_HOST"
	OLLAMA_GEN_MODEL_ID  = "OLLAMA_GEN_MODEL_ID"
	OLLAMA_EMBD_MODEL_ID = "OLLAMA_EMBD_MODEL_ID"
	GEMINI_GEN_MODEL_ID  = "GEMINI_GEN_MODEL_ID"
	GEMINI_EMBD_MODEL_ID = "GEMINI_EMBD_MODEL_ID"
)

// NewEngine wires all dependencies, registers routes, and returns a ready Gin engine.
func NewEngine() (*gin.Engine, error) {
	gin.SetMode(os.Getenv("GIN_MODE"))
	engine := gin.New()

	appConfig, err := secrets.NewSecretsManager()
	if err != nil {
		return nil, fmt.Errorf("failed to load secrets: %w", err)
	}

	var llmClient _interface.AgentAdapter

	if ollamaHost, p := os.LookupEnv(OLLAMA_HOST); p {
		genModel, p := os.LookupEnv(OLLAMA_GEN_MODEL_ID)
		if !p {
			return nil, fmt.Errorf("initialize OpenAI - generative model required")
		}
		embdModel, p := os.LookupEnv(OLLAMA_EMBD_MODEL_ID)
		if !p {
			return nil, fmt.Errorf("initialize OpenAI - embedding model required")
		}
		llmClient, err = openai_adapter.NewOpenAIAdapter(ollamaHost, genModel, embdModel)
		if err != nil {
			return nil, fmt.Errorf("initialize OpenAI: %w", err)
		}
	}

	if llmClient == nil {
		genModel, p := os.LookupEnv(GEMINI_GEN_MODEL_ID)
		if !p {
			return nil, fmt.Errorf("initialize OpenAI - generative model required")
		}
		embdModel, p := os.LookupEnv(GEMINI_EMBD_MODEL_ID)
		if !p {
			return nil, fmt.Errorf("initialize OpenAI - embedding model required")
		}

		llmClient, err = gemini.NewGeminiAdapter(genModel, embdModel, appConfig)
		if err != nil {
			return nil, fmt.Errorf("failed to initialize Gemini: %w", err)
		}

	}

	ollamaClient, err := ollama.NewOllama()
	if err != nil {
		return nil, fmt.Errorf("failed to initialize Ollama: %w", err)
	}

	repository, err := db.NewPostgresRepo(appConfig)
	if err != nil {
		return nil, fmt.Errorf("failed to initialize DB: %w", err)
	}

	chatRepo := db.NewChatRepository(repository)
	bookRepo := db.NewBookRepository(repository)
	domainRepo := db.NewDomainRepository(repository)

	agentUsecase := usecase.NewAIAgentUsecase(llmClient, chatRepo)
	bookUsecase := usecase.NewBookUsecase(ollamaClient, bookRepo)
	domainUsecase := usecase.NewDomainUsecase(domainRepo)
	errorHandler := usecase.NewErrorHandler()

	hh := handler.NewHealthHandler()
	ch := handler.NewChatHandler(agentUsecase, domainUsecase, errorHandler)
	bh := handler.NewBookHandler(bookUsecase, llmClient, domainUsecase, errorHandler)

	r := router.New(engine, hh, ch, bh)
	r.Route()

	return engine, nil
}
