# Animated artwork

Add a GIF as a background, foreground, or image layer. Tessiox can add a Play/Pause button and respect the visitor's reduced-motion preference.

```js
const grid = createTessioxTiles('#projects', {
  items: [{
    id: 'luna',
    label: 'Luna',
    symbol: 'Lu',
    visual: {
      backgroundImage: { src: '/images/luna.gif', opacity: 0.12, fit: 'contain' },
    },
  }],
  animation: { mode: 'auto', controls: true, speed: 1 },
});
```

Controls are off by default. Override playback for individual GIFs with the image or layer's `animation` option. Set `animated: true` on an image when its URL has no `.gif` extension.

## Playback and reduced motion

| Mode | Initial playback |
| --- | --- |
| `auto` (default) | Plays unless the visitor prefers reduced motion. They can press Play to start it. |
| `pause` | Starts on a still frame. |
| `play` | Plays even when the visitor prefers reduced motion. |

Use `grid.setAnimationPlayback('pause')` or `grid.setAnimationSpeed(0.5)` to control playback from your own UI. Speed ranges from 0.25× to 4×. Set `respectReducedMotion: false` to have `auto` play regardless of the system preference. Media-gallery GIFs also honor reduced motion by default.

## Hosting your GIFs

For speed control and resuming from the current frame, serve GIFs from your app's origin or use an asset host that allows cross-origin requests (CORS). If Tessiox can't decode a GIF, the browser plays it at regular speed and starts from the beginning when you resume.

With `npm run demo` running, open the [GIF playback demo](http://localhost:4173/demo/gif-playback.html).
