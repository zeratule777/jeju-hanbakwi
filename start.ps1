# 로컬에서 서버(api, 8000)와 웹(web, 3000)을 뒤에서 켭니다. 끄기는 .\stop.ps1
# 처음 한 번은 설치(파이썬 가상환경 · pip · npm)까지 알아서 합니다.
# 창을 띄우지 않고 켜므로, 화면에 찍히던 기록은 .run 폴더의 로그 파일에 남습니다(git 에 안 올림).
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$run = Join-Path $root '.run'
New-Item -ItemType Directory -Force $run | Out-Null

function Get-ListenPid([int]$port) {
  (Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -First 1).OwningProcess
}

# 1) 설치 — 이미 되어 있으면 건너뜀
$py = Join-Path $root 'api\.venv\Scripts\python.exe'
if (-not (Test-Path $py)) {
  Write-Host '서버: 파이썬 가상환경을 만들고 패키지를 설치합니다...'
  Push-Location (Join-Path $root 'api')
  python -m venv .venv
  & $py -m pip install -r requirements-dev.txt
  Pop-Location
}
if (-not (Test-Path (Join-Path $root 'web\node_modules'))) {
  Write-Host '웹: npm install 을 실행합니다...'
  Push-Location (Join-Path $root 'web')
  npm install
  Pop-Location
}

# 비밀 값 파일은 스크립트가 만들 수 없습니다. 없으면 무엇을 해야 하는지만 알려 주고 멈춥니다.
$missing = @()
if (-not (Test-Path (Join-Path $root 'api\.env'))) { $missing += 'api\.env  (api\.env.example 을 복사해 값 채우기)' }
if (-not (Test-Path (Join-Path $root 'web\.env.local'))) { $missing += 'web\.env.local  (NEXT_PUBLIC_API_URL · NEXT_PUBLIC_SUPABASE_URL · NEXT_PUBLIC_SUPABASE_ANON_KEY)' }
if ($missing) {
  Write-Host '설정 파일이 없어 켜지 않았습니다:' -ForegroundColor Yellow
  $missing | ForEach-Object { Write-Host "  - $_" }
  exit 1
}

# 2) 켜기 — 그 포트가 이미 쓰이고 있으면 켜진 것으로 보고 건너뜀
$services = @(
  @{ Name = '서버(api)'; Key = 'api'; Port = 8000; Url = 'http://localhost:8000/docs'
     File = $py; Args = @('-m', 'uvicorn', 'main:app', '--reload', '--port', '8000') },
  @{ Name = '웹(web)'; Key = 'web'; Port = 3000; Url = 'http://localhost:3000'
     File = 'npm.cmd'; Args = @('run', 'dev') }
)
foreach ($s in $services) {
  if (Get-ListenPid $s.Port) { Write-Host "$($s.Name): 이미 켜져 있습니다 → $($s.Url)"; continue }
  $p = Start-Process -FilePath $s.File -ArgumentList $s.Args -WorkingDirectory (Join-Path $root $s.Key) -WindowStyle Hidden -PassThru `
    -RedirectStandardOutput (Join-Path $run "$($s.Key).log") -RedirectStandardError (Join-Path $run "$($s.Key).err.log")
  Set-Content (Join-Path $run "$($s.Key).pid") $p.Id
  Write-Host "$($s.Name): 켜는 중..." -NoNewline
  $ok = $false
  for ($i = 0; $i -lt 60; $i++) {   # 웹은 처음 켤 때 몇 초 걸립니다
    Start-Sleep -Seconds 1
    if (Get-ListenPid $s.Port) { $ok = $true; break }
    if ($p.HasExited) { break }
  }
  if ($ok) { Write-Host " 켜짐 → $($s.Url)" -ForegroundColor Green }
  else { Write-Host " 켜지지 않았습니다. 로그를 보세요: .run\$($s.Key).err.log" -ForegroundColor Red }
}
Write-Host '끄려면: .\stop.ps1'

exit 0
