  let phone = null, outline = null;
  const shape = pts => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  function stadium(cx, cy, w, h) {
    const s = new THREE.Shape(), r = Math.min(w, h) / 2;
    if (w >= h) {
      s.absarc(cx + w / 2 - r, cy, r, -Math.PI / 2, Math.PI / 2, false);
      s.absarc(cx - w / 2 + r, cy, r, Math.PI / 2, Math.PI * 1.5, false);
    } else {
      s.absarc(cx, cy - h / 2 + r, r, Math.PI, Math.PI * 2, false);
      s.absarc(cx, cy + h / 2 - r, r, 0, Math.PI, false);
    }
    return s;
  }
  function canvasTex(size, draw) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    draw(c.getContext("2d"), size / 2);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }
  const lensTex = canvasTex(512, (g, r) => {
    g.fillStyle = "#050507"; g.fillRect(0, 0, 2 * r, 2 * r);
    const rings = [[1.0, "#0b0c10"], [0.86, "#15171d"], [0.8, "#07080b"], [0.62, "#1a1c24"], [0.56, "#050608"], [0.38, "#10131c"], [0.3, "#020203"]];
    for (const [k, col] of rings) { g.beginPath(); g.arc(r, r, r * k, 0, 7); g.fillStyle = col; g.fill(); }
    const sheen = g.createRadialGradient(r * 0.72, r * 0.62, 0, r * 0.72, r * 0.62, r * 0.55);
    sheen.addColorStop(0, "rgba(120,110,255,.55)"); sheen.addColorStop(0.5, "rgba(60,140,200,.18)"); sheen.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = sheen; g.beginPath(); g.arc(r, r, r * 0.62, 0, 7); g.fill();
    g.strokeStyle = "rgba(255,255,255,.10)"; g.lineWidth = r * 0.012;
    for (const k of [0.86, 0.62, 0.38]) { g.beginPath(); g.arc(r, r, r * k, 0, 7); g.stroke(); }
    g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); g.ellipse(r * 0.66, r * 0.6, r * 0.07, r * 0.035, -0.6, 0, 7); g.fill();
  });
  const flashTex = canvasTex(256, (g, r) => {
    const gr = g.createRadialGradient(r, r, 0, r, r, r);
    gr.addColorStop(0, "#fffaf0"); gr.addColorStop(0.55, "#f2ead8"); gr.addColorStop(0.8, "#d9d3c6"); gr.addColorStop(0.86, "#9c978f"); gr.addColorStop(1, "#cfcac1");
    g.fillStyle = gr; g.fillRect(0, 0, 2 * r, 2 * r);
    g.strokeStyle = "rgba(0,0,0,.08)"; g.lineWidth = 2;
    for (let k = 0.12; k < 0.8; k += 0.09) { g.beginPath(); g.arc(r, r, r * k, 0, 7); g.stroke(); }
  });
  const screenTex = canvasTex(512, (g, r) => {
    const gr = g.createLinearGradient(0, 0, 2 * r, 2 * r);
    gr.addColorStop(0, "#0a0b10"); gr.addColorStop(0.5, "#05060a"); gr.addColorStop(1, "#0c0e16");
    g.fillStyle = gr; g.fillRect(0, 0, 2 * r, 2 * r);
  });
  function lathe(profile, seg = 96) {
    const geo = new THREE.LatheGeometry(profile.map(([rr, h]) => new THREE.Vector2(rr, h)), seg);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }
  function buildPhone() {
    const g = new THREE.Group();
    const band = new THREE.MeshPhysicalMaterial({metalness: 0.9, roughness: 0.28, clearcoat: 0.3, envMapIntensity: 0.9});
    const glass = new THREE.MeshPhysicalMaterial({roughness: 0.6, metalness: 0, clearcoat: 0.2, clearcoatRoughness: 0.7, envMapIntensity: 0.15, side: THREE.DoubleSide});
    const plate = new THREE.MeshPhysicalMaterial({roughness: 0.15, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.08, envMapIntensity: 0.18});
    const ringMetal = new THREE.MeshPhysicalMaterial({metalness: 1, roughness: 0.3, envMapIntensity: 0.45});
    const bezel = new THREE.MeshStandardMaterial({color: 0x0b0b0d, roughness: 0.35, metalness: 0.4});
    const lensMat = new THREE.MeshPhysicalMaterial({map: lensTex, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.2});
    const flashMat = new THREE.MeshPhysicalMaterial({map: flashTex, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1});
    const screen = new THREE.MeshPhysicalMaterial({map: screenTex, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 0.8, side: THREE.DoubleSide});
    const border = new THREE.MeshStandardMaterial({color: 0x020203, roughness: 0.3, side: THREE.DoubleSide});
    const hole = new THREE.MeshStandardMaterial({color: 0x050506, roughness: 0.95});

    const bev = 0.9;
    const body = new THREE.ExtrudeGeometry(shape(outline.in08), {depth: PT - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: 0.8, bevelSegments: 8, curveSegments: 8});
    body.translate(0, 0, bev);
    g.add(new THREE.Mesh(body, band));

    const back = new THREE.Mesh(new THREE.ShapeGeometry(shape(outline.in10)), glass);
    back.position.z = -0.03; g.add(back);
    const frontBorder = new THREE.Mesh(new THREE.ShapeGeometry(shape(outline.in04)), border);
    frontBorder.position.z = PT + 0.03; g.add(frontBorder);
    const dispMesh = new THREE.Mesh(new THREE.ShapeGeometry(shape(outline.in10)), screen);
    dispMesh.scale.set((PW - 4.9) / (PW - 2), (PL - 4.9) / (PL - 2), 1);
    dispMesh.position.set(PW / 2 * (1 - dispMesh.scale.x), PL / 2 * (1 - dispMesh.scale.y), PT + 0.05);
    g.add(dispMesh);
    const island = new THREE.Mesh(new THREE.ShapeGeometry(stadium(PW / 2, 9.0, 20.7, 6.1)), new THREE.MeshStandardMaterial({color: 0x000000, roughness: 0.9, side: THREE.DoubleSide}));
    island.position.z = PT + 0.07; g.add(island);

    // camera plateau: soft outer pill, glossy inner pill (two steps as in Apple's drawing)
    const outerPill = new THREE.ExtrudeGeometry(stadium(13.62, 22.48, 24.0, 41.4), {depth: 0.4, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.45, bevelSegments: 10, curveSegments: 64});
    const op = new THREE.Mesh(outerPill, plate); op.position.z = -1.38; g.add(op);
    const innerPill = new THREE.ExtrudeGeometry(stadium(13.62, 22.48, 19.4, 36.8), {depth: 0.05, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.3, bevelSegments: 6, curveSegments: 64});
    const ip = new THREE.Mesh(innerPill, plate); ip.position.z = -1.78; g.add(ip);

    for (const y of [13.62, 31.34]) {
      const ring = new THREE.Mesh(lathe([[8.0, 1.7], [8.0, 2.95], [7.92, 3.3], [7.7, 3.45], [7.2, 3.45], [7.0, 3.38], [6.85, 3.2], [6.85, 1.7]]), ringMetal);
      ring.position.set(13.62, y, 0); g.add(ring);
      const bz = new THREE.Mesh(lathe([[6.85, 3.2], [6.4, 3.12], [6.2, 3.05], [6.2, 2.9]]), bezel);
      bz.position.set(13.62, y, 0); g.add(bz);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(6.2, 96), lensMat);
      lens.rotation.y = Math.PI; lens.position.set(13.62, y, -3.04); g.add(lens);
      g.userData.rings = (g.userData.rings || []).concat(ring);
    }
    const fl = new THREE.Mesh(lathe([[3.14, 0], [3.14, 0.12], [3.0, 0.2], [0, 0.2]], 64), flashMat);
    fl.position.set(30.41, 22.48, 0); g.add(fl);
    const flRing = new THREE.Mesh(lathe([[3.3, 0], [3.3, 0.05], [3.14, 0.06]], 64), ringMetal);
    flRing.position.set(30.41, 22.48, 0); g.add(flRing);
    const mic = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), hole);
    mic.rotation.y = Math.PI; mic.position.set(20.7, 22.48, -1.82); g.add(mic);

    const btn = (x, y, len, mat = band, w = 1.33) => {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(w, Math.max(len - 2 * w, 0.1), 8, 24), mat);
      m.scale.set(0.35, 1, 1);
      m.position.set(x, y, 3.97); g.add(m);
    };
    btn(PW, 34.08, 6.9); btn(PW, 48.23, 11.2); btn(PW, 62.43, 11.2);
    btn(0, 55.32, 17.7);
    btn(0, 98.2, 17.1, plate, 1.5);

    const usb = new THREE.Mesh(new THREE.CapsuleGeometry(1.3, 6.0, 6, 16), hole);
    usb.rotation.z = Math.PI / 2; usb.scale.set(1, 1, 0.2);
    usb.position.set(35.72, PL + 0.02, 3.87); g.add(usb);
    for (const x of [15.2, 17.6, 20.0, 22.4, 24.8, 47.2, 49.4, 51.7]) {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.4, 16), hole);
      h.position.set(x, PL + 0.02, 3.97); g.add(h);
    }
    g.userData.band = band; g.userData.glass = glass; g.userData.plate = plate; g.userData.ringMetal = ringMetal;
    return g;
  }
