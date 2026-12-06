$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice = $synth.GetInstalledVoices() | Where-Object { $_.Enabled } | Select-Object -First 1
if ($voice) { $synth.SelectVoice($voice.VoiceInfo.Name) }
$synth.Rate = 0
$synth.Volume = 100
$text = "Your job is not one job. It is about thirty tasks. AI can already do some of them. Adjacent scores every task, one by one. It shows the work that is still yours. Then it hands you three adjacent roles, a four week plan, and the words for the interview. Free. No account. Your data never leaves the device. Adjacent. Know your next move."
$synth.SetOutputToWaveFile("$PSScriptRoot\vo.wav")
$synth.Speak($text)
$synth.Dispose()
Write-Output "voice: $($voice.VoiceInfo.Name)"
