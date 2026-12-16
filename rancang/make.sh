#!/bin/bash
# usage: ./make.sh v10 NamaFile  -> renders frames, muxes, verifies
v=$1; name=$2
N=$(python -c "import json;print(round(json.load(open('$v/timeline.json'))['total']*30))")
rm -rf $v/frames; a=$((N/3)); b=$((2*N/3))
node render.mjs $v frames 0 $a </dev/null >$v/r1.log 2>&1 &
node render.mjs $v frames $a $b </dev/null >$v/r2.log 2>&1 &
node render.mjs $v frames $b $N </dev/null >$v/r3.log 2>&1 &
wait
got=$(ls $v/frames | wc -l)
out=$v/RANCANG_${v#v}_$name.mp4
ffmpeg -y -loglevel error -framerate 30 -i $v/frames/%05d.jpg -i $v/mix.wav -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart $out
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $out)
fr=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 $out)
blk=$(ffmpeg -i $out -vf blackdetect=d=0.3 -an -f null - 2>&1 | grep -c black_start)
frz=$(ffmpeg -i $out -vf freezedetect=n=0.001:d=3 -an -f null - 2>&1 | grep -c freeze_start)
vol=$(ffmpeg -i $out -af volumedetect -vn -f null - 2>&1 | grep max_volume | awk '{print $5}')
echo "$out expect=$N gotframes=$got mp4frames=$fr dur=$dur black=$blk freeze=$frz maxvol=$vol"
rm -rf $v/frames $v/r?.log
