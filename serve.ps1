param(
  [int]$Port = 8080
)

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Start()

Write-Host "24 Gram Panchayat Grievance Prototype running at http://localhost:$Port/" -ForegroundColor Green
Write-Host "Try QR URL directly: http://localhost:$Port/register?gp=07" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop." -ForegroundColor Yellow

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
}

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $ReqPath = $Context.Request.Url.AbsolutePath.TrimStart('/')
    if ([string]::IsNullOrEmpty($ReqPath) -or $ReqPath -eq "register") {
      $ReqPath = "index.html"
    }

    $FilePath = Join-Path $Root ($ReqPath -replace '/', '\')
    if (-not (Test-Path $FilePath -PathType Leaf)) {
      $FilePath = Join-Path $Root "index.html"
    }

    $Ext = [System.IO.Path]::GetExtension($FilePath).ToLowerInvariant()
    $ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }

    $Bytes = [System.IO.File]::ReadAllBytes($FilePath)
    $Context.Response.ContentType = $ContentType
    $Context.Response.ContentLength64 = $Bytes.Length
    $Context.Response.StatusCode = 200
    $Context.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    $Context.Response.OutputStream.Close()
  }
} finally {
  $Listener.Stop()
}
