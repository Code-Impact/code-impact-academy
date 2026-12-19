# Your AWS backend, as code. Week 13 starting point: the same three things you set
# up by hand in week 11 — a registry, a role, and the running service.
#
# Read every block. Ask your agent to explain anything unclear. Then adjust it to
# match docs/INFRA-INVENTORY.md.
#
# First apply (App Runner needs an image to exist before it can start):
#   terraform apply -target=aws_ecr_repository.backend
#   ...push your image (week 11 commands)...
#   terraform plan     # READ IT
#   terraform apply

locals {
  name = var.app_name # week 19: make this environment-aware, e.g. format("%s-%s", var.app_name, terraform.workspace)
}

# ---------------------------------------------------------------------------
# 1. The registry — where your Docker image lives
# ---------------------------------------------------------------------------
resource "aws_ecr_repository" "backend" {
  name                 = format("%s-backend", local.name)
  image_tag_mutability = "MUTABLE" # :latest is re-pushed on every deploy (week 15)
  force_delete         = true      # lets `terraform destroy` remove it even with images inside

  image_scanning_configuration {
    scan_on_push = true # free basic vulnerability scan of every image
  }
}

# ---------------------------------------------------------------------------
# 2. The role that lets App Runner pull images from ECR
# ---------------------------------------------------------------------------
resource "aws_iam_role" "apprunner_ecr_access" {
  name = format("%s-apprunner-ecr-access", local.name)

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "build.apprunner.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "apprunner_ecr_access" {
  role       = aws_iam_role.apprunner_ecr_access.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSAppRunnerServicePolicyForECRAccess"
}

# ---------------------------------------------------------------------------
# 3. The running service
# ---------------------------------------------------------------------------
resource "aws_apprunner_service" "backend" {
  service_name = format("%s-backend", local.name)

  source_configuration {
    authentication_configuration {
      access_role_arn = aws_iam_role.apprunner_ecr_access.arn
    }

    auto_deployments_enabled = false # week 15: set to true so new :latest images deploy themselves

    image_repository {
      image_identifier      = format("%s:latest", aws_ecr_repository.backend.repository_url)
      image_repository_type = "ECR"

      image_configuration {
        port = tostring(var.container_port)

        # Plain, non-secret config only.
        runtime_environment_variables = {
          SUPABASE_URL = var.supabase_url
          PORT         = tostring(var.container_port)
        }

        # TODO week 13: your backend still needs its Supabase key. For now you may set it
        # by hand in the console. Week 19 moves it to Secrets Manager:
        # runtime_environment_secrets = {
        #   SUPABASE_SERVICE_ROLE_KEY = aws_secretsmanager_secret.supabase_service_key.arn
        # }
      }
    }
  }

  health_check_configuration {
    protocol = "HTTP"
    path     = var.health_check_path
  }

  instance_configuration {
    cpu    = var.cpu
    memory = var.memory
    # week 16: instance_role_arn = aws_iam_role.apprunner_instance.arn   (S3 access for CSV import)
  }

  depends_on = [aws_iam_role_policy_attachment.apprunner_ecr_access]
}

# ---------------------------------------------------------------------------
# Coming in later weeks — add each in its own file to keep things readable:
#   week 15  github-oidc.tf   OIDC provider + role for GitHub Actions
#   week 16  uploads.tf       S3 bucket, public-access block, CORS, lifecycle, instance role
#   week 17  weekly-email.tf  Lambda, schedule, SES identity, secret, roles
#   week 18  monitoring.tf    SNS topic, CloudWatch alarms, budget, log retention
# ---------------------------------------------------------------------------
