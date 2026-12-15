#!/bin/bash
# Render the reel in 3 chunks (Chrome stalls on fetches after ~2300 frames in one go), then join.
cd "$(dirname "$0")/.."
set -e
for r in "0-899" "900-1799" "1800-2691"; do
  n="out/chunks/c_${r}.mp4"
  [ -f "$n" ] && continue
  npx remotion render src/index.ts Reel "$n" --frames=$r --codec=h264 --concurrency=1 --browser-executable=/opt/pw-browsers/chromium --chrome-mode=chrome-for-testing > "out/chunks/log_${r}.txt" 2>&1
done
printf "file 'c_0-899.mp4'\nfile 'c_900-1799.mp4'\nfile 'c_1800-2691.mp4'\n" > out/chunks/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/chunks/list.txt -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k out/reel_full.mp4
echo FINISHED
