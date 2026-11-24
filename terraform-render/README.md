# Render Terraform Configuration (`terraform-render`)

Manages your Render production stack (`areeb-twin-backend` + `areeb-twin-frontend`) via the official [`render-oss/render`](https://registry.terraform.io/providers/render-oss/render/latest) Terraform provider, while leaving the legacy AWS state in `../terraform` untouched.

## Import Existing Live Render Services
Your live services are already running on Render:
- **Backend:** `srv-dc2o2917lnhs73f16pu0`
- **Frontend:** `srv-dc2o3iss728c73b5ofgg`

To adopt them into Terraform state cleanly without recreating them:

```powershell
cd "d:\Rasovate Setup\twin\terraform-render"
$env:RENDER_API_KEY = "<your-render-api-key>"

terraform init
terraform import render_web_service.backend srv-dc2o2917lnhs73f16pu0
terraform import render_static_site.frontend srv-dc2o3iss728c73b5ofgg
terraform plan
```

Pass secret variables via `TF_VAR_*` or a git-ignored `terraform.tfvars` (`TF_VAR_database_url`, `TF_VAR_openrouter_api_key`, `TF_VAR_groq_api_key`, etc.).
