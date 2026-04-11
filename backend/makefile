# Makefile

.PHONY: build lint deps

# Install dependencies
deps:
	go install github.com/golangci/golangci-lint/cmd/golangci-lint@latest

# Run linter
lint:
	golangci-lint run ./...

build:
	GOOS=linux GOARCH=amd64 CGO_ENABLED=0 GOFLAGS=-trimpath go build -mod=readonly -ldflags='-s -w' -o ./.build/bootstrap ./cmd/main.go
	zip -j ./.build/archive.zip ./.build/bootstrap
