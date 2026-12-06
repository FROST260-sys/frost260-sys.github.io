$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

ffmpeg -y -hide_banner -loglevel error `
  -loop 1 -t 2.0 -i cards/hook.png `
  -framerate 30 -start_number 30 -i frames/frame-%05d.jpg `
  -loop 1 -t 2.2 -i cards/stat.png `
  -framerate 30 -start_number 620 -i frames/frame-%05d.jpg `
  -loop 1 -t 5.5 -i cards/cta.png `
  -i vo.wav `
  -filter_complex "`
[0:v]scale=1080:1920,fps=30,zoompan=z='min(1+0.0005*on,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,setsar=1[v0];`
[1:v]trim=duration=10,setpts=PTS-STARTPTS,fps=30,scale=1080:1920,setsar=1[v1];`
[2:v]scale=1080:1920,fps=30,zoompan=z='min(1+0.0005*on,1.045)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,setsar=1[v2];`
[3:v]trim=duration=10,setpts=PTS-STARTPTS,fps=30,scale=1080:1920,setsar=1[v3];`
[4:v]scale=1080:1920,fps=30,zoompan=z='min(1+0.0004*on,1.03)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,setsar=1[v4];`
[v0][v1][v2][v3][v4]concat=n=5:v=1:a=0,format=yuv420p[vout];`
[5:a]adelay=600|600,loudnorm=I=-14:TP=-1.5:LRA=11[aout]`
" -map "[vout]" -map "[aout]" -r 30 -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart ../../marketing/adjacent-tiktok.mp4

ffprobe -v error -show_entries format=duration,size -of default=nw=1 ../../marketing/adjacent-tiktok.mp4
