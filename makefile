.PHONY: init plan apply linit lplan lapply ldeploy localstack

# Terraform
init:
	cd .tf && terraform init

plan:
	cd .tf && terraform plan -out=tfplan.plan

apply:
	cd .tf && terraform apply tfplan.plan

linit:
	cd .tf && S3_HOSTNAME=localhost tflocal init -backend-config="force_path_style=true" -reconfigure

lplan:
	cd .tf && S3_HOSTNAME=localhost tflocal plan -out=tfplan.plan

lapply:
	cd .tf && S3_HOSTNAME=localhost tflocal apply tfplan.plan

ldeploy:
	make lplan && make lapply

localstack:
	PERSISTENCE=1 LOCALSTACK_VOLUME_DIR=".localstack/state" localstack start -d
