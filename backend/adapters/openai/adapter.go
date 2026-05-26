package openai_adapter

import (
	"ai-agent/entity"
	"context"
	"encoding/json"
	"fmt"
	"strings"

	"github.com/invopop/jsonschema"
	"github.com/openai/openai-go/v3"
	"github.com/openai/openai-go/v3/option"
)

type OpenAIAdapter struct {
	client          *openai.Client
	generativeModel string
	embeddingModel  string
}

var (
	temperature   = float64(0.2)
	maxTokens     = int64(1024)
	embeddingSize = int64(768)
)

const (
	embeddingQueryTaskType     = "search_query: "
	embeddingRetrievalTaskType = "search_document: "
)

type ChatResp struct {
	Answer string `json:"answer" jsonschema:"description=Direct response to the user's prompt answering teh question"`
	Reason string `json:"reason" jsonschema:"description=Reason behind the response and why did it make sense"`
}

func NewOpenAIAdapter(host, gen, embd string) (*OpenAIAdapter, error) {
	ctx := context.Background()

	c := openai.NewClient(
		option.WithBaseURL(fmt.Sprintf("%s%s", host, "/v1")),
	)

	if _, err := c.Models.Get(ctx, gen); err != nil {
		return nil, fmt.Errorf("OpenAI Generative Model %w", err)
	}

	if _, err := c.Models.Get(ctx, embd); err != nil {
		return nil, fmt.Errorf("OpenAI Embedding Model %w", err)
	}

	return &OpenAIAdapter{
		client:          &c,
		generativeModel: gen,
		embeddingModel:  embd,
	}, nil
}

func (g *OpenAIAdapter) sendChatWithHistory(systemPrompt string, history []openai.ChatCompletionMessageParamUnion) (*openai.ChatCompletion, error) {
	ctx := context.Background()

	h := []openai.ChatCompletionMessageParamUnion{
		openai.DeveloperMessage(systemPrompt),
	}

	h = append(h, history...)

	var ChatRespSchema = generateSchema[ChatResp]()

	s, err := g.client.Chat.Completions.New(ctx, openai.ChatCompletionNewParams{
		Model:               g.generativeModel,
		MaxCompletionTokens: openai.Int(maxTokens),
		Temperature:         openai.Float(temperature),
		Messages:            h,
		ResponseFormat: openai.ChatCompletionNewParamsResponseFormatUnion{
			OfJSONSchema: &openai.ResponseFormatJSONSchemaParam{
				JSONSchema: openai.ResponseFormatJSONSchemaJSONSchemaParam{
					Name:        "response",
					Description: openai.String("Respose about the user query"),
					Strict:      openai.Bool(true),
					Schema:      ChatRespSchema,
				},
			},
		},
	})

	return s, err
}

func (g *OpenAIAdapter) Chat(userInput string, systemPrompt string, history []entity.ChatHistoryEntity) (*entity.ChatHistoryEntity, error) {
	if userInput == "" {
		return nil, fmt.Errorf("user input or response is empty")
	}

	h := transformHistoryToContent(history)

	h = append(h, openai.UserMessage(userInput))

	resp, err := g.sendChatWithHistory(systemPrompt, h)
	if err != nil {
		return nil, fmt.Errorf("openai error sending user's query: %w", err)
	}

	if len(resp.Choices) == 0 {
		return nil, fmt.Errorf("openai no response received")
	}

	var tr ChatResp

	err = json.Unmarshal([]byte(resp.Choices[0].Message.Content), &tr)
	if err != nil {
		return nil, fmt.Errorf("openai unmarshall response %w", err)
	}

	return &entity.ChatHistoryEntity{
		UserInput: userInput,
		Response:  tr.Answer,
	}, nil
}

func (g *OpenAIAdapter) EmbedMessage(t string) ([]float32, error) {
	result, err := g.client.Embeddings.New(
		context.Background(),
		openai.EmbeddingNewParams{
			Model:      g.embeddingModel,
			Input:      openai.EmbeddingNewParamsInputUnion{OfString: openai.String(fmt.Sprint(embeddingQueryTaskType, t))},
			Dimensions: openai.Int(embeddingSize),
		},
	)
	if err != nil {
		return nil, fmt.Errorf("openai embed message: %w", err)
	}

	f32Embedding := make([]float32, len(result.Data[0].Embedding))

	for i, v := range result.Data[0].Embedding {
		f32Embedding[i] = float32(v)
	}

	return f32Embedding, nil
}

func (g *OpenAIAdapter) EmbedConverastion(h *entity.ChatHistoryEntity) ([]float32, error) {
	result, err := g.client.Embeddings.New(
		context.Background(),
		openai.EmbeddingNewParams{
			Model: g.embeddingModel,
			Input: openai.EmbeddingNewParamsInputUnion{OfString: openai.String(
				fmt.Sprint(embeddingRetrievalTaskType, "user input: ", h.UserInput, "assistant response: %s", h.Response),
			)},
			Dimensions: openai.Int(embeddingSize),
		},
	)
	if err != nil {
		return nil, fmt.Errorf("openai embed coversation: %w", err)
	}

	f32Embedding := make([]float32, len(result.Data[0].Embedding))

	for i, v := range result.Data[0].Embedding {
		f32Embedding[i] = float32(v)
	}

	return f32Embedding, nil
}

func (g *OpenAIAdapter) RecommendBookFromList(userPrompt, systemPrompt string, books []entity.BookEntity) (*entity.BookRecommendationEntity, error) {
	ctx := context.Background()

	var contextBuilder strings.Builder
	_, err := contextBuilder.WriteString("REFERENCE DOCUMENTS:\n")
	if err != nil {
		return nil, fmt.Errorf("openai write reference documents: %w", err)
	}
	for _, b := range books {
		_, err = contextBuilder.WriteString(transformBookToPrompt(&b))
		if err != nil {
			return nil, fmt.Errorf("openai transform book to prompt: %w", err)
		}
	}

	prompt := []openai.ChatCompletionMessageParamUnion{
		openai.SystemMessage(systemPrompt),
		openai.SystemMessage(contextBuilder.String()),
		openai.SystemMessage("nREMINDER: Use ONLY the books listed above for your suggestions."),
		openai.UserMessage(userPrompt),
	}

	var BookRecommendationRespSchema = generateSchema[entity.BookRecommendationEntity]()

	resp, err := g.client.Chat.Completions.New(ctx, openai.ChatCompletionNewParams{
		MaxCompletionTokens: openai.Int(maxTokens),
		Temperature:         openai.Float(temperature),
		ResponseFormat: openai.ChatCompletionNewParamsResponseFormatUnion{
			OfJSONSchema: &openai.ResponseFormatJSONSchemaParam{
				JSONSchema: openai.ResponseFormatJSONSchemaJSONSchemaParam{
					Name:        "response",
					Description: openai.String("Recommended and reranked books according to the user prompt extracted from the sent list"),
					Strict:      openai.Bool(true),
					Schema:      BookRecommendationRespSchema},
			},
		},
		Messages: prompt,
		Model:    g.generativeModel,
	}, nil)
	if err != nil {
		return nil, fmt.Errorf("openai get recommendations: %w", err)
	}

	if len(resp.Choices) == 0 {
		return nil, fmt.Errorf("openai no response received")
	}

	var recommendation entity.BookRecommendationEntity

	err = json.Unmarshal([]byte(resp.Choices[0].Message.Content), &recommendation)
	if err != nil {
		return nil, fmt.Errorf("parsing model response into DTO: %w", err)
	}
	return &recommendation, nil
}

func transformHistoryToContent(h []entity.ChatHistoryEntity) []openai.ChatCompletionMessageParamUnion {
	var history []openai.ChatCompletionMessageParamUnion

	for _, item := range h {
		if item.UserInput != "" {
			history = append(history, openai.UserMessage(item.UserInput))
		}
		if item.Response != "" {
			history = append(history, openai.AssistantMessage(item.Response))
		}
	}
	return history
}

func transformBookToPrompt(b *entity.BookEntity) string {
	bookID := ""
	if b.ID != nil {
		bookID = b.ID.String()
	}

	return fmt.Sprintf("--- BOOK ID: %s ---\nTitle: %s\nAuthor: %s\nGenre: %s\nSummary: %s\n\n", bookID, b.Title, b.GetAuthorNames(), b.GetCategoryNames(), b.Description)
}

func generateSchema[T any]() interface{} {
	// Structured Outputs uses a subset of JSON schema
	// These flags are necessary to comply with the subset
	reflector := jsonschema.Reflector{
		AllowAdditionalProperties: false,
		DoNotReference:            true,
	}
	var v T
	schema := reflector.Reflect(v)
	return schema
}
