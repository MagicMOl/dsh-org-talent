param([Parameter(Mandatory=$true)][string]$ImagePath)
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile($ImagePath)
try { [System.Windows.Forms.Clipboard]::SetImage($img) } finally { $img.Dispose() }
