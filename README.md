# iPhone 17 case builder

Build your own iPhone 17 case in 3D, right in the browser: pick the corners, camera surround,
back texture, buttons and Camera Control opening, put a name on the side (hollow, filled or
raised), choose colours, and export an STL.

Open `index.html` (double-click works) or the GitHub Pages site. The case is generated live from
Apple's iPhone 17 dimensional drawing with the [manifold-3d](https://github.com/elalish/manifold)
geometry engine, so every combination is a real, closed solid.

## Options

| Group | Choices |
| --- | --- |
| Corners and sides | Square · Curved · Rounded with flat, chamfered sides |
| Camera surround | Square island · Pill window · Lenses only + separate flash hole |
| Back | Weave · Twill · Smooth |
| Buttons | Bold covers · Slim covers · Colour keys + dog-bone volume rocker |
| Camera Control | Rounded slot · Rectangle |
| Name | Up to 16 characters on the volume side: hollow, filled or bump |

Designs A–E are presets of these options. The address bar keeps the current design, so a copied
link reopens it.

## Editing

The page is assembled from `src/`:

- `generator.js` – the case geometry (runs in a Web Worker)
- `template.html` – page, controls and 3D viewer
- `phone_block.js`, `phone_outline.json` – the preview iPhone
- `fonts.json` – glyph outlines of DejaVu Sans Bold and DejaVu Sans Mono Bold

After a change run `python3 src/assemble.py` to rebuild `index.html`.

Fonts: DejaVu fonts (Bitstream Vera licence). Libraries load from jsDelivr: three.js and
manifold-3d. The phone model is a simplified preview and is not part of the exported STL.
