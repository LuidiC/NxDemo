[CmdletBinding()]
param(
  [string]$BaseUrl = 'http://127.0.0.1:3105',
  [string]$ProjectPath = (Get-Location).Path,
  [switch]$Smoke,
  [string]$EvidencePath
)
$ErrorActionPreference = 'Stop'
if ($BaseUrl -notmatch '^http://127\.0\.0\.1:\d+$') { throw 'Use uma URL de loopback com porta explícita.' }
$ProjectPath = (Resolve-Path -LiteralPath $ProjectPath).Path
$node = (Get-Command node -ErrorAction Stop).Source
$version = (& $node --version).Trim()
if ($version -ne 'v24.23.0') { throw "Configure Node 24.23.0 antes da demonstração. Versão atual: $version" }
$timer = [Diagnostics.Stopwatch]::StartNew()
$started = [DateTime]::UtcNow.ToString('o')
$checks = [Collections.Generic.List[object]]::new()
$id = $null
function Add-Check([string]$Name, [bool]$Passed) {
  if (-not $Passed) { throw "Validação reprovada: $Name" }
  $checks.Add([pscustomobject]@{ name = $Name; passed = $true })
}
try {
  $statusText = & $node (Join-Path $ProjectPath 'deploy/deploy.cjs') status | Out-String
  if ($LASTEXITCODE -ne 0) { throw 'Não foi possível consultar o container.' }
  $status = $statusText | ConvertFrom-Json
  $health = Invoke-RestMethod "$BaseUrl/api/health" -TimeoutSec 10
  Add-Check 'health' ($health.status -eq 'ok')
  $list = Invoke-RestMethod "$BaseUrl/api/todos" -TimeoutSec 10
  Add-Check 'consulta de tarefas' ($null -ne $list.total)
  $title = 'Demonstração TP1 ' + [Guid]::NewGuid().ToString('N').Substring(0, 12)
  $body = @{ title = $title } | ConvertTo-Json -Compress
  $created = Invoke-RestMethod "$BaseUrl/api/todos" -Method Post -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($body)) -TimeoutSec 10
  $id = $created.id
  Add-Check 'criação' ($null -ne $id -and $created.title -eq $title)
  $read = Invoke-RestMethod "$BaseUrl/api/todos/$id" -TimeoutSec 10
  Add-Check 'consulta pelo ID retornado' ($read.id -eq $id -and $read.title -eq $title)
  $completed = Invoke-RestMethod "$BaseUrl/api/todos/$id/complete" -Method Patch -TimeoutSec 10
  Add-Check 'conclusão' ($completed.id -eq $id -and $completed.completed -eq $true)
  $statistics = Invoke-RestMethod "$BaseUrl/api/todos/statistics" -TimeoutSec 10
  Add-Check 'estatísticas' ($statistics.total -ge 1 -and $statistics.completed -ge 1)
  $deleted = Invoke-WebRequest "$BaseUrl/api/todos/$id" -Method Delete -UseBasicParsing -TimeoutSec 10
  Add-Check 'exclusão da tarefa criada' ($deleted.StatusCode -eq 204)
  $id = $null
  $smokeResult = $null
  if ($Smoke) {
    $smokeText = & $node (Join-Path $ProjectPath 'deploy/smoke.cjs') $BaseUrl | Out-String
    if ($LASTEXITCODE -ne 0) { throw 'Smoke tests reprovados.' }
    $smokeResult = $smokeText | ConvertFrom-Json
    Add-Check 'dez smoke tests' ($smokeResult.passed -eq 10)
  }
  $summary = [ordered]@{ containerId = $status.Id; imageId = $status.Image; health = $status.State.Health.Status; version = $status.Config.Labels.'org.opencontainers.image.version'; revision = $status.Config.Labels.'org.opencontainers.image.revision'; run = $status.Config.Labels.'io.github.luidic.nxdemo.run'; attempt = $status.Config.Labels.'io.github.luidic.nxdemo.attempt'; ports = $status.HostConfig.PortBindings }
  $result = [ordered]@{ startedAtUtc = $started; finishedAtUtc = [DateTime]::UtcNow.ToString('o'); durationMs = $timer.ElapsedMilliseconds; node = $version; baseUrl = $BaseUrl; checks = $checks; smoke = $smokeResult; status = $summary; cleanup = 'Somente a tarefa criada foi excluída.' }
  $json = $result | ConvertTo-Json -Depth 12
  if ($EvidencePath) { $json | Set-Content -LiteralPath $EvidencePath -Encoding utf8 }
  $json
} finally {
  if ($null -ne $id) {
    try { $null = Invoke-WebRequest "$BaseUrl/api/todos/$id" -Method Delete -UseBasicParsing -TimeoutSec 10 }
    catch { Write-Warning "Não foi possível remover a tarefa de demonstração $id. Remova somente esse ID após conferir sua origem." }
  }
  $timer.Stop()
}
