Add-Type -AssemblyName System.Drawing

$sourceDir = Join-Path $PSScriptRoot "Image frames"
$files = Get-ChildItem -Path $sourceDir -Filter "ezgif-frame-*.jpg" | Sort-Object Name

Write-Host "Starting high-pass edge sharpening on all $($files.Count) frames..."

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]99)

# 3x3 Sharpening kernel
# [  0, -0.5,  0  ]
# [ -0.5, 3.0, -0.5 ]
# [  0, -0.5,  0  ]

$count = 0
foreach ($file in $files) {
    $bmp = New-Object System.Drawing.Bitmap($file.FullName)
    $w = $bmp.Width
    $h = $bmp.Height

    $rect = New-Object System.Drawing.Rectangle(0, 0, $w, $h)
    $bmpData = $bmp.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadWrite, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    
    $stride = $bmpData.Stride
    $bytes = [Math]::Abs($stride) * $h
    $rgbValues = New-Object byte[] $bytes
    $resultValues = New-Object byte[] $bytes

    [System.Runtime.InteropServices.Marshal]::Copy($bmpData.Scan0, $rgbValues, 0, $bytes)
    [System.Array]::Copy($rgbValues, $resultValues, $bytes)

    # Apply fast edge enhancement on luminance
    $weightCenter = 2.2
    $weightNeighbor = -0.3

    for ($y = 1; $y -lt ($h - 1); $y++) {
        $rowCurrent = $y * $stride
        $rowPrev = ($y - 1) * $stride
        $rowNext = ($y + 1) * $stride

        for ($x = 1; $x -lt ($w - 1); $x++) {
            $idx = $rowCurrent + ($x * 3)

            for ($c = 0; $c -lt 3; $c++) {
                $cIdx = $idx + $c
                $val = ($rgbValues[$cIdx] * $weightCenter) +
                       ($rgbValues[$rowPrev + ($x * 3) + $c] * $weightNeighbor) +
                       ($rgbValues[$rowNext + ($x * 3) + $c] * $weightNeighbor) +
                       ($rgbValues[$rowCurrent + (($x - 1) * 3) + $c] * $weightNeighbor) +
                       ($rgbValues[$rowCurrent + (($x + 1) * 3) + $c] * $weightNeighbor)

                if ($val -lt 0) { $val = 0 }
                if ($val -gt 255) { $val = 255 }
                $resultValues[$cIdx] = [byte]$val
            }
        }
    }

    [System.Runtime.InteropServices.Marshal]::Copy($resultValues, 0, $bmpData.Scan0, $bytes)
    $bmp.UnlockBits($bmpData)

    $tempPath = $file.FullName + ".sharp.jpg"
    $bmp.Save($tempPath, $jpegCodec, $encoderParams)
    $bmp.Dispose()

    Remove-Item $file.FullName
    Move-Item $tempPath $file.FullName

    $count++
    if ($count % 40 -eq 0) {
        Write-Host "Sharpened $count / $($files.Count) frames..."
    }
}

Write-Host "Completed sharpening for all $($files.Count) frames!"
