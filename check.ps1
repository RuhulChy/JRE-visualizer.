Add-Type -AssemblyName System.Drawing

$file = Join-Path $PSScriptRoot "Image frames\ezgif-frame-001.jpg"
$fi = Get-Item $file
$img = [System.Drawing.Image]::FromFile($fi.FullName)

Write-Host "=== Frame 001 Quality Report ==="
Write-Host "File size:" $fi.Length "bytes" ("({0:N1} KB)" -f ($fi.Length / 1024))
Write-Host "Dimensions:" $img.Width "x" $img.Height
Write-Host "H-DPI:" $img.HorizontalResolution
Write-Host "V-DPI:" $img.VerticalResolution
Write-Host "Pixel Format:" $img.PixelFormat

$img.Dispose()

# Also check a few more frames and get average file size
$allFrames = Get-ChildItem (Join-Path $PSScriptRoot "Image frames") -Filter "ezgif-frame-*.jpg"
$totalSize = ($allFrames | Measure-Object -Property Length -Sum).Sum
$avgSize = $totalSize / $allFrames.Count
Write-Host ""
Write-Host "=== All Frames Summary ==="
Write-Host "Total frames:" $allFrames.Count
Write-Host "Total size:" ("{0:N1} MB" -f ($totalSize / 1MB))
Write-Host "Average frame size:" ("{0:N1} KB" -f ($avgSize / 1024))
Write-Host "Smallest frame:" ("{0:N1} KB" -f (($allFrames | Sort-Object Length | Select-Object -First 1).Length / 1024))
Write-Host "Largest frame:" ("{0:N1} KB" -f (($allFrames | Sort-Object Length -Descending | Select-Object -First 1).Length / 1024))
