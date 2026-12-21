param([string]$OutputDirectory=(Join-Path $PSScriptRoot '..\assets\images'))
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
function Draw-ReadingMark([string]$filename,[int]$size,[bool]$background,[bool]$monochrome,[bool]$mark){
 $bitmap=[Drawing.Bitmap]::new($size,$size,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
 $g=[Drawing.Graphics]::FromImage($bitmap)
 try{
  $g.SmoothingMode=[Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear($(if($background){[Drawing.ColorTranslator]::FromHtml('#151D2A')}else{[Drawing.Color]::Transparent}))
  if($mark){
   $g.ScaleTransform($size/1024.0,$size/1024.0)
   $wine=[Drawing.SolidBrush]::new($(if($monochrome){[Drawing.Color]::White}else{[Drawing.ColorTranslator]::FromHtml('#A8BFE7')}))
   $light=[Drawing.SolidBrush]::new($(if($monochrome){[Drawing.Color]::White}else{[Drawing.ColorTranslator]::FromHtml('#F1F4F8')}))
   $left=[Drawing.Drawing2D.GraphicsPath]::new();$right=[Drawing.Drawing2D.GraphicsPath]::new()
   try{
    # Two deliberately distinct open-book pages with a visible fold at the centre.
    $left.StartFigure();$left.AddBezier(245,303,327,284,418,299,497,355)
    $left.AddLine(497,355,497,694);$left.AddBezier(497,694,418,638,327,627,245,646)
    $left.AddLine(245,646,245,303);$left.CloseFigure()
    $right.StartFigure();$right.AddBezier(527,355,606,299,697,284,779,303)
    $right.AddLine(779,303,779,646);$right.AddBezier(779,646,697,627,606,638,527,694)
    $right.AddLine(527,694,527,355);$right.CloseFigure()
    $g.FillPath($wine,$left);$g.FillPath($light,$right)
    if(-not $monochrome){
     $pen=[Drawing.Pen]::new([Drawing.ColorTranslator]::FromHtml('#151D2A'),17)
     $pen.StartCap=[Drawing.Drawing2D.LineCap]::Round;$pen.EndCap=[Drawing.Drawing2D.LineCap]::Round
     try{
      $g.DrawBezier($pen,289,377,340,372,405,386,451,412)
      $g.DrawBezier($pen,289,435,340,430,405,444,451,470)
      $g.DrawBezier($pen,573,412,620,386,684,372,735,377)
      $g.DrawBezier($pen,573,470,620,444,684,430,735,435)
     }finally{$pen.Dispose()}
    }
   }finally{$left.Dispose();$right.Dispose();$wine.Dispose();$light.Dispose()}
  }
  $target=Join-Path $OutputDirectory $filename
  $bitmap.Save($target,[Drawing.Imaging.ImageFormat]::Png)
 }finally{$g.Dispose();$bitmap.Dispose()}
}
Draw-ReadingMark 'icon.png' 1024 $true $false $true
Draw-ReadingMark 'android-icon-foreground.png' 512 $false $false $true
Draw-ReadingMark 'android-icon-background.png' 512 $true $false $false
Draw-ReadingMark 'android-icon-monochrome.png' 432 $false $true $true
Draw-ReadingMark 'splash-icon.png' 1024 $false $false $true
Draw-ReadingMark 'favicon.png' 48 $true $false $true
