param(
  [string]$OutputDirectory=(Join-Path $PSScriptRoot '..\assets\images'),
  [string]$Source=(Join-Path $PSScriptRoot '..\assets\brand\lethe-logo.png')
)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$sourceImage=[Drawing.Bitmap]::new((Resolve-Path -LiteralPath $Source).Path)
$background=[Drawing.ColorTranslator]::FromHtml('#151D2A')
# The supplied square master has a transparent margin around the circular emblem.
$margin=[int][Math]::Floor($sourceImage.Width * 0.10)
$crop=[Drawing.Rectangle]::new($margin,$margin,$sourceImage.Width-2*$margin,$sourceImage.Height-2*$margin)
function Write-Asset([string]$filename,[int]$size,[bool]$opaque,[double]$fraction,[bool]$mono=$false){
  $pixelFormat=if($opaque){[Drawing.Imaging.PixelFormat]::Format24bppRgb}else{[Drawing.Imaging.PixelFormat]::Format32bppArgb}
  $bitmap=[Drawing.Bitmap]::new($size,$size,$pixelFormat)
  $g=[Drawing.Graphics]::FromImage($bitmap)
  try{
    $g.SmoothingMode=[Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode=[Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.Clear($(if($opaque){$background}else{[Drawing.Color]::Transparent}))
    if($mono){
      # Android themed icon: simplified crescent and open book, as an alpha mask.
      $g.ScaleTransform($size/432.0,$size/432.0)
      $pen=[Drawing.Pen]::new([Drawing.Color]::White,12)
      $pen.StartCap=[Drawing.Drawing2D.LineCap]::Round;$pen.EndCap=[Drawing.Drawing2D.LineCap]::Round;$pen.LineJoin=[Drawing.Drawing2D.LineJoin]::Round
      $moon=[Drawing.Drawing2D.GraphicsPath]::new()
      $book=[Drawing.Drawing2D.GraphicsPath]::new()
      try{
        $g.DrawEllipse($pen,82,82,268,268)
        $moon.AddBezier(220,125,171,132,164,199,211,209)
        $moon.AddBezier(211,209,240,217,263,201,270,181)
        $moon.AddBezier(270,181,230,208,193,162,220,125)
        $moon.CloseFigure();$g.FillPath([Drawing.Brushes]::White,$moon)
        $book.AddBezier(144,236,171,229,198,232,216,250)
        $book.AddBezier(216,250,234,232,261,229,288,236)
        $book.AddLine(288,236,288,291)
        $book.AddBezier(288,291,261,284,234,287,216,305)
        $book.AddBezier(216,305,198,287,171,284,144,291)
        $book.CloseFigure();$g.DrawPath($pen,$book);$g.DrawLine($pen,216,250,216,305)
      }finally{$moon.Dispose();$book.Dispose();$pen.Dispose()}
    }elseif($fraction -gt 0){
      $diameter=[int][Math]::Round($size*$fraction)
      $offset=[int][Math]::Floor(($size-$diameter)/2)
      $destination=[Drawing.Rectangle]::new($offset,$offset,$diameter,$diameter)
      $g.DrawImage($sourceImage,$destination,$crop,[Drawing.GraphicsUnit]::Pixel)
    }
    $target=Join-Path $OutputDirectory $filename
    $bitmap.Save($target,[Drawing.Imaging.ImageFormat]::Png)
  }finally{$g.Dispose();$bitmap.Dispose()}
}
try{
  # iOS uses the opaque square; Android masks the adaptive foreground separately.
  Write-Asset 'icon.png' 1024 $true 0.88
  Write-Asset 'android-icon-foreground.png' 512 $false 0.64
  Write-Asset 'android-icon-background.png' 512 $true 0
  Write-Asset 'android-icon-monochrome.png' 432 $false 0 $true
  Write-Asset 'splash-icon.png' 1024 $false 0.64
  Write-Asset 'favicon.png' 48 $true 0.92
  Write-Asset 'lethe-mark.png' 512 $false 0.98
}finally{$sourceImage.Dispose()}
