# Makefile

.PHONY: build  deploy-frontend

build:
	@if [ -z "$(NVM_DIR)" ]; then echo "NVM_DIR is required"; exit 1; fi
	. "$(NVM_DIR)/nvm.sh" && nvm use && npm ci && npm run build

deploy-frontend: build
	@if [ -z "$(FRONTEND_BUCKET_NAME)" ]; then echo "FRONTEND_BUCKET_NAME is required"; exit 1; fi
	aws s3 sync dist $(FRONTEND_BUCKET_NAME)
