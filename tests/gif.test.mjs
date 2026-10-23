import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decodeGif } from '../dist/dom/gif-codec.js';
import { isGifAsset, normalizedSpeed } from '../dist/dom/gif-player.js';
const gif = readFileSync(new URL('../demo/animation-test.gif', import.meta.url));

test('animated GIF frames decode with timings and distinct colors', () => {
  const result = decodeGif(gif);
  assert.equal(result.width, 16);
  assert.equal(result.height, 16);
  assert.equal(result.frames.length, 3);
  assert.deepEqual(result.frames.map(frame => frame.delayMs), [100, 200, 300]);
  assert.deepEqual([...result.frames[0].pixels.subarray(0,4)], [255,0,0,255]);
  assert.deepEqual([...result.frames[1].pixels.subarray(0,4)], [0,0,255,255]);
  assert.deepEqual([...result.frames[2].pixels.subarray(0,4)], [0,128,0,255]);
});

test('GIF decoder rejects malformed and unbounded assets', () => {
  assert.throws(() => decodeGif(new Uint8Array([1,2,3])), /Truncated|Not a GIF/);
  assert.throws(() => decodeGif(new Uint8Array(12*1024*1024+1)), /12 MiB/);
  assert.throws(() => decodeGif(gif.subarray(0,20)), /Truncated/);
});

test('media classification supports query strings and extensionless URLs via hint', () => {
  assert.equal(isGifAsset('/luna.gif?version=3'), true);
  assert.equal(isGifAsset('data:image/gif;base64,R0lGODlh'), true);
  assert.equal(isGifAsset('/assets/luna.png'), false);
  assert.equal(isGifAsset('/api/luna', true), true);
  assert.equal(isGifAsset('/api/luna'), false);
});

test('playback rate is normalized and bounded', () => {
  assert.equal(normalizedSpeed(undefined), 1);
  assert.equal(normalizedSpeed(0.125), 0.25);
  assert.equal(normalizedSpeed(2), 2);
  assert.equal(normalizedSpeed(99), 4);
  assert.equal(normalizedSpeed(Number.NaN), 1);
});
