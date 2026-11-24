variable "render_api_key" {
  description = "Render API key (can also be supplied via RENDER_API_KEY env var)"
  type        = string
  sensitive   = true
  default     = null
}

variable "render_owner_id" {
  description = "Render workspace/team owner ID (tea-...)"
  type        = string
  default     = "tea-dc2n3qbncjis73dfbcs0"
}

variable "repo_url" {
  description = "GitHub repository URL linked to Render"
  type        = string
  default     = "https://github.com/Areeb412/digital-twin"
}

variable "branch" {
  description = "Git branch that triggers Render auto-deploys"
  type        = string
  default     = "main"
}

variable "region" {
  description = "Render deployment region"
  type        = string
  default     = "oregon"
}

variable "backend_url" {
  description = "Public URL of the Render backend web service"
  type        = string
  default     = "https://areeb-twin-backend.onrender.com"
}

variable "cors_origins" {
  description = "Comma-separated allowed CORS origins on the backend"
  type        = string
  default     = "https://areeb-twin-frontend.onrender.com"
}

variable "custom_domain" {
  description = "Optional Hostinger custom subdomain for the frontend static site (e.g. areeb.rastify.org)"
  type        = string
  default     = ""
}

variable "database_url" {
  description = "Neon PostgreSQL connection string with pgvector enabled"
  type        = string
  sensitive   = true
}

variable "openrouter_api_key" {
  description = "OpenRouter API key for free LLM inference"
  type        = string
  sensitive   = true
}

variable "groq_api_key" {
  description = "Groq API key for automatic free LLM failover"
  type        = string
  sensitive   = true
}

variable "booking_link" {
  description = "GoHighLevel discovery call booking URL"
  type        = string
  default     = "https://api.leadconnectorhq.com/widget/bookings/areeb-sajid-ai-discovery"
}

variable "ntfy_topic" {
  description = "Optional ntfy.sh free notification topic"
  type        = string
  default     = ""
}

variable "telegram_bot_token" {
  description = "Optional Telegram bot token"
  type        = string
  sensitive   = true
  default     = ""
}

variable "telegram_chat_id" {
  description = "Optional Telegram chat ID"
  type        = string
  default     = ""
}

variable "discord_webhook_url" {
  description = "Optional Discord webhook URL"
  type        = string
  sensitive   = true
  default     = ""
}
