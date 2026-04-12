package main

import (
	"log"

	"ai-agent/app"

	"github.com/aws/aws-lambda-go/lambda"
	ginadapter "github.com/awslabs/aws-lambda-go-api-proxy/gin"
)

func main() {
	engine, err := app.NewEngine()
	if err != nil {
		log.Fatalf("Failed to initialize application: %v", err)
	}

	ginLambda := ginadapter.New(engine)
	lambda.Start(ginLambda.ProxyWithContext)
}
