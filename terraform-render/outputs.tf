output "backend_service_id" {
  description = "Render Web Service ID"
  value       = render_web_service.backend.id
}

output "backend_url" {
  description = "Live Render Backend URL"
  value       = render_web_service.backend.url
}

output "frontend_service_id" {
  description = "Render Static Site ID"
  value       = render_static_site.frontend.id
}

output "frontend_url" {
  description = "Live Render Frontend URL"
  value       = render_static_site.frontend.url
}
