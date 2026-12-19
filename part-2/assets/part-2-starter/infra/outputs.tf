# Values Terraform prints after apply. Read them with `terraform output`.

output "ecr_repository_url" {
  description = "Push your image here (docker tag / docker push)."
  value       = aws_ecr_repository.backend.repository_url
}

output "backend_url" {
  description = "Public HTTPS URL of the backend. Put this in Vercel's backend-URL env var."
  value       = format("https://%s", aws_apprunner_service.backend.service_url)
}

output "apprunner_service_arn" {
  description = "Needed for pause/resume and some CLI commands."
  value       = aws_apprunner_service.backend.arn
}
