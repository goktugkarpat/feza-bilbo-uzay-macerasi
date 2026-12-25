(function (M) {
  'use strict';
  const T = window.THREE;
  const INK_HEX = '#2b1540';
  const textures = new Map();

  function canvas(width, height) {
    const image = document.createElement('canvas');
    image.width = width;
    image.height = height;
    return image;
  }

  function texture(image, repeat = false) {
    const map = new T.CanvasTexture(image);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 2;
    if (repeat) map.wrapS = map.wrapT = T.RepeatWrapping;
    return map;
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function drawMiniStar(c, x, y, r, fill, stroke) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rr = i % 2 === 0 ? r : r * 0.46;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.stroke(); }
  }

  // Clean, luminous storybook enamel & brushed comic metal texture (never muddy!).
  function surface(kind) {
    const key = 'surface-' + kind;
    if (textures.has(key)) return textures.get(key);
    const image = canvas(256, 256), c = image.getContext('2d');
    const shade = c.createLinearGradient(0, 0, 256, 256);
    shade.addColorStop(0, '#ffffff');
    shade.addColorStop(.42, '#f8f5ff');
    shade.addColorStop(.74, '#fffdf5');
    shade.addColorStop(1, '#ede8f7');
    c.fillStyle = shade;
    c.fillRect(0, 0, 256, 256);

    // Soft glossy diagonal comic sheen stripe.
    c.fillStyle = 'rgba(255,255,255,.32)';
    c.beginPath();
    c.moveTo(28, 0); c.lineTo(84, 0); c.lineTo(0, 84); c.lineTo(0, 28); c.closePath(); c.fill();

    // Subtle storybook grain dots instead of muddy dark noise.
    let seed = 16379;
    for (let i = 0; i < 620; i++) {
      seed = Math.imul(seed, 1664525) + 1013904223 | 0;
      const x = (seed >>> 0) % 256;
      seed = Math.imul(seed, 1664525) + 1013904223 | 0;
      const y = (seed >>> 0) % 256;
      c.fillStyle = i % 2 ? 'rgba(65,42,95,.035)' : 'rgba(255,255,255,.36)';
      c.fillRect(x, y, kind === 'metal' ? 8 : 1.5, .9);
    }

    if (kind === 'enamel') {
      c.strokeStyle = 'rgba(43,21,64,.16)';
      c.lineWidth = 2;
      roundRect(c, 9, 9, 238, 238, 18); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.78)';
      c.lineWidth = 1.6;
      roundRect(c, 12, 12, 232, 232, 15); c.stroke();
      for (const x of [24, 232]) for (const y of [24, 232]) {
        c.fillStyle = '#e7dff5';
        c.beginPath(); c.arc(x, y, 4.5, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(43,21,64,.32)'; c.lineWidth = 1.4; c.stroke();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(x - 1.3, y - 1.3, 1.5, 0, Math.PI * 2); c.fill();
      }
    }
    const map = texture(image, true);
    textures.set(key, map);
    return map;
  }

  function paint(material, kind = 'enamel') {
    if (!material) return material;
    if (!material.map) material.map = surface(kind);
    if (M.toon && typeof M.toon.upgradeMaterial === 'function') {
      M.toon.upgradeMaterial(material, {
        saturation: 1.24,
        spec: kind === 'metal' ? 0.90 : 0.65,
        rim: 0.36
      });
    }
    return material;
  }

  // Cheerful comic-book icons with dark-purple #2b1540 ink outlines & smiling faces!
  function icon(c, kind, x, y, size, colour = '#ffd954') {
    c.save(); c.translate(x, y); c.scale(size / 100, size / 100);
    c.lineWidth = 7.5; c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = INK_HEX; c.fillStyle = colour;
    function ellipse(ex, ey, rx, ry, fill, stroke) {
      c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
      if (fill) c.fill();
      if (stroke) c.stroke();
    }
    function line(points) {
      c.beginPath();
      points.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
      c.stroke();
    }
    function cuteFace(cx, cy, s) {
      c.fillStyle = INK_HEX;
      ellipse(cx - 12 * s, cy, 4.5 * s, 5.5 * s, true, false);
      ellipse(cx + 12 * s, cy, 4.5 * s, 5.5 * s, true, false);
      c.fillStyle = '#ffffff';
      ellipse(cx - 13.5 * s, cy - 2 * s, 1.8 * s, 2 * s, true, false);
      ellipse(cx + 10.5 * s, cy - 2 * s, 1.8 * s, 2 * s, true, false);
      c.fillStyle = 'rgba(255,112,166,.72)';
      ellipse(cx - 19 * s, cy + 5.5 * s, 5.2 * s, 3.2 * s, true, false);
      ellipse(cx + 19 * s, cy + 5.5 * s, 5.2 * s, 3.2 * s, true, false);
      c.strokeStyle = INK_HEX; c.lineWidth = 4 * s;
      c.beginPath(); c.arc(cx, cy + 3 * s, 7.5 * s, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    }

    if (kind === 'head') {
      line([[0, -25], [0, -40]]);
      c.fillStyle = '#ff6b98'; ellipse(0, -44, 6.5, 6.5, true, true);
      c.fillStyle = colour; roundRect(c, -36, -26, 72, 52, 14); c.fill(); c.stroke();
      c.fillStyle = '#1e3554'; roundRect(c, -27, -15, 54, 28, 8); c.fill();
      c.fillStyle = '#8efcf0'; ellipse(-13, -3, 5.5, 6.5, true, false); ellipse(13, -3, 5.5, 6.5, true, false);
      c.fillStyle = '#ffffff'; ellipse(-15, -5, 2.2, 2.5, true, false); ellipse(11, -5, 2.2, 2.5, true, false);
      c.strokeStyle = '#8efcf0'; c.lineWidth = 4;
      c.beginPath(); c.arc(0, 1, 7, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    } else if (kind === 'battery') {
      c.fillStyle = '#ffe566'; roundRect(c, -12, -44, 24, 12, 4); c.fill(); c.stroke();
      c.fillStyle = colour; roundRect(c, -25, -33, 50, 68, 10); c.fill(); c.stroke();
      c.fillStyle = '#fff9c4';
      c.beginPath(); c.moveTo(6, -22); c.lineTo(-14, 5); c.lineTo(-1, 5); c.lineTo(-7, 25); c.lineTo(16, -5); c.lineTo(4, -5); c.closePath(); c.fill();
      c.lineWidth = 4; c.stroke();
    } else if (kind === 'robot') {
      line([[0, -32], [0, -44]]);
      c.fillStyle = '#ff72a6'; ellipse(0, -47, 6, 6, true, true);
      c.fillStyle = colour; roundRect(c, -32, -32, 64, 46, 12); c.fill(); c.stroke();
      c.fillStyle = '#1e3554'; roundRect(c, -23, -21, 46, 25, 7); c.fill();
      c.fillStyle = '#92fff2'; ellipse(-11, -10, 4.8, 5.5, true, false); ellipse(11, -10, 4.8, 5.5, true, false);
      c.strokeStyle = '#92fff2'; c.lineWidth = 3.5;
      c.beginPath(); c.arc(0, -6, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      c.strokeStyle = INK_HEX; c.lineWidth = 7;
      c.fillStyle = colour; roundRect(c, -22, 16, 44, 27, 8); c.fill(); c.stroke();
      line([[-23, 24], [-38, 33]]); line([[23, 24], [38, 33]]);
      line([[-11, 43], [-11, 51]]); line([[11, 43], [11, 51]]);
    } else if (kind === 'seed') {
      c.save(); c.rotate(-.38); c.fillStyle = colour; ellipse(0, 4, 18, 28, true, true); c.restore();
      c.strokeStyle = INK_HEX; c.lineWidth = 6; line([[4, 22], [4, -22]]);
      c.fillStyle = '#6fe67e'; c.save(); c.rotate(-.5); ellipse(16, -18, 21, 10, true, true); c.restore();
      c.fillStyle = 'rgba(255,255,255,.55)'; ellipse(-5, -2, 4, 9, true, false);
    } else if (kind === 'water') {
      c.fillStyle = '#5ee8ff';
      c.beginPath(); c.moveTo(0, -44); c.bezierCurveTo(-50, 14, -24, 42, 0, 42); c.bezierCurveTo(32, 42, 44, 12, 0, -44); c.closePath();
      c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.72)'; ellipse(-13, 8, 5.5, 11, true, false);
      cuteFace(0, 14, 0.72);
    } else if (kind === 'flower') {
      c.strokeStyle = '#4ec968'; c.lineWidth = 9; line([[0, 44], [0, 2]]);
      c.strokeStyle = INK_HEX; c.lineWidth = 5.5;
      c.fillStyle = '#6ce67c'; ellipse(16, 25, 17, 8.5, true, true);
      c.fillStyle = colour;
      for (let i = 0; i < 7; i++) { c.save(); c.rotate(i * Math.PI * 2 / 7); ellipse(0, -23, 10.5, 19, true, true); c.restore(); }
      c.fillStyle = '#ffe052'; ellipse(0, -2, 16, 16, true, true);
      cuteFace(0, -4, 0.56);
    } else if (kind === 'jar') {
      c.fillStyle = 'rgba(154,242,255,.45)'; roundRect(c, -28, -24, 56, 65, 11); c.fill(); c.stroke();
      c.fillStyle = '#ffb74d'; roundRect(c, -32, -36, 64, 14, 6); c.fill(); c.stroke();
      c.fillStyle = colour;
      c.beginPath(); c.moveTo(-14, 26); c.lineTo(-17, 7); c.lineTo(2, -4); c.lineTo(18, 12); c.lineTo(12, 29); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 5; line([[-17, -11], [-17, 13]]);
    } else if (kind === 'bell') {
      c.fillStyle = colour;
      c.beginPath(); c.moveTo(-32, 25); c.bezierCurveTo(-12, 4, -29, -32, 0, -32); c.bezierCurveTo(29, -32, 12, 4, 32, 25); c.closePath();
      c.fill(); c.stroke();
      c.fillStyle = '#ff8a5c'; ellipse(0, 35, 8.5, 8.5, true, true);
      c.strokeStyle = '#fff5b8'; c.lineWidth = 6; line([[37, -18], [46, -27]]); line([[-37, -18], [-46, -27]]);
    } else if (kind === 'rover') {
      c.fillStyle = '#7deeff'; roundRect(c, -24, -36, 40, 20, 8); c.fill(); c.stroke();
      c.fillStyle = colour; roundRect(c, -36, -18, 72, 36, 10); c.fill(); c.stroke();
      for (const xx of [-24, 24]) {
        c.fillStyle = INK_HEX; ellipse(xx, 26, 14.5, 14.5, true, false);
        c.fillStyle = '#ffe27a'; ellipse(xx, 26, 6.5, 6.5, true, false);
      }
      c.strokeStyle = '#fff5b8'; c.lineWidth = 6; line([[36, -2], [47, -2]]);
    } else if (kind === 'bridge') {
      c.fillStyle = colour; roundRect(c, -44, -2, 88, 16, 5); c.fill(); c.stroke();
      line([[-38, 34], [-38, -26]]); line([[38, 34], [38, -26]]);
      c.strokeStyle = '#ffe588'; c.lineWidth = 6; line([[-38, -24], [-14, -8], [14, -8], [38, -24]]);
    } else if (kind === 'sun') {
      c.strokeStyle = '#ff9d3b'; c.lineWidth = 8.5;
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line([[Math.cos(a) * 30, Math.sin(a) * 30], [Math.cos(a) * 43, Math.sin(a) * 43]]); }
      c.strokeStyle = INK_HEX; c.lineWidth = 6.5;
      c.fillStyle = '#ffe354'; ellipse(0, 0, 23, 23, true, true);
      cuteFace(0, -1, 0.78);
    }
    c.restore();
  }

  // Adorable storybook cartoon pointing glove with #2b1540 ink outline & golden star!
  function hand(parent, scale = 1) {
    let map = textures.get('hand');
    if (!map) {
      const image = canvas(256, 256), c = image.getContext('2d');
      c.lineJoin = 'round'; c.lineCap = 'round';
      const outline = () => {
        c.beginPath();
        c.moveTo(76, 48); c.lineTo(160, 48);
        c.bezierCurveTo(171, 64, 170, 75, 170, 88);
        c.bezierCurveTo(193, 81, 206, 92, 199, 107);
        c.lineTo(175, 145);
        c.bezierCurveTo(169, 155, 159, 161, 148, 161);
        c.lineTo(148, 210);
        c.bezierCurveTo(148, 234, 122, 234, 122, 210);
        c.lineTo(122, 161);
        c.bezierCurveTo(98, 164, 80, 155, 77, 140);
        c.bezierCurveTo(68, 116, 73, 78, 76, 48);
        c.closePath();
      };
      c.save(); c.shadowColor = 'rgba(43,21,64,.42)'; c.shadowBlur = 12; c.shadowOffsetY = 6; outline(); c.fillStyle = '#fff9ea'; c.fill(); c.restore();
      outline(); c.lineWidth = 20; c.strokeStyle = '#ffffff'; c.stroke();
      const glove = c.createLinearGradient(80, 42, 190, 210);
      glove.addColorStop(0, '#ffffff'); glove.addColorStop(.62, '#fff2d6'); glove.addColorStop(1, '#ffd9a8');
      c.lineWidth = 9.5; c.strokeStyle = INK_HEX; c.fillStyle = glove;
      outline(); c.fill(); c.stroke();
      // Glossy highlight on fingertip!
      c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(135, 213, 8, 6, 0, 0, Math.PI * 2); c.fill();
      // Cheerful coral-gold space glove cuff!
      c.lineWidth = 17; c.strokeStyle = '#ffffff'; roundRect(c, 74, 28, 90, 32, 10); c.stroke();
      const cuff = c.createLinearGradient(0, 28, 0, 60); cuff.addColorStop(0, '#ffcf54'); cuff.addColorStop(1, '#ff8052');
      c.lineWidth = 8.5; c.strokeStyle = INK_HEX; c.fillStyle = cuff;
      roundRect(c, 74, 28, 90, 32, 10); c.fill(); c.stroke();
      drawMiniStar(c, 119, 44, 10, '#fff7c2', INK_HEX);
      c.strokeStyle = 'rgba(43,21,64,.25)'; c.lineWidth = 4.5;
      for (const x of [94, 112, 131]) { c.beginPath(); c.moveTo(x, 82); c.lineTo(x - 1, 120); c.stroke(); }
      map = texture(image); textures.set('hand', map);
    }
    const sprite = new T.Sprite(new T.SpriteMaterial({map, transparent:true, depthWrite:false, depthTest:false}));
    sprite.name = 'Gösterilen nesneye dokunan el';
    sprite.scale.setScalar(scale); sprite.renderOrder = 30;
    parent.add(sprite);
    return sprite;
  }

  // Cheerful storybook comic signboard with vibrant icons, gold border & star bolts!
  function sign(parent, steps, x, y, z, width = 3.8, height = 1.32) {
    const key = 'sign-' + steps.join('-');
    let map = textures.get(key);
    if (!map) {
      const image = canvas(steps.length === 1 ? 256 : 768, 256), c = image.getContext('2d');
      const pw = image.width;
      const bg = c.createLinearGradient(0, 0, 0, 256);
      bg.addColorStop(0, '#4684b8'); bg.addColorStop(.55, '#3b589c'); bg.addColorStop(1, '#4b3678');
      roundRect(c, 6, 6, pw - 12, 244, 28); c.fillStyle = bg; c.fill();
      // Subtle top gloss band.
      c.fillStyle = 'rgba(255,255,255,.12)';
      roundRect(c, 18, 16, pw - 36, 78, 20); c.fill();
      // Chunky dark-purple comic outline + sunny gold inner trim!
      c.strokeStyle = INK_HEX; c.lineWidth = 10; roundRect(c, 7, 7, pw - 14, 242, 28); c.stroke();
      c.strokeStyle = '#ffdf66'; c.lineWidth = 6; roundRect(c, 16, 16, pw - 32, 224, 21); c.stroke();

      const stepColors = ['#ffd954', '#6cf2e4', '#ff94c4'];
      steps.forEach((kind, i) => {
        const xx = pw / 2 + (i - (steps.length - 1) / 2) * 238;
        // Soft luminous badge disc behind each icon so it pops for a 5-year-old!
        c.fillStyle = 'rgba(255,255,255,.16)';
        c.beginPath(); c.arc(xx, 128, 72, 0, Math.PI * 2); c.fill();
        icon(c, kind, xx, 128, 126, stepColors[i % stepColors.length]);
        if (i < steps.length - 1) {
          c.lineCap = 'round'; c.lineJoin = 'round';
          c.strokeStyle = INK_HEX; c.lineWidth = 16;
          c.beginPath(); c.moveTo(xx + 84, 128); c.lineTo(xx + 146, 128); c.lineTo(xx + 130, 111); c.moveTo(xx + 146, 128); c.lineTo(xx + 130, 145); c.stroke();
          c.strokeStyle = '#ffe566'; c.lineWidth = 8;
          c.beginPath(); c.moveTo(xx + 84, 128); c.lineTo(xx + 146, 128); c.lineTo(xx + 130, 111); c.moveTo(xx + 146, 128); c.lineTo(xx + 130, 145); c.stroke();
        }
      });
      c.lineWidth = 3;
      for (const xx of [36, pw - 36]) for (const yy of [36, 220]) {
        drawMiniStar(c, xx, yy, 11, '#ffe46b', INK_HEX);
      }
      map = texture(image); textures.set(key, map);
    }
    const mat = new T.MeshStandardMaterial({map, roughness: .52, metalness: .04, side: T.DoubleSide});
    if (M.toon && M.toon.upgradeMaterial) M.toon.upgradeMaterial(mat, { saturation: 1.12, spec: 0.25, rim: 0.15, mix: 0.65 });
    const panel = new T.Mesh(new T.PlaneGeometry(width, height), mat);
    panel.name = 'Resimlerle ' + steps.join(' → ');
    panel.userData.noOutline = true;
    panel.position.set(x, y, z);
    parent.add(panel);
    return panel;
  }

  // Cheerful cel-shaded ink-outlined expedition star flag helper!
  function flag(parent, x, y, z, colorHex = 0xff6b8b) {
    const grp = new T.Group();
    grp.name = 'Storybook expedition flag';
    grp.position.set(x, y, z);

    const makeM = (hex, o) => (M.toon && M.toon.makeMat) ? M.toon.makeMat(hex, o) : new T.MeshStandardMaterial({color: hex, roughness: .48});
    const poleMat = makeM(0xf5f0ff, {roughness: .38});
    const bannerMat = makeM(colorHex, {roughness: .45, side: T.DoubleSide});
    const goldMat = makeM(0xffdc44, {roughness: .28, emissive: 0xffc830, emissiveIntensity: .18});

    const pole = new T.Mesh(new T.CylinderGeometry(0.055, 0.075, 2.3, 10), poleMat);
    pole.position.y = 1.15;
    grp.add(pole);

    const shape = new T.Shape();
    shape.moveTo(0, 0); shape.lineTo(1.25, -0.18); shape.lineTo(0.95, -0.45); shape.lineTo(1.25, -0.72); shape.lineTo(0, -0.82); shape.closePath();
    const cloth = new T.Mesh(new T.ShapeGeometry(shape, 4), bannerMat);
    cloth.position.set(0.04, 2.15, 0);
    cloth.userData.noOutline = true;
    grp.add(cloth);

    const topper = (M.toon && M.toon.makeStarCollectible)
      ? M.toon.makeStarCollectible(0xffdc3c, {face: false})
      : new T.Mesh(new T.OctahedronGeometry(0.24, 0), goldMat);
    topper.scale.setScalar(0.45);
    topper.position.set(0, 2.48, 0);
    grp.add(topper);

    if (M.toon && M.toon.addOutline) M.toon.addOutline(pole, 0.025);
    grp.userData.cloth = cloth;
    grp.userData.topper = topper;
    grp.userData.updateFlag = function (t, phase) {
      const p = phase || 0;
      cloth.rotation.y = Math.sin(t * 3.1 + p) * 0.24;
      cloth.rotation.z = Math.sin(t * 2.2 + p) * 0.06;
      if (topper.userData && topper.userData.updateStar) topper.userData.updateStar(t);
    };
    if (parent) parent.add(grp);
    return grp;
  }

  // Glowing storybook beacon helper for waypoints or collectibles!
  function beacon(parent, x, y, z, colorHex = 0x5ef2e6) {
    const grp = new T.Group();
    grp.name = 'Storybook glowing beacon';
    grp.position.set(x, y, z);

    const ringMat = new T.MeshBasicMaterial({color: colorHex, transparent: true, opacity: 0.72, depthWrite: false, blending: T.AdditiveBlending});
    ringMat.userData.noToon = true;
    const ring = new T.Mesh(new T.TorusGeometry(0.68, 0.065, 8, 28), ringMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 0.08;
    ring.userData.noOutline = true;
    grp.add(ring);

    const star = (M.toon && M.toon.makeStarCollectible)
      ? M.toon.makeStarCollectible(0xffdf42, {face: false})
      : new T.Mesh(new T.OctahedronGeometry(0.32, 0), new T.MeshBasicMaterial({color: 0xffdf42}));
    star.position.y = 1.05;
    star.scale.setScalar(0.65);
    grp.add(star);

    grp.userData.updateBeacon = function (t) {
      const p = 0.92 + 0.14 * Math.sin(t * 3.2);
      ring.scale.setScalar(p);
      ringMat.opacity = 0.48 + 0.26 * Math.sin(t * 3.2);
      if (star.userData && star.userData.updateStar) star.userData.updateStar(t);
    };
    if (parent) parent.add(grp);
    return grp;
  }

  M.WorkshopArt = {surface, paint, sign, icon, hand, flag, beacon};
})(window.MARS);
