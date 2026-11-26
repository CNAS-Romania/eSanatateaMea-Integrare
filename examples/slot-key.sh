#!/usr/bin/env bash
# Prints the window key and, with a step, the key of every slot in the window.
# Usage: slot-key.sh <cod-parafa> <location-id> <YYYY-MM-DD> <HH:MM start> <HH:MM end> [step-minutes]
# Times are Romanian local time; the key uses UTC, computed with the EU daylight saving rule.
set -euo pipefail

if [ "$#" -lt 5 ]; then
    echo "Usage: $0 <cod-parafa> <location-id> <YYYY-MM-DD> <HH:MM start> <HH:MM end> [step-minutes]" >&2
    exit 2
fi

parafa="$1"
location_id="$2"
day="$3"
window_start="$4"
window_end="$5"
step_minutes="${6:-}"

last_sunday_epoch() {
    local year="$1" month="$2" last_day="$3"
    local weekday
    weekday=$(date -u -d "$year-$month-$last_day" +%u)
    date -u -d "$year-$month-$((last_day - weekday % 7)) 01:00" +%s
}

local_to_utc_epoch() {
    local local_as_utc year summer_start summer_end candidate
    local_as_utc=$(date -u -d "$day $1" +%s)
    year="${day:0:4}"
    summer_start=$(last_sunday_epoch "$year" 03 31)
    summer_end=$(last_sunday_epoch "$year" 10 31)
    candidate=$((local_as_utc - 3 * 3600))
    if [ "$candidate" -ge "$summer_start" ] && [ "$candidate" -lt "$summer_end" ]; then
        echo "$candidate"
    else
        echo $((local_as_utc - 2 * 3600))
    fi
}

utc_text() {
    date -u -d "@$1" +%Y-%m-%dT%H:%M:%SZ
}

key_of() {
    local input="$parafa|$location_id|$(utc_text "$1")|$(utc_text "$2")"
    local key
    key=$(printf '%s' "$input" | sha256sum | cut -c1-32)
    echo "$key  $input"
}

start_epoch=$(local_to_utc_epoch "$window_start")
end_epoch=$(local_to_utc_epoch "$window_end")

echo "window"
key_of "$start_epoch" "$end_epoch"

if [ -n "$step_minutes" ]; then
    step=$((step_minutes * 60))
    slot_start=$((start_epoch - start_epoch % 3600))
    while [ "$slot_start" -lt "$start_epoch" ]; do
        slot_start=$((slot_start + step))
    done
    echo "slots"
    while [ $((slot_start + step)) -le "$end_epoch" ]; do
        key_of "$slot_start" $((slot_start + step))
        slot_start=$((slot_start + step))
    done
fi
