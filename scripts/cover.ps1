# Renders the InkHub cover. Font is not in the repo: see docs/cover/README.md.
# Usage: powershell -NoProfile -File scripts/cover.ps1 -Icon assets/icon.png -FontFile <851tegaki_zatsu_normal_0883.ttf> -Out docs/cover/cover.png -OutSmall docs/cover/cover-small.png
param($Icon,$FontFile,$Out,$OutSmall)
Add-Type -AssemblyName System.Drawing
$pfc=New-Object System.Drawing.Text.PrivateFontCollection; $pfc.AddFontFile($FontFile); $fam=$pfc.Families[0]
function F($px){ New-Object System.Drawing.Font $fam,$px,([System.Drawing.FontStyle]::Regular),([System.Drawing.GraphicsUnit]::Pixel) }
$W=1920; $H=2560
$bmp=New-Object System.Drawing.Bitmap $W,$H
$g=[System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode='AntiAlias'; $g.TextRenderingHint='AntiAliasGridFit'
$g.Clear([System.Drawing.Color]::White)
$gp=New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255,215,215,215)),2
for($x=0;$x -le $W;$x+=120){$g.DrawLine($gp,$x,1260,$x,$H)}
for($y=1260;$y -le $H;$y+=120){$g.DrawLine($gp,0,$y,$W,$y)}
$ic=[System.Drawing.Image]::FromFile($Icon)
$g.InterpolationMode='NearestNeighbor'; $g.PixelOffsetMode='Half'
$g.DrawImage($ic,(New-Object System.Drawing.Rectangle 760,220,400,400))
$g.PixelOffsetMode='Default'
$black=[System.Drawing.Brushes]::Black
$sf=New-Object System.Drawing.StringFormat; $sf.Alignment='Center'
$g.DrawString('Daymark',(F 220),$black,(New-Object System.Drawing.RectangleF 0,660,$W,280),$sf)
$g.DrawString("Today's date as a heading, in one tap.",(F 76),$black,(New-Object System.Drawing.RectangleF 0,960,$W,130),$sf)
$gray=New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255,160,160,160))
$lp=New-Object System.Drawing.Pen ([System.Drawing.Color]::Black),5; $lp.DashStyle='Dash'
$left=New-Object System.Drawing.StringFormat; $left.Alignment='Near'
function Heading($txt,$cx,$top){
  $f=F 112; $sz=$g.MeasureString($txt,$f)
  $w=$sz.Width+80; $h=$sz.Height+30; $x=$cx-$w/2
  $g.FillRectangle($gray,$x,$top,$w,$h)
  $g.DrawString($txt,$f,[System.Drawing.Brushes]::White,([System.Drawing.RectangleF]::new($x+40,$top+15,$sz.Width+4,$sz.Height)),$left)
  $g.DrawRectangle($lp,$x-30,$top-30,$w+60,$h+60)
}
Heading '3 Dec 2026' 480 1520
Heading "3 Dec 2026`n9:05" 1440 1520
$g.DrawString('Date only',(F 70),$black,(New-Object System.Drawing.RectangleF 0,1360,960,100),$sf)
$g.DrawString('Date + time',(F 70),$black,(New-Object System.Drawing.RectangleF 960,1360,960,100),$sf)
$g.DrawString('Pick position, format, time and heading style.',(F 64),$black,(New-Object System.Drawing.RectangleF 0,2160,$W,120),$sf)
$bmp.Save($Out,[System.Drawing.Imaging.ImageFormat]::Png)
$small=New-Object System.Drawing.Bitmap $bmp,480,640; $small.Save($OutSmall,[System.Drawing.Imaging.ImageFormat]::Png)
