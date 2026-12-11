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

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]80)

$tonePresets = @(
  @(1.00, 1.00, 1.00, 0.00, 0.00, 0.00),
  @(1.06, 1.02, 0.94, 0.02, 0.01, -0.01),
  @(0.96, 1.01, 1.06, -0.01, 0.00, 0.02),
  @(1.07, 1.04, 0.96, 0.01, 0.01, 0.00),
  @(0.95, 0.98, 0.97, 0.02, 0.00, -0.01),
  @(1.03, 1.05, 0.97, 0.00, 0.02, -0.01),
  @(1.05, 0.99, 0.92, 0.03, 0.01, -0.02),
  @(0.99, 1.03, 1.04, -0.01, 0.01, 0.01)
)

$cropPresets = @(
  @(0.95, 0.95, 0.50, 0.50),
  @(0.86, 0.86, 0.25, 0.25),
  @(0.86, 0.86, 0.75, 0.25),
  @(0.86, 0.86, 0.25, 0.75),
  @(0.86, 0.86, 0.75, 0.75),
  @(0.82, 0.88, 0.20, 0.50),
  @(0.82, 0.88, 0.80, 0.50),
  @(0.88, 0.82, 0.50, 0.35)
)

$plateBgColors = @(
  @(0, 0, 0),
  @(212, 184, 148),
  @(30, 41, 59),
  @(22, 101, 52),
  @(15, 23, 42),
  @(120, 74, 42),
  @(241, 245, 249),
  @(154, 52, 18)
)
$plateRimColors = @(
  @(0, 0, 0),
  @(250, 250, 249),
  @(217, 164, 65),
  @(134, 239, 172),
  @(71, 85, 105),
  @(229, 211, 179),
  @(191, 219, 254),
  @(253, 186, 116)
)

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
    $plateSlot = [int]($entry.plateSlot % 8)

    $cw = [int]([Math]::Max(100, $src.Width * $c[0]))
    $ch = [int]([Math]::Max(100, $src.Height * $c[1]))
    $maxX = [Math]::Max(0, $src.Width - $cw)
    $maxY = [Math]::Max(0, $src.Height - $ch)
    $sx = [int]($maxX * $c[2])
    $sy = [int]($maxY * $c[3])

    $dest = New-Object System.Drawing.Bitmap($targetW, $targetH)
    $g = [System.Drawing.Graphics]::FromImage($dest)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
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

    if ($plateSlot -eq 0) {
      if ($entry.flipX) {
        [System.Drawing.Point[]]$destPts = @(
          (New-Object System.Drawing.Point($targetW, 0)),
          (New-Object System.Drawing.Point(0, 0)),
          (New-Object System.Drawing.Point($targetW, $targetH))
        )
        $g.DrawImage($src, $destPts, $srcRect, [System.Drawing.GraphicsUnit]::Pixel, $attrs)
      } else {
        $destRect = New-Object System.Drawing.Rectangle(0, 0, $targetW, $targetH)
        $g.DrawImage($src, $destRect, $sx, $sy, $cw, $ch, [System.Drawing.GraphicsUnit]::Pixel, $attrs)
      }
    } else {
      $bg = $plateBgColors[$plateSlot]
      $rim = $plateRimColors[$plateSlot]
      $bgColor = [System.Drawing.Color]::FromArgb(255, $bg[0], $bg[1], $bg[2])
      $rimColor = [System.Drawing.Color]::FromArgb(255, $rim[0], $rim[1], $rim[2])
      $g.Clear($bgColor)

      $shadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(55, 0, 0, 0))
      $rimBrush = New-Object System.Drawing.SolidBrush($rimColor)

      if ($plateSlot -eq 4 -or $plateSlot -eq 5) {
        [int]$padX = 28
        [int]$padY = 20
        [int]$innerPadX = 40
        [int]$innerPadY = 30
        [int]$outerW = $targetW - ($padX * 2)
        [int]$outerH = $targetH - ($padY * 2)
        [int]$innerW = $targetW - ($innerPadX * 2)
        [int]$innerH = $targetH - ($innerPadY * 2)
        $g.FillRectangle($shadowBrush, $padX + 4, $padY + 6, $outerW, $outerH)
        $g.FillRectangle($rimBrush, $padX, $padY, $outerW, $outerH)

        $innerRect = New-Object System.Drawing.Rectangle($innerPadX, $innerPadY, $innerW, $innerH)
        if ($entry.flipX) {
          [System.Drawing.Point[]]$pts = @(
            (New-Object System.Drawing.Point($innerRect.Right, $innerRect.Top)),
            (New-Object System.Drawing.Point($innerRect.Left, $innerRect.Top)),
            (New-Object System.Drawing.Point($innerRect.Right, $innerRect.Bottom))
          )
          $g.DrawImage($src, $pts, $srcRect, [System.Drawing.GraphicsUnit]::Pixel, $attrs)
        } else {
          $g.DrawImage($src, $innerRect, $sx, $sy, $cw, $ch, [System.Drawing.GraphicsUnit]::Pixel, $attrs)
        }
      } else {
        $dia = 324
        $ox = [int](($targetW - $dia) / 2)
        $oy = [int](($targetH - $dia) / 2)
        $g.FillEllipse($shadowBrush, $ox + 5, $oy + 7, $dia, $dia)
        $g.FillEllipse($rimBrush, $ox, $oy, $dia, $dia)

        $innerDia = 296
        $ix = [int](($targetW - $innerDia) / 2)
        $iy = [int](($targetH - $innerDia) / 2)
        $path = New-Object System.Drawing.Drawing2D.GraphicsPath
        $path.AddEllipse($ix, $iy, $innerDia, $innerDia)
        $g.SetClip($path)

        $innerRect = New-Object System.Drawing.Rectangle($ix, $iy, $innerDia, $innerDia)
        if ($entry.flipX) {
          [System.Drawing.Point[]]$pts = @(
            (New-Object System.Drawing.Point($innerRect.Right, $innerRect.Top)),
            (New-Object System.Drawing.Point($innerRect.Left, $innerRect.Top)),
            (New-Object System.Drawing.Point($innerRect.Right, $innerRect.Bottom))
          )
          $g.DrawImage($src, $pts, $srcRect, [System.Drawing.GraphicsUnit]::Pixel, $attrs)
        } else {
          $g.DrawImage($src, $innerRect, $sx, $sy, $cw, $ch, [System.Drawing.GraphicsUnit]::Pixel, $attrs)
        }
        $g.ResetClip()
        $path.Dispose()
      }

      $shadowBrush.Dispose()
      $rimBrush.Dispose()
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

Write-Output "Generated $count strict dish-matched plate-varied images in $OutDir"
