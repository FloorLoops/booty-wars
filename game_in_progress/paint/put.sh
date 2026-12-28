#!/bin/bash
# put.sh <local file> <name> <signed upload url>: send a reference picture to fal and remember its address
f="$1"; n="$2"; u="$3"; t=image/png; [[ "$f" == *.jpg ]] && t=image/jpeg
c=$(curl -sS -o /dev/null -w '%{http_code}' -X PUT -H "Content-Type: $t" --upload-file "$f" "$u"); echo "$c $n"; [[ $c == 200 ]] && echo "$n ${u%%\?*}" >> /home/claude/booty/raw/fal/urls.txt
