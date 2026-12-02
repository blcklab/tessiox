# Tessiox Playground

Seven interactive examples for Principia, pinned to Tessiox 0.1.1. The default Collection Studio uses the native DOM renderer. The headless lab uses the independent core entry. No library source or dependencies are changed.

The host CSS in each example styles the native DOM classes locally; it is not a replacement renderer and does not need a stylesheet request. The periodic table embeds example data (element names and symbols from RDKit, atomic numbers and explicit positions; La and Ac in group 3). The region colors are illustrative. It does not fetch the optional npm chemistry JSON preset. The identity designer creates a PNG watermark using Canvas, and does not require an external asset. GIF playback is not covered by this integration.

## Verification

```sh
node scripts/verify-principia-tessiox.mjs
CHECK_DIR=$(mktemp -d)
npm install --prefix "$CHECK_DIR" --no-save --ignore-scripts @blcklab/tessiox@0.1.1
node scripts/verify-principia-tessiox.mjs "$CHECK_DIR/node_modules/@blcklab/tessiox"
```

The first command checks files, manifest paths, DOM IDs and runner syntax. The second checks the published version, DOM factory exports and headless query/layout. Open every example in Principia for actual browser acceptance; the Node checks do not exercise the DOM renderer.

For portfolio capture, use Collection Studio with premium glass, dark appearance and all projects; select Tessiox or another tile. Use Periodic Table as the alternate screenshot. A wide expanded preview is recommended.
