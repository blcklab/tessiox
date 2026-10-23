# Animated artwork in Tessiox

You can use animated GIFs in a tile just as you would use a PNG. Tessiox keeps images separate from symbols and labels, so Luna can animate faintly behind a perfectly readable `Lu`.

## Start with a GIF

```ts
import { createTessioxTiles } from '@blcklab/tessiox/dom';
import '@blcklab/tessiox/style.css';

const grid = createTessioxTiles('#projects', {
  items: [{
    id: 'luna', label: 'Luna', symbol: 'Lu',
    visual: {
      variant: 'illustrated',
      backgroundImage: {
        src: '/images/luna-animated.gif',
        opacity: 0.12,
        fit: 'contain',
      },
      typography: { symbol: { fontSize: '32px', fontWeight: 800 } },
    },
  }],
  animation: {
    mode: 'auto',           // play unless the visitor prefers reduced motion
    controls: true,        // show a small accessible Play/Pause button per GIF tile
    speed: 1,              // 1x; adjustable from 0.25x to 4x
    respectReducedMotion: true,
  },
});

// Optional controls for an app-owned toolbar.
grid.setAnimationPlayback('pause');
grid.setAnimationPlayback('play');
grid.setAnimationPlayback('auto');
grid.setAnimationSpeed(0.5);

// Always dispose when the widget unmounts.
grid.destroy();
```

`controls` is **off by default**; GIFs still animate without it. Turning it on renders a small Play/Pause button **beside**, not inside, the main tile button. The main tile remains selectable and keyboard accessible. You can also set `visual.backgroundImage.animation`, `visual.foregroundImage.animation`, or `visual.layers[].animation` for per-image preferences.

## Reduced-motion support

By default, `mode: 'auto'` checks `prefers-reduced-motion: reduce` and starts GIFs as a still frame for those visitors. A visitor can press Play to opt in. Moving the OS setting to reduced motion updates mounted tiles. Hidden tabs and out-of-view controlled canvases stop advancing frames.

`mode: 'pause'` starts paused for everyone. `mode: 'play'` explicitly starts playing even with a reduced-motion preference, so use it only when that is your application's intentional choice. `respectReducedMotion: false` opts out of the automatic behavior.

## Speed, GIF decoding and fallbacks

A normal browser `<img>` does not expose GIF timing controls. For controlled GIF playback, Tessiox uses an optional, small JavaScript frame decoder that renders GIF frames into a canvas. It has no additional runtime dependencies. Speed is clamped to **0.25×–4×**. Pausing a decoded GIF keeps its current frame; resuming continues from the same place.

For a GIF hosted on another domain, frame decoding requires the server to allow cross-origin fetching (CORS). If the image cannot be decoded—for example because of a CORS restriction or unsupported/oversized GIF—Tessiox falls back to the browser's native GIF display. A fallback Play/Pause control displays a frozen canvas snapshot when paused and restarts the GIF from the beginning when resumed. **Playback speed is not adjustable in the fallback.** For reliable speed control, host the GIF on your own origin or enable CORS on the asset server.

To avoid freezing a browser on untrusted media, the GIF decoder caps source bytes, frame count and decoded frame pixels. Tessiox renders ordinary GIFs natively when you have not enabled controls or requested a custom speed. If your image is served from an extensionless URL, set `animated: true` on that image's configuration.

`media` image galleries also honor reduced-motion settings, but the optional on-tile play/pause button is currently for animated tiles. Video playback is not managed by this GIF controller.

Try the included `demo/gif-playback.html` in the source repository. It uses the same framework-free Tessiox browser entry point as your application.
