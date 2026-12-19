# Terraform settings, the AWS provider, and where Terraform keeps its state.
#
# Week 13: create the state bucket ONCE by hand (see the week 13 guide), then put
# its name below and run `terraform init`.

terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Remote state: a private, versioned S3 bucket. Never commit state files to git.
  backend "s3" {
    bucket       = "fitness-tfstate-YOURNAME" # TODO: your state bucket name
    key          = "fitness/terraform.tfstate"
    region       = "us-east-1"                # TODO: your region (must match the bucket)
    use_lockfile = true                       # stops two applies running at once
  }
}

provider "aws" {
  region = var.region

  # Every resource gets these tags — handy for finding (and deleting) things later.
  default_tags {
    tags = {
      Project   = "fitness-tracker"
      ManagedBy = "terraform"
    }
  }
}
