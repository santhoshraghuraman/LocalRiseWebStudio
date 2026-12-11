import { water } from './waterRenderer';

type Message =
  | { type: 'prepare'; canvas: OffscreenCanvas; width: number; height: number }
  | { type: 'resize'; width: number; height: number }
  | { type: 'start'; epoch: number };

let renderer: ReturnType<typeof water>;
let width = 1;
let height = 1;

self.addEventListener('message', async ({ data }: MessageEvent<Message>) => {
  if (data.type === 'start') {
    renderer?.beginAt(data.epoch);
    renderer?.start();
    return;
  }
  width = data.width;
  height = data.height;
  if (data.type === 'resize') {
    renderer?.size(width, height);
    return;
  }
  const canvas = data.canvas;
  canvas.addEventListener('webglcontextlost', () => self.postMessage('finished'));
  try {
    const response = await fetch('/gateway/waterfront-small.webp');
    if (!response.ok) throw new Error('Gateway artwork could not load');
    const bitmap = await createImageBitmap(await response.blob());
    try {
      renderer = water(canvas, null, true);
      if (!renderer?.arrive(bitmap, () => {
        renderer?.stop();
        self.postMessage('finished');
      })) throw new Error('Gateway renderer could not start');
      renderer.size(width, height);
    } finally {
      bitmap.close();
    }
    self.postMessage('ready');
  } catch {
    renderer?.dispose();
    self.postMessage('finished');
  }
});
