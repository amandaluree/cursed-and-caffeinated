# Turns full-size PNG art into app-sized JPGs (same pixels, a fraction of the file size).
#   powershell -ExecutionPolicy Bypass -File scripts\compress-art.ps1 -From "C:\path\to\pngs" -To art\regulars
# Each name.png (or .jpg) becomes name.jpg in -To. Images wider than -MaxWidth are scaled down (2:3 kept).
param(
  [Parameter(Mandatory)] [string] $From,
  [Parameter(Mandatory)] [string] $To,
  [int] $Quality = 84,
  [int] $MaxWidth = 1024
)
Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force $To | Out-Null
$codec = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$params = New-Object Drawing.Imaging.EncoderParameters 1
$params.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]$Quality)
Get-ChildItem $From -File | Where-Object Extension -in '.png','.jpg','.jpeg' | ForEach-Object {
  $src = [Drawing.Image]::FromFile($_.FullName)
  $w = [Math]::Min($MaxWidth, $src.Width); $h = [int]($src.Height * $w / $src.Width)
  $bmp = New-Object Drawing.Bitmap $w, $h
  $g = [Drawing.Graphics]::FromImage($bmp); $g.InterpolationMode = 'HighQualityBicubic'; $g.DrawImage($src, 0, 0, $w, $h)
  $out = Join-Path $To ($_.BaseName + '.jpg')
  $bmp.Save($out, $codec, $params)
  $g.Dispose(); $bmp.Dispose(); $src.Dispose()
  "{0} -> {1:N0} KB" -f $_.Name, ((Get-Item $out).Length / 1KB)
}
