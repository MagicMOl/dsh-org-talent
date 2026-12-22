# Local offline voice recognition for the desktop canvas using Windows System.Speech (SAPI).
# Emits JSON lines on stdout: ready / partial / final / rejected / error / end.
param([string]$Culture = 'zh-CN')
$ErrorActionPreference = 'Stop'
try {
  [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
} catch {}
function Write-EventJson([string]$Type, [string]$Text = '', [string]$Message = '', [double]$Confidence = 0) {
  $payload = [ordered]@{ type = $Type; text = $Text; message = $Message; confidence = $Confidence }
  $json = $payload | ConvertTo-Json -Compress
  [Console]::Out.WriteLine($json)
  [Console]::Out.Flush()
}
try {
  Add-Type -AssemblyName System.Speech
  $recognizers = [System.Speech.Recognition.SpeechRecognitionEngine]::InstalledRecognizers()
  $info = $recognizers | Where-Object { $_.Culture.Name -eq $Culture } | Select-Object -First 1
  if (-not $info) { $info = $recognizers | Where-Object { $_.Culture.Name -like 'zh-*' } | Select-Object -First 1 }
  if (-not $info) { $info = $recognizers | Select-Object -First 1 }
  if (-not $info) { Write-EventJson 'error' '' 'Windows 未安装语音识别器（可在“设置 → 时间和语言 → 语音”安装中文语音包）'; exit 2 }
  $engine = $null
  $firstError = ''
  try {
    $engine = New-Object System.Speech.Recognition.SpeechRecognitionEngine -ArgumentList $info
    $engine.LoadGrammar((New-Object System.Speech.Recognition.DictationGrammar))
    $engine.SetInputToDefaultAudioDevice()
  } catch {
    $firstError = $_.Exception.Message
    if ($engine) { try { $engine.Dispose() } catch {} }
    $engine = $null
    try {
      $engine = New-Object System.Speech.Recognition.SpeechRecognitionEngine
      $engine.LoadGrammar((New-Object System.Speech.Recognition.DictationGrammar))
      $engine.SetInputToDefaultAudioDevice()
    } catch {
      throw ("Windows 本地语音识别不可用（" + $firstError + " / " + $_.Exception.Message + "）。请确认已启用 Windows 语音识别与麦克风权限，或点击输入框后按 Win+H 使用系统听写。")
    }
  }
  $engine.InitialSilenceTimeout = [TimeSpan]::FromSeconds(12)
  $engine.BabbleTimeout = [TimeSpan]::FromSeconds(12)
  $engine.EndSilenceTimeout = [TimeSpan]::FromSeconds(1.1)
  $engine.EndSilenceTimeoutAmbiguous = [TimeSpan]::FromSeconds(1.4)
  $engine.add_SpeechDetected({
    try { [Console]::Out.WriteLine(([ordered]@{ type = 'speech' } | ConvertTo-Json -Compress)); [Console]::Out.Flush() } catch {}
  })
  $engine.add_SpeechHypothesized({
    param($sender, $eventArgs)
    try {
      $json = [ordered]@{ type = 'partial'; text = $eventArgs.Result.Text } | ConvertTo-Json -Compress
      [Console]::Out.WriteLine($json); [Console]::Out.Flush()
    } catch {}
  })
  $engine.add_SpeechRecognized({
    param($sender, $eventArgs)
    try {
      $json = [ordered]@{ type = 'final'; text = $eventArgs.Result.Text; confidence = [double]$eventArgs.Result.Confidence } | ConvertTo-Json -Compress
      [Console]::Out.WriteLine($json); [Console]::Out.Flush()
    } catch {}
  })
  $engine.add_SpeechRecognitionRejected({
    try { [Console]::Out.WriteLine(([ordered]@{ type = 'rejected' } | ConvertTo-Json -Compress)); [Console]::Out.Flush() } catch {}
  })
  $engine.add_RecognizeCompleted({
    try { [Console]::Out.WriteLine(([ordered]@{ type = 'ended' } | ConvertTo-Json -Compress)); [Console]::Out.Flush() } catch {}
  })
  Write-EventJson 'ready' '' ("Windows 本地语音识别 · " + $info.Name + " · " + $info.Culture.Name)
  $engine.RecognizeAsync([System.Speech.Recognition.RecognizeMode]::Multiple)
  # Keep the process alive while listening. Electron terminates it on stop or window close.
  while ($true) { Start-Sleep -Milliseconds 200 }
} catch {
  $message = $_.Exception.Message
  if ($message -match 'No audio|audio device|audio input|0x80004005|没有音频') {
    $message = '未检测到可用麦克风，或 Windows 麦克风权限未开启（设置 → 隐私和安全性 → 麦克风）。也可以按 Win+H 使用系统听写。'
  } elseif ($message -match 'E_ACCESSDENIED|0x80070005|拒绝访问|Access is denied|Access denied') {
    $message = '当前画板进程运行在受限环境中，Windows 语音引擎被拒绝访问（E_ACCESSDENIED）。请关闭当前画板，从桌面的「桌面画板」快捷方式正常重新打开后再点「语音指令」；也可以按 Win+H 使用系统听写。'
  }
  Write-EventJson 'error' '' $message
  exit 1
}
