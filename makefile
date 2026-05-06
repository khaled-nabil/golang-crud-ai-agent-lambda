.PHONY: init plan apply deploy-lambda linit lplan lapply ldeploy localstack

FUNCTION_NAME=ai-agent
FRONTEND_BUCKET_NAME=s3://agent-frontend-dev-frontend

# Terraform
init:
	cd .tf && terraform init

plan:
	cd .tf && terraform plan -out=tfplan.plan

apply:
	cd .tf && terraform apply tfplan.plan

deploy-lambda:
	@if [ -z "$(FUNCTION_NAME)" ]; then echo "FUNCTION_NAME is required"; exit 1; fi
	$(MAKE) -C backend deploy-lambda FUNCTION_NAME="$(FUNCTION_NAME)"

deploy-frontend:
	@if [ -z "$(FRONTEND_BUCKET_NAME)" ]; then echo "FRONTEND_BUCKET_NAME is required"; exit 1; fi
	$(MAKE) -C frontend deploy-frontend FRONTEND_BUCKET_NAME="$(FRONTEND_BUCKET_NAME)"

linit:
	cd .tf && S3_HOSTNAME=localhost tflocal init -backend-config="force_path_style=true" -reconfigure

lplan:
	cd .tf && S3_HOSTNAME=localhost tflocal plan -out=tfplan.plan

lapply:
	cd .tf && S3_HOSTNAME=localhost tflocal apply tfplan.plan

ldeploy:
	make lplan && make lapply

localstack:
	DEBUG=1 EXTRA_CORS_ALLOWED_ORIGINS=http://localhost:5173 PERSISTENCE=1 LOCALSTACK_VOLUME_DIR=".localstack/state" localstack start -d
