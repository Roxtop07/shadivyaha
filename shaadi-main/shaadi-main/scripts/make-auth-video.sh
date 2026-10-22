#!/bin/bash
# make-auth-video.sh — builds a real cinematic wedding video (portrait 630x840)
# for the auth pages from the 4 AI-generated wedding images, replacing the
# abstract aurora-gradient video. Ken Burns motion + dip-to-black transitions.
# Tuned for this 2-core box: 2016x1152 zoompan source, 20fps, veryfast x264.

set -euo pipefail
cd /home/z/my-project

IN=public/images
OUT=public/videos/auth-hero.mp4
TMP=/tmp/auth-video
mkdir -p "$TMP"
rm -f "$TMP"/c*.mp4 "$TMP"/list.txt

F="fps=20"
S="s=630x840"
P="scale=2016:1152"
E="-c:v libx264 -preset veryfast -crf 22 -an -r 20"

# 1 — Palace: slow zoom-in, centered
ffmpeg -y -loglevel error -loop 1 -i $IN/hero-palace.png -vf \
  "$P,zoompan=z='min(1+0.0011*on,1.13)':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d=100:$S:$F,fade=t=in:st=0:d=0.4,fade=t=out:st=4.5:d=0.5,format=yuv420p" \
  -t 5 $E "$TMP/c1.mp4"

# 2 — Pheras: pan left→right with mild zoom
ffmpeg -y -loglevel error -loop 1 -i $IN/pheras.png -vf \
  "$P,zoompan=z='min(1.04+0.0005*on,1.09)':x='(iw-iw/zoom)*(on/99)':y='(ih-ih/zoom)/2':d=100:$S:$F,fade=t=out:st=4.5:d=0.5,format=yuv420p" \
  -t 5 $E "$TMP/c2.mp4"

# 3 — Sangeet: slow zoom-out, centered
ffmpeg -y -loglevel error -loop 1 -i $IN/sangeet.png -vf \
  "$P,zoompan=z='max(1.13-0.0011*on,1.0)':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d=100:$S:$F,fade=t=out:st=4.5:d=0.5,format=yuv420p" \
  -t 5 $E "$TMP/c3.mp4"

# 4 — Mehendi: pan right→left with mild zoom
ffmpeg -y -loglevel error -loop 1 -i $IN/mehendi.png -vf \
  "$P,zoompan=z='min(1.04+0.0005*on,1.09)':x='(iw-iw/zoom)*(1-on/99)':y='(ih-ih/zoom)/2':d=100:$S:$F,fade=t=out:st=4.5:d=0.5,format=yuv420p" \
  -t 5 $E "$TMP/c4.mp4"

# Concat (identical codec params → stream copy, near-instant)
for i in 1 2 3 4; do echo "file '$TMP/c$i.mp4'" >> "$TMP/list.txt"; done
ffmpeg -y -loglevel error -f concat -safe 0 -i "$TMP/list.txt" -c copy -movflags +faststart "$OUT"

echo "Built $OUT:"
ls -la "$OUT"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
