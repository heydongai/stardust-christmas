#!/usr/bin/env bash
set -eu
mkdir -p public
cp node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.* public/
fetch(){ test -s "public/$1" || { curl --retry 3 -fLSs "$2" -o "public/$1.part" && mv "public/$1.part" "public/$1"; }; }
fetch hand.task https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task

