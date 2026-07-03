#!/usr/bin/env bash
set -euo pipefail

MODEL_URL="https://huggingface.co/studioludens/birefnet-lite-512/resolve/main/onnx/model_fp16.onnx"
OUTPUT="public/model.onnx"

if [ -f "$OUTPUT" ]; then
  echo "Model already exists at $OUTPUT"
  exit 0
fi

echo "Downloading BiRefNet-lite-512 (FP16) ..."
curl -L -o "$OUTPUT" "$MODEL_URL"
echo "Saved to $OUTPUT"
