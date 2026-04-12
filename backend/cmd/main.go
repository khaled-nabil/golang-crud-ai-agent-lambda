package main

import (
	"log"

	"ai-agent/app"
)

func main() {
	engine, err := app.NewEngine()
	if err != nil {
		log.Fatalf("Failed to initialize application: %v", err)
	}

	if err := engine.Run(":8080"); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
