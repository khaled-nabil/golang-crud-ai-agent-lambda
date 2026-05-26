# Makefile

.PHONY: build lint deps deploy-lambda test

# Install dependencies
deps:
	go install github.com/golangci/golangci-lint/cmd/golangci-lint@latest

# Run linter
lint:
	golangci-lint run ./...

test:
	go test -v ./...

build:
	mkdir -p ./.build
	GOOS=linux GOARCH=amd64 CGO_ENABLED=0 GOFLAGS=-trimpath go build -mod=readonly -ldflags='-s -w' -o ./.build/bootstrap ./cmd/lambda-handler/main.go
	zip -j ./.build/archive.zip ./.build/bootstrap

deploy-lambda: build
	@if [ -z "$(FUNCTION_NAME)" ]; then echo "FUNCTION_NAME is required"; exit 1; fi
	aws lambda update-function-code --function-name "$(FUNCTION_NAME)" --zip-file fileb://./.build/archive.zip
