# Vendored: @mediapipe/tasks-vision 1.3.0 (Apache-2.0, see LICENSE)

Self-hosted so the SpatialTuner demo makes no external requests at runtime.

Files
- vision_bundle.mjs                  from the npm package (patched, see below)
- wasm/vision_wasm_internal.js|wasm  from the npm package, unchanged
- blaze_face_short_range.tflite      Face Detector model, downloaded once from
  storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/
- efficientdet_lite0.tflite          Object Detector model (COCO, 80 everyday object types, int8, 4.4 MB),
  downloaded once from storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/int8/1/
  Recognises things like cups, books, bottles, chairs and people. It does NOT recognise door handles,
  knobs or keys; that would need a custom-trained model.

Patch (usage telemetry disabled)
The bundle creates a usage logger for every task that POSTs to
https://odml.pa.googleapis.com/v1/log every 60 s. Two edits make it a no-op:
1. `this.h=setInterval(()=>{this.flush()},6e4)`  ->  `this.h=void 0`
2. `flush(t,e){if(this.error)`  ->  `flush(t,e){this.i=[];return void t?.();if(this.error)`
Re-apply both after upgrading, then confirm the demo makes no request to that host.

Loaded only when the live camera falls back to the front camera; never on page load.
