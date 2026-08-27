Add-Type -AssemblyName System.Drawing

$sourceDir = Join-Path $PSScriptRoot "Image frames"
$targetWidth = 2560
$targetHeight = 1440

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]98)

$files = Get-ChildItem -Path $sourceDir -Filter "ezgif-frame-*.jpg" | Sort-Object Name

Write-Host "Found $($files.Count) frames. Starting 2K upscaling (2560x1440) with HighQualityBicubic..."

$count = 0
foreach ($file in $files) {
    $tempPath = $file.FullName + ".tmp.jpg"
    $srcImg = [System.Drawing.Image]::FromFile($file.FullName)
    
    $destBitmap = New-Object System.Drawing.Bitmap($targetWidth, $targetHeight, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $destBitmap.SetResolution(96.0, 96.0)
    
    $g = [System.Drawing.Graphics]::FromImage($destBitmap)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    
    $g.DrawImage($srcImg, 0, 0, $targetWidth, $targetHeight)
    $g.Dispose()
    $srcImg.Dispose()
    
    $destBitmap.Save($tempPath, $jpegCodec, $encoderParams)
    $destBitmap.Dispose()
    
    Remove-Item $file.FullName
    Move-Item $tempPath $file.FullName
    
    $count++
    if ($count % 40 -eq 0) {
        Write-Host "Upscaled $count / $($files.Count) frames to 2K..."
    }
}

Write-Host "Completed 2K upscaling for all $($files.Count) frames successfully!"
