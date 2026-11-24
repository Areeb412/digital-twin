locals {
  frontend_custom_domains = var.custom_domain != "" ? [{ name = var.custom_domain }] : []

  backend_env_vars = merge(
    {
      PYTHON_VERSION             = { value = "3.12.8" }
      ENVIRONMENT                = { value = "production" }
      ALLOW_SQLITE_FALLBACK      = { value = "false" }
      LLM_PROVIDER_ORDER         = { value = "groq,openrouter,ollama" }
      ENABLE_OPENROUTER_FALLBACK = { value = "true" }
      OPENROUTER_FREE_MODEL      = { value = "openrouter/free" }
      OPENROUTER_FALLBACK_MODELS = { value = "openrouter/free,google/gemma-4-26b-a4b-it:free,nvidia/nemotron-3-ultra-550b-a55b:free" }
      GROQ_MODEL                 = { value = "openai/gpt-oss-20b" }
      GROQ_FALLBACK_MODELS       = { value = "qwen/qwen3.8-27b,openai/gpt-oss-120b" }
      BOOKING_LINK               = { value = var.booking_link }
      CORS_ORIGINS               = { value = var.cors_origins }
      DATABASE_URL               = { value = var.database_url }
      OPENROUTER_API_KEY         = { value = var.openrouter_api_key }
      GROQ_API_KEY               = { value = var.groq_api_key }
    },
    var.ntfy_topic != "" ? { NTFY_TOPIC = { value = var.ntfy_topic } } : {},
    var.telegram_bot_token != "" ? { TELEGRAM_BOT_TOKEN = { value = var.telegram_bot_token } } : {},
    var.telegram_chat_id != "" ? { TELEGRAM_CHAT_ID = { value = var.telegram_chat_id } } : {},
    var.discord_webhook_url != "" ? { DISCORD_WEBHOOK_URL = { value = var.discord_webhook_url } } : {},
  )
}

resource "render_web_service" "backend" {
  name              = "areeb-twin-backend"
  plan              = "free"
  region            = var.region
  root_directory    = "backend"
  health_check_path = "/health"
  start_command     = "uvicorn app.main:app --host 0.0.0.0 --port $PORT"

  runtime_source = {
    native_runtime = {
      auto_deploy   = true
      branch        = var.branch
      build_command = "pip install -r requirements.txt"
      repo_url      = var.repo_url
      runtime       = "python"
    }
  }

  env_vars = local.backend_env_vars
}

resource "render_static_site" "frontend" {
  name           = "areeb-twin-frontend"
  root_directory = "frontend"
  build_command  = "npm ci && npm run build"
  publish_path   = "out"
  repo_url       = var.repo_url
  branch         = var.branch
  auto_deploy    = true

  headers = [
    {
      path  = "/frames/*"
      name  = "Cache-Control"
      value = "public, max-age=31536000, immutable"
    }
  ]

  custom_domains = local.frontend_custom_domains

  env_vars = {
    NODE_VERSION        = { value = "22.14.0" }
    NEXT_PUBLIC_API_URL = { value = var.backend_url }
  }
}
