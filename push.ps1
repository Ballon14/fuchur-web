# ============================================================
# push.ps1 — Auto commit & push ke GitHub
# Usage: .\push.ps1 "pesan commit"
# Example: .\push.ps1 "feat: selesai Phase 1 - foundation"
# ============================================================

param(
    [Parameter(Mandatory=$false)]
    [string]$Message = "chore: task completed $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
)

Set-Location $PSScriptRoot

Write-Host "`n🔍 Mengecek perubahan..." -ForegroundColor Cyan
git status --short

$changes = git status --porcelain
if (-not $changes) {
    Write-Host "✅ Tidak ada perubahan untuk di-commit." -ForegroundColor Yellow
    exit 0
}

Write-Host "`n📦 Staging semua perubahan..." -ForegroundColor Cyan
git add -A

Write-Host "`n💾 Commit: $Message" -ForegroundColor Cyan
git commit -m $Message

Write-Host "`n🚀 Push ke GitHub..." -ForegroundColor Cyan
git push origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ Berhasil push ke GitHub!" -ForegroundColor Green
    Write-Host "🔗 https://github.com/Ballon14/fuchur-web" -ForegroundColor Blue
} else {
    Write-Host "`n❌ Gagal push. Cek koneksi atau autentikasi GitHub." -ForegroundColor Red
}
