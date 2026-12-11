param(
  [Parameter(Mandatory=$true)][string]$ManifestPath,
  [Parameter(Mandatory=$true)][string]$BaseDir,
  [Parameter(Mandatory=$true)][string]$OutDir
)

Add-Type -AssemblyName System.Drawing

if (-not (Test-Path $OutDir)) {
  New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
}

$manifest = Get-Content -Raw -Path $ManifestPath | ConvertFrom-Json

# JPEG encoder setup
$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]78)

# 12 distinct subtle culinary lighting/color-grade presets (brightness/contrast/warmth)
$tonePresets = @(
  @(1.00, 1.00, 1.00, 0.00, 0.00, 0.00), # natural
  @(1.06, 1.02, 0.94, 0.02, 0.01, -0.01), # warm saffron
  @(0.96, 1.00, 1.06, -0.01, 0.00, 0.02), # crisp studio
  @(1.08, 1.04, 0.96, 0.01, 0.01, 0.00), # bright sunlit
  @(0.94, 0.98, 0.96, 0.02, 0.00, -0.01), # rich editorial
  @(1.03, 1.06, 0.97, 0.00, 0.02, -0.01), # vibrant herb
  @(1.05, 0.99, 0.92, 0.03, 0.01, -0.02), # golden spice
  @(0.98, 1.03, 1.04, -0.01, 0.01, 0.01), # cool marble
  @(1.07, 1.01, 1.01, 0.02, 0.00, 0.00), # warm cafe
  @(0.95, 0.97, 1.03, 0.00, -0.01, 0.02), # moody slate
  @(1.04, 1.04, 0.95, 0.01, 0.02, -0.01), # citrus glow
  @(1.01, 0.98, 0.94, 0.02, 0.01, -0.01)  # roasted amber
)

# 12 distinct framing/crop boxes (widthFrac, heightFrac, xShiftFrac, yShiftFrac)
$cropPresets = @(
  @(0.94, 0.94, 0.50, 0.50),
  @(0.86, 0.86, 0.25, 0.25),
  @(0.86, 0.86, 0.75, 0.25),
  @(0.86, 0.86, 0.25, 0.75),
  @(0.86, 0.86, 0.75, 0.75),
  @(0.80, 0.80, 0.50, 0.50),
  @(0.82, 0.88, 0.20, 0.50),
  @(0.82, 0.88, 0.80, 0.50),
  @(0.88, 0.82, 0.50, 0.20),
  @(0.88, 0.82, 0.50, 0.80),
  @(0.76, 0.76, 0.35, 0.65),
  @(0.76, 0.76, 0.65, 0.35)
)

# Cache source bitmaps in memory
$baseCache = @{}
$targetW = 480
$targetH = 360
$count = 0

try {
  foreach ($entry in $manifest) {
    $outFile = Join-Path $OutDir ($entry.id + ".jpg")
    $basePath = Join-Path $BaseDir $entry.baseFile
    if (-not $baseCache.ContainsKey($basePath)) {
      $srcBmp = [System.Drawing.Bitmap]::FromFile($basePath)
      $baseCache[$basePath] = $srcBmp
    }
    $src = $baseCache[$basePath]

    $c = $cropPresets[$entry.cropSlot % $cropPresets.Count]
    $t = $tonePresets[$entry.toneSlot % $tonePresets.Count]

    $cw = [int]([Math]::Max(100, $src.Width * $c[0]))
    $ch = [int]([Math]::Max(100, $src.Height * $c[1]))
    $maxX = [Math]::Max(0, $src.Width - $cw)
    $maxY = [Math]::Max(0, $src.Height - $ch)
    $sx = [int]($maxX * $c[2])
    $sy = [int]($maxY * $c[3])

    $dest = New-Object System.Drawing.Bitmap($targetW, $targetH)
    $g = [System.Drawing.Graphics]::FromImage($dest)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    $cm = New-Object System.Drawing.Imaging.ColorMatrix
    $cm.Matrix00 = [float]$t[0]
    $cm.Matrix11 = [float]$t[1]
    $cm.Matrix22 = [float]$t[2]
    $cm.Matrix33 = 1.0
    $cm.Matrix40 = [float]$t[3]
    $cm.Matrix41 = [float]$t[4]
    $cm.Matrix42 = [float]$t[5]
    $cm.Matrix44 = 1.0

    $attrs = New-Object System.Drawing.Imaging.ImageAttributes
    $attrs.SetColorMatrix($cm)

    $srcRect = New-Object System.Drawing.Rectangle($sx, $sy, $cw, $ch)
    if ($entry.flipX) {
      $destPts = @(
        (New-Object System.Drawing.Point($targetW, 0)),
        (New-Object System.Drawing.Point(0, 0)),
        (New-Object System.Drawing.Point($targetW, $targetH))
      )
      $g.DrawImage($src, $destPts, $srcRect, [System.Drawing.GraphicsUnit]::Pixel, $attrs)
    } else {
      $destRect = New-Object System.Drawing.Rectangle(0, 0, $targetW, $targetH)
      $g.DrawImage($src, $destRect, $sx, $sy, $cw, $ch, [System.Drawing.GraphicsUnit]::Pixel, $attrs)
    }

    $dest.Save($outFile, $jpegCodec, $encParams)
    $attrs.Dispose()
    $g.Dispose()
    $dest.Dispose()
    $count++
  }
} finally {
  foreach ($bmp in $baseCache.Values) {
    $bmp.Dispose()
  }
}

Write-Output "Generated $count unique dish images in $OutDir"
