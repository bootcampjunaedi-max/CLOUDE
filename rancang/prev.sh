#!/bin/bash
v=$1
ts=$(python -c "
import json;tl=json.load(open('$v/timeline.json',encoding='utf-8'))
print(' '.join(str(round(l['start']+min(2.6,(l['end']-l['start'])*0.7),2)) for l in tl['lines']))")
rm -rf $v/preview; timeout 280 node render.mjs $v preview $ts </dev/null 2>&1 | grep -iv "404\|done" | tail -5; python sheet.py $v
