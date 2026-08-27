Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Bitmap]::FromFile((Join-Path $PSScriptRoot "Image frames\ezgif-frame-001.jpg"))
$pixel = $img.GetPixel(10, 10)
Write-Host "Top-Left Background RGB: R=" $pixel.R "G=" $pixel.G "B=" $pixel.B
$hex = "#{0:X2}{1:X2}{2:X2}" -f $pixel.R, $pixel.G, $pixel.B
Write-Host "Hex Color:" $hex
$img.Dispose()
