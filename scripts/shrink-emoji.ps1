# Shrinks ChatGPT's custom emoji to app size, keeping the transparent background (PNG in, PNG out).
#   powershell -ExecutionPolicy Bypass -File scripts\shrink-emoji.ps1 -From "C:\path\to\emoji pngs" -To art\emoji
# Each name.png becomes a -Size x -Size name.png in -To (square; a non-square image is fitted and centered).
param(
  [Parameter(Mandatory)] [string] $From,
  [Parameter(Mandatory)] [string] $To,
  [int] $Size = 256
)
Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force $To | Out-Null
Get-ChildItem $From -File -Filter *.png | ForEach-Object {
  $src = [Drawing.Image]::FromFile($_.FullName)
  $scale = [Math]::Min($Size / $src.Width, $Size / $src.Height)
  $w = [int]($src.Width * $scale); $h = [int]($src.Height * $scale)
  $bmp = New-Object Drawing.Bitmap $Size, $Size, ([Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [Drawing.Graphics]::FromImage($bmp)
  $g.Clear([Drawing.Color]::Transparent)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.SmoothingMode = 'HighQuality'; $g.PixelOffsetMode = 'HighQuality'
  $g.DrawImage($src, [int](($Size - $w) / 2), [int](($Size - $h) / 2), $w, $h)
  $out = Join-Path $To $_.Name
  $bmp.Save($out, [Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose(); $src.Dispose()
  "{0} -> {1:N0} KB" -f $_.Name, ((Get-Item $out).Length / 1KB)
}
