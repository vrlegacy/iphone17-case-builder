# iPhone 17 case builder

Build your own iPhone 17 case in 3D, right in the browser. It opens on the design from the reference photos and you change
what you want: corners, camera surround, back texture, buttons, Camera Control opening, a name on
the side (hollow (engraved 0.9 mm), filled or raised) and colours. Then save a photo render or export an STL.

Open `index.html` (double-click works) or the GitHub Pages site. The case is generated live from
Apple's iPhone 17 dimensional drawing with the [manifold-3d](https://github.com/elalish/manifold)
geometry engine, so every combination is a real, closed solid.

## Options

| Group | Choices |
| --- | --- |
| Corners and sides | Soft rounded edges (default) · Square · Curved · Chamfered |
| Camera surround | Square island · Pill window · Lenses only + separate flash hole |
| Back | Weave · Twill · Smooth |
| Buttons | Slim covers · Bold covers · Colour keys + dog-bone volume rocker |
| Screen lip | Thick 2.4 mm (default) · 2.2 · 1.7 · 1.2 mm above the glass, soft inner chamfer, earpiece notch |
| Back thickness | Thick 2.2 mm (default) · Slim 1.4 mm behind the phone |
| Bottom openings | Pill grilles + square USB-C (default) · Long slots |
| Kickstand | Fold-out plate on the lower back (default) · None. Print the plate in PLA or PETG; its pins snap into sockets in the TPU case, which grips them so the stand holds any angle |
| Drop protection | None · Corner bumpers (1.2 mm cushions on all four corners) |
| Camera Control | Open rectangle with straight walls (default) · Rounded slot · Chamfered rectangle |
| Name | Up to 16 characters on the volume side: hollow, filled or bump |

The address bar keeps the current design, so a copied link reopens it.

## Speed

- The live view is built at preview detail, and every option one click away is built in the
  background, so most clicks update at once.
- Back textures are shaded in the live view and cut into the geometry only for the STL export.
- **Photo render** renders a 2400 px studio shot with a soft floor shadow in well under a second.

## Editing

The page is assembled from `src/`:

- `generator.js` – the case geometry (runs in a Web Worker)
- `template.html` – page, controls and 3D viewer
- `phone_block.js`, `phone_outline.json` – the preview iPhone
- `fonts.json` – glyph outlines of DejaVu Sans Bold and DejaVu Sans Mono Bold

After a change run `python3 src/assemble.py` to rebuild `index.html`.

Fonts: DejaVu fonts (Bitstream Vera licence). Libraries load from jsDelivr: three.js and
manifold-3d. The phone model is a simplified preview and is not part of the exported STL.
