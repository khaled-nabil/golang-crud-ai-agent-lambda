.PHONY: init plan apply localinit localplan localapply

# Terraform
init:
	cd .tf && terraform init

plan:
	cd .tf && terraform plan -out=tfplan.plan

apply:
	cd .tf && terraform apply tfplan.plan

localinit:
	cd .tf && S3_HOSTNAME=localhost tflocal init

localplan:
	cd .tf && S3_HOSTNAME=localhost tflocal plan -out=tfplan.plan

localapply:
	cd .tf && S3_HOSTNAME=localhost tflocal apply tfplan.plan