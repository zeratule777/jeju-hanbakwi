# 로컬의 서버(8000)와 웹(3000)을 끕니다. start.ps1 로 켠 것도, 터미널에서 직접 켠 것도 끕니다.
# 포트를 쥔 프로세스와 그 자식까지(taskkill /T) 끄고, 위에서 그것을 다시 띄우는 부모(uvicorn 재시작 감시 · npm)도 함께 끕니다.
$root = $PSScriptRoot
$run = Join-Path $root '.run'

function Stop-Tree([int]$id) {
  if (Get-Process -Id $id -ErrorAction SilentlyContinue) { taskkill /T /F /PID $id 2>$null | Out-Null }
}

foreach ($s in @(@{ Name = '서버(api)'; Key = 'api'; Port = 8000 }, @{ Name = '웹(web)'; Key = 'web'; Port = 3000 })) {
  $stopped = $false
  $pidFile = Join-Path $run "$($s.Key).pid"
  if (Test-Path $pidFile) { Stop-Tree ([int](Get-Content $pidFile)); Remove-Item $pidFile; $stopped = $true }
  foreach ($c in @(Get-NetTCPConnection -State Listen -LocalPort $s.Port -ErrorAction SilentlyContinue)) {
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$($c.OwningProcess)"
    if (-not $proc) { continue }
    $parent = Get-CimInstance Win32_Process -Filter "ProcessId=$($proc.ParentProcessId)"
    if ($parent -and $parent.CommandLine -match 'uvicorn|next|npm') { Stop-Tree $parent.ProcessId }
    Stop-Tree $proc.ProcessId
    $stopped = $true
  }
  Start-Sleep -Milliseconds 500
  if (Get-NetTCPConnection -State Listen -LocalPort $s.Port -ErrorAction SilentlyContinue) {
    Write-Host "$($s.Name): 아직 $($s.Port) 포트가 쓰이고 있습니다. 작업 관리자에서 확인하세요." -ForegroundColor Red
  } elseif ($stopped) { Write-Host "$($s.Name): 껐습니다." -ForegroundColor Green }
  else { Write-Host "$($s.Name): 켜져 있지 않았습니다." }
}

exit 0
