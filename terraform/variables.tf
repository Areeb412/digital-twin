variable "project_name" {
  description = "Name prefix for all resources"
  type        = string
  validation {
    condition     = can(regex("^[a-z0-9-]+$", var.project_name))
    error_message = "Project name must contain only lowercase letters, numbers, and hyphens."
  }
}

variable "environment" {
  description = "Environment name (dev, test, prod)"
  type        = string
  validation {
    condition     = contains(["dev", "test", "prod"], var.environment)
    error_message = "Environment must be one of: dev, test, prod."
  }
}

variable "openai_api_key" {
  description = "OpenAI API key"
  type        = string
  sensitive   = true
}

variable "lambda_timeout" {
  description = "Lambda function timeout in seconds"
  type        = number
  default     = 60
}

variable "api_throttle_burst_limit" {
  description = "API Gateway throttle burst limit"
  type        = number
  default     = 10
}

variable "api_throttle_rate_limit" {
  description = "API Gateway throttle rate limit"
  type        = number
  default     = 5
}

variable "use_custom_domain" {
  description = "Attach a custom domain to CloudFront"
  type        = bool
  default     = false
}

variable "root_domain" {
  description = "Apex domain name, e.g. mydomain.com"
  type        = string
  default     = ""
}

variable "openrouter_api_key" {
  description = "OpenRouter API key"
  type        = string
  sensitive   = true
}

variable "model_name" {
  description = "Model Name"
  type        = string
}

variable "model_fallbacks" {
  description = "Model Fallbacks"
  type        = string
}

variable "calendly_link" {
  description = "Calendly Link"
  type        = string
}

variable "linkedin_url" {
  description = "LinkedIn URL"
  type        = string
}

variable "owner_email" {
  description = "Owner Email"
  type        = string
}

variable "smtp_user" {
  description = "SMTP User Email"
  type        = string
}

variable "smtp_pass" {
  description = "SMTP Password"
  type        = string
  sensitive   = true
}

variable "pushover_user_key" {
  description = "Pushover User Key"
  type        = string
  sensitive   = true
}

variable "pushover_app_token" {
  description = "Pushover App Token"
  type        = string
  sensitive   = true
}