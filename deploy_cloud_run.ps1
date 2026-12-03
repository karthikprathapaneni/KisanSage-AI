# KisanSage AI — One-Command Google Cloud Run Public Deployment
param(
    [string]$ProjectId = "",
    [string]$Region = "asia-south1",
    [string]$ServiceName = "kisansage-ai",
    [string]$GeminiApiKey = ""
)

if (-not (Get-Command gcloud -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Google Cloud CLI (gcloud) is not installed." -ForegroundColor Red
    Write-Host "Install it via: winget install Google.CloudSDK" -ForegroundColor Yellow
    Write-Host "Or use Google Cloud Shell in your browser: https://shell.cloud.google.com" -ForegroundColor Cyan
    exit 1
}

if ($ProjectId -ne "") {
    gcloud config set project $ProjectId
}

$envVars = "AI_MODEL_NAME=gemini-2.5-flash,ALLOW_DEMO_FALLBACK=true,OFFLINE_MODE=false"
if ($GeminiApiKey -ne "") {
    $envVars = "$envVars,GEMINI_API_KEY=$GeminiApiKey"
}

Write-Host "Deploying KisanSage AI to Google Cloud Run ($Region)..." -ForegroundColor Green
gcloud run deploy $ServiceName `
    --source . `
    --region $Region `
    --allow-unauthenticated `
    --memory 1Gi `
    --port 8080 `
    --set-env-vars $envVars
