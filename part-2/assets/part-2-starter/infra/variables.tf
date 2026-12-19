# Inputs. Set real values in terraform.tfvars (copied from terraform.tfvars.example).
# Never put secrets here — secret VALUES are set by hand in Secrets Manager.

variable "region" {
  description = "AWS region for everything in this project."
  type        = string
  default     = "us-east-1"
}

variable "app_name" {
  description = "Prefix for resource names, e.g. fitness."
  type        = string
  default     = "fitness"
}

variable "container_port" {
  description = "Port your backend listens on inside the container."
  type        = number
  default     = 8000
}

variable "health_check_path" {
  description = "Path App Runner calls to check the backend is healthy."
  type        = string
  default     = "/health"
}

variable "cpu" {
  description = "App Runner vCPU. Keep it small — this is a learning project."
  type        = string
  default     = "0.25 vCPU"
}

variable "memory" {
  description = "App Runner memory."
  type        = string
  default     = "0.5 GB"
}

variable "supabase_url" {
  description = "Your Supabase project URL. Not a secret."
  type        = string
}

variable "frontend_origin" {
  description = "Your Vercel URL, used for CORS (week 16+), e.g. https://my-app.vercel.app"
  type        = string
}
