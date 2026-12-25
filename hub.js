(function (M) {
  'use strict';

  const destinations = [
    { id: 'mars',    name: 'Mars',    color: '#ff8e6e', top: '#ffb38a', bot: '#eb5a55', glow: '#ff8b6a', pill: '#fff5e4' },
    { id: 'saturn',  name: 'Satürn',  color: '#ffe066', top: '#fff08a', bot: '#f29f3d', glow: '#ffd95e', pill: '#fff9e0' },
    { id: 'neptune', name: 'Neptün',  color: '#6ce7ff', top: '#7cf0ff', bot: '#3d7bfa', glow: '#5ee4ff', pill: '#e8fbff' },
    { id: 'jupiter', name: 'Jüpiter', color: '#ffb86c', top: '#ffd285', bot: '#d96998', glow: '#ffad78', pill: '#fff3e8' },
    { id: 'venus',   name: 'Venüs',   color: '#ff9ec8', top: '#ffea75', bot: '#ff78a8', glow: '#ff96c2', pill: '#fff5f8' }
  ];
  const pi = Math.PI;
  const RAINBOW = ['#ff4d6d', '#ff9a3c', '#ffe44d', '#5fd668', '#3fd3d0', '#5c9cff', '#c47aff'];
  const INK = '#2b1540';

  // Friendly WebAudio chime for tactile comic pops (only when sound is on).
  let audioCtx = null;
  function playChime(notes) {
    if (M.muted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      for (let i = 0; i < notes.length; i++) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        const t0 = now + i * 0.065;
        osc.frequency.setValueAtTime(notes[i], t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.12, t0 + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.26);
      }
    } catch (_) {}
  }

  function flightStars(w, h) {
    // Deep-space comic starfield drawn once at current screen dimensions.
    const canvas = document.createElement('canvas');
    const k = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2000000 / Math.max(1, w * h)));
    canvas.width = Math.max(1, Math.round(w * k)); canvas.height = Math.max(1, Math.round(h * k));
    canvas.dataset.size = w + 'x' + h;
    const ctx = canvas.getContext('2d');
    ctx.scale(k, k);
    const area = Math.max(.35, w * h / (1100 * 810));
    let seed = 73;
    function random() {seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967295;}
    // Glowing colorful 4-point storybook stars.
    for (let i = 0, n = Math.round(24 * area); i < n; i++) {
      const x = random() * w, y = random() * h, r = 6 + 9 * random();
      const tint = RAINBOW[i % RAINBOW.length];
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 1.4);
      glow.addColorStop(0, '#fffef2');
      glow.addColorStop(.28, tint + '99');
      glow.addColorStop(1, tint + '00');
      ctx.globalAlpha = .92;
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y, r * 1.4, 0, pi * 2); ctx.fill();
      ctx.fillStyle = '#fffdf5';
      ctx.beginPath();
      ctx.moveTo(x, y - r * 1.15);
      ctx.quadraticCurveTo(x + r * .18, y - r * .18, x + r * 1.15, y);
      ctx.quadraticCurveTo(x + r * .18, y + r * .18, x, y + r * 1.15);
      ctx.quadraticCurveTo(x - r * .18, y + r * .18, x - r * 1.15, y);
      ctx.quadraticCurveTo(x - r * .18, y - r * .18, x, y - r * 1.15);
      ctx.fill();
    }
    for (let i = 0, n = Math.round(380 * area); i < n; i++) {
      const x = random() * w, y = random() * h;
      const light = random();
      const radius = .55 + 1.55 * light * light;
      ctx.globalAlpha = .32 + .62 * light;
      ctx.fillStyle = i % 7 === 0 ? '#ffe57f' : i % 5 === 0 ? '#ff9ee0' : i % 3 === 0 ? '#7ef4ff' : '#ffffff';
      ctx.beginPath(); ctx.arc(x, y, radius, 0, pi * 2); ctx.fill();
    }
    return canvas;
  }

  // Big, chunky, colorful, ink-outlined comic-book SVG logo with rainbow arc,
  // sparkling stars, and cute Astronaut Feza & Bilbo cloud badges!
  function buildComicLogo() {
    const rbBands = ['#ff4d6d', '#ff9a3c', '#ffe04a', '#5fd668', '#3fd3d0', '#4b8dff', '#a864f0'];
    let arcs = '<path d="M106 192 A274 176 0 0 1 654 192" fill="none" stroke="' + INK + '" stroke-width="70" stroke-linecap="round"/>';
    for (let i = 0; i < rbBands.length; i++) {
      const rx = 296 - i * 9, ry = 194 - i * 8.2;
      arcs += '<path d="M' + (380 - rx) + ' 192 A' + rx + ' ' + ry + ' 0 0 1 ' + (380 + rx) + ' 192" fill="none" stroke="' + rbBands[i] + '" stroke-width="10.2" stroke-linecap="round"/>';
    }
    arcs += '<path d="M140 192 A240 144 0 0 1 620 192" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>';

    const star4 = (x, y, s, fill, cls) =>
      '<g class="orb-logo-star ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')">' +
      '<path d="M0 ' + (-s) + ' Q' + (s * .22) + ' ' + (-s * .22) + ' ' + s + ' 0 Q' + (s * .22) + ' ' + (s * .22) + ' 0 ' + s +
      ' Q' + (-s * .22) + ' ' + (s * .22) + ' ' + (-s) + ' 0 Q' + (-s * .22) + ' ' + (-s * .22) + ' 0 ' + (-s) + ' Z" fill="' + fill + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/></g>';
    const dotSpark = (x, y, r, fill, cls) =>
      '<circle class="orb-logo-star ' + (cls || '') + '" cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.6"/>';

    // Row 1 letters: FEZA BİLBO — chunky multi-colored comic letters centered cleanly at x=380
    const row1 = [
      ['F', 170, 129, -4, '#ff4d6d'],
      ['E', 220, 124, 2,  '#ff9a3c'],
      ['Z', 270, 122, -2, '#5fd668'],
      ['A', 323, 123, 3,  '#4b8dff'],
      ['B', 400, 123, -2, '#b36bff'],
      ['İ', 443, 121, 2,  '#35e2dc'],
      ['L', 482, 123, -3, '#ffe04a'],
      ['B', 531, 125, 2,  '#ff5ca8'],
      ['O', 586, 130, -3, '#ff8a3d']
    ];
    let r1Shadow = '', r1Main = '', r1Shine = '';
    for (const [ch, x, y, rot, col] of row1) {
      const tr = 'transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"';
      r1Shadow += '<text ' + tr + ' y="7" fill="' + INK + '" stroke="' + INK + '" stroke-width="20" stroke-linejoin="round" paint-order="stroke fill">' + ch + '</text>';
      r1Main += '<text ' + tr + ' fill="' + col + '" stroke="' + INK + '" stroke-width="15.5" stroke-linejoin="round" paint-order="stroke fill">' + ch + '</text>';
      r1Shine += '<text ' + tr + ' y="-3" fill="url(#logoGloss)" opacity=".68">' + ch + '</text>';
    }

    // Left badge: Cute Astronaut Feza in a fluffy cosmic cloud flanking "UZAY" with generous breathing room
    const fezaBadge =
      '<g class="orb-badge-feza" transform="translate(148 195) scale(1.04)">' +
      '<path d="M-54 14 C-66 12 -68 -8 -52 -14 C-50 -30 -28 -36 -14 -26 C-4 -38 22 -36 30 -22 C48 -24 62 -10 54 8 C62 20 48 32 32 28 L-36 28 C-50 30 -60 22 -54 14 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="5.5" stroke-linejoin="round"/>' +
      '<path d="M-42 22 C-20 26 24 26 42 20 C36 27 -34 27 -42 22 Z" fill="#d9d2ff"/>' +
      // Bubble helmet
      '<circle cx="0" cy="-16" r="30" fill="#a8f0ff" stroke="' + INK + '" stroke-width="5"/>' +
      '<circle cx="0" cy="-16" r="24" fill="#d9fbff"/>' +
      // Hair & side ponytail
      '<circle cx="-18" cy="-24" r="9" fill="#6b3d24" stroke="' + INK + '" stroke-width="3.2"/>' +
      '<path d="M-21 -18 C-22 -38 22 -38 21 -18 C14 -28 -14 -28 -21 -18 Z" fill="#7a4629" stroke="' + INK + '" stroke-width="3"/>' +
      // Face
      '<circle cx="0" cy="-12" r="18" fill="#ffd9be" stroke="' + INK + '" stroke-width="3.2"/>' +
      '<path d="M-18 -18 C-14 -31 14 -31 18 -18 C10 -22 2 -24 -4 -20 C-10 -23 -15 -20 -18 -18 Z" fill="#7a4629" stroke="' + INK + '" stroke-width="2.6"/>' +
      // Happy eyes & cheeks
      '<circle cx="-7" cy="-12" r="3.4" fill="' + INK + '"/><circle cx="-6" cy="-13.4" r="1.2" fill="#fff"/>' +
      '<circle cx="7" cy="-12" r="3.4" fill="' + INK + '"/><circle cx="8" cy="-13.4" r="1.2" fill="#fff"/>' +
      '<ellipse cx="-12" cy="-7" rx="3.8" ry="2.3" fill="#ff7ea8" opacity=".78"/>' +
      '<ellipse cx="12" cy="-7" rx="3.8" ry="2.3" fill="#ff7ea8" opacity=".78"/>' +
      '<path d="M-6 -6 Q0 2 6 -6" fill="#ff5d87" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>' +
      // Suit collar & helmet glare
      '<path d="M-18 8 Q0 15 18 8" fill="none" stroke="#ff5c8a" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M-18 8 Q0 15 18 8" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M-17 -32 A22 22 0 0 1 11 -35" fill="none" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round" opacity=".88"/>' +
      '</g>';

    // Right badge: Cute Astronaut Bilbo (chocolate puppy!) in a fluffy cosmic cloud flanking "UZAY"
    const bilboBadge =
      '<g class="orb-badge-bilbo" transform="translate(612 195) scale(1.04)">' +
      '<path d="M-54 14 C-66 12 -68 -8 -52 -14 C-50 -30 -28 -36 -14 -26 C-4 -38 22 -36 30 -22 C48 -24 62 -10 54 8 C62 20 48 32 32 28 L-36 28 C-50 30 -60 22 -54 14 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="5.5" stroke-linejoin="round"/>' +
      '<path d="M-42 22 C-20 26 24 26 42 20 C36 27 -34 27 -42 22 Z" fill="#d9d2ff"/>' +
      // Bubble helmet
      '<circle cx="0" cy="-16" r="30" fill="#a8f0ff" stroke="' + INK + '" stroke-width="5"/>' +
      '<circle cx="0" cy="-16" r="24" fill="#d9fbff"/>' +
      // Floppy puppy ears
      '<ellipse cx="-18" cy="-11" rx="8" ry="13" transform="rotate(18 -18 -11)" fill="#5c3520" stroke="' + INK + '" stroke-width="3"/>' +
      '<ellipse cx="18" cy="-11" rx="8" ry="13" transform="rotate(-18 18 -11)" fill="#5c3520" stroke="' + INK + '" stroke-width="3"/>' +
      // Puppy head & muzzle
      '<circle cx="0" cy="-14" r="17" fill="#825035" stroke="' + INK + '" stroke-width="3.2"/>' +
      '<ellipse cx="0" cy="-8" rx="10" ry="7.5" fill="#b37a58"/>' +
      // Happy eyes, shiny nose & playful tongue
      '<circle cx="-6.8" cy="-16" r="3.4" fill="' + INK + '"/><circle cx="-5.8" cy="-17.4" r="1.2" fill="#fff"/>' +
      '<circle cx="6.8" cy="-16" r="3.4" fill="' + INK + '"/><circle cx="7.8" cy="-17.4" r="1.2" fill="#fff"/>' +
      '<ellipse cx="-11.5" cy="-10" rx="3.4" ry="2.2" fill="#ff7ea8" opacity=".75"/>' +
      '<ellipse cx="11.5" cy="-10" rx="3.4" ry="2.2" fill="#ff7ea8" opacity=".75"/>' +
      '<ellipse cx="0" cy="-11" rx="4.4" ry="3.2" fill="' + INK + '"/><ellipse cx="-1.2" cy="-12" rx="1.4" ry=".9" fill="#fff"/>' +
      '<path d="M-3 -6 Q0 -1 3 -6" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M-3.5 -4 C-4 3 4 3 3.5 -4 Z" fill="#ff6b98" stroke="' + INK + '" stroke-width="2"/>' +
      // Suit collar & helmet glare
      '<path d="M-18 8 Q0 15 18 8" fill="none" stroke="#3fd3d0" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M-18 8 Q0 15 18 8" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M-17 -32 A22 22 0 0 1 11 -35" fill="none" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round" opacity=".88"/>' +
      '</g>';

    return '<svg class="orb-logo-svg" viewBox="0 0 760 256" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Feza Bilbo Uzay">' +
      '<defs>' +
      '<linearGradient id="logoGloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity=".96"/><stop offset="48%" stop-color="#ffffff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="uzayGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffdd0"/><stop offset="36%" stop-color="#ffe74c"/><stop offset="76%" stop-color="#ffc22e"/><stop offset="100%" stop-color="#ff8c2b"/></linearGradient>' +
      '</defs>' +
      '<g class="orb-logo-rainbow">' + arcs + '</g>' +
      star4(116, 68, 17, '#ffe44d', 's1') +
      star4(380, 14, 19, '#fff7a8', 's2') +
      star4(644, 66, 16, '#7af6ff', 's3') +
      star4(702, 134, 13, '#ff9ee6', 's4') +
      star4(58, 134, 13, '#7af6ff', 's5') +
      star4(232, 168, 11.5, '#fff6a1', 's6') +
      star4(528, 168, 11.5, '#ff9ee6', 's7') +
      star4(380, 240, 10, '#7af6ff', 's8') +
      dotSpark(228, 36, 5.2, '#ff9ee6', 's3') +
      dotSpark(532, 36, 5.2, '#ffe44d', 's1') +
      dotSpark(86, 174, 4.5, '#fff7a8', 's7') +
      dotSpark(674, 174, 4.5, '#7af6ff', 's6') +
      '<g font-family=\'ui-rounded,"Arial Rounded MT Bold","Fredoka","Nunito","Avenir Next",system-ui,sans-serif\' font-weight="900" font-size="70" text-anchor="middle">' +
      r1Shadow + r1Main + r1Shine +
      '</g>' +
      '<g font-family=\'ui-rounded,"Arial Rounded MT Bold","Fredoka","Nunito","Avenir Next",system-ui,sans-serif\' font-weight="900" font-size="86" letter-spacing="4" text-anchor="middle">' +
      '<text x="380" y="224" fill="' + INK + '" stroke="' + INK + '" stroke-width="26" stroke-linejoin="round" paint-order="stroke fill">UZAY</text>' +
      '<text x="380" y="215" fill="url(#uzayGrad)" stroke="' + INK + '" stroke-width="19" stroke-linejoin="round" paint-order="stroke fill">UZAY</text>' +
      '<text x="380" y="212" fill="url(#logoGloss)" opacity=".68">UZAY</text>' +
      '</g>' +
      fezaBadge + bilboBadge +
      '</svg>';
  }

  // Cute smiling cartoon crescent moon peeking from the top corner!
  const moonSvg =
    '<svg viewBox="0 0 140 156" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<defs><linearGradient id="moonFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff8a6"/><stop offset="55%" stop-color="#ffe04a"/><stop offset="100%" stop-color="#ffb830"/></linearGradient></defs>' +
    // Dangling mini star on a dotted string from the upper tip
    '<g class="orb-moon-dangle">' +
    '<path d="M84 30 Q88 52 84 68" fill="none" stroke="#fff6bf" stroke-width="2.6" stroke-dasharray="3.5 4" stroke-linecap="round"/>' +
    '<path d="M84 64 L88 73 L97 74 L90 80 L92 89 L84 84 L76 89 L78 80 L71 74 L80 73 Z" fill="#ffef7a" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
    '</g>' +
    // Chunky smiling crescent body
    '<path d="M90 18 C46 18 16 50 18 90 C20 126 52 146 88 140 C106 137 118 128 124 116 C100 122 72 108 66 80 C60 54 74 30 96 20 C94 18.6 92 18 90 18 Z" fill="url(#moonFill)" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>' +
    // Glossy highlight curve
    '<path d="M40 50 C48 36 62 28 74 26" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" opacity=".82"/>' +
    // Blinking expressive eyes, rosy cheeks & warm smile
    '<g class="orb-moon-eyes">' +
    '<circle cx="42" cy="84" r="5.2" fill="' + INK + '"/><circle cx="40.6" cy="82.2" r="1.9" fill="#fff"/>' +
    '<circle cx="58" cy="96" r="5.2" fill="' + INK + '"/><circle cx="56.6" cy="94.2" r="1.9" fill="#fff"/>' +
    '</g>' +
    '<ellipse cx="34" cy="94" rx="5.6" ry="3.4" transform="rotate(20 34 94)" fill="#ff7aa6" opacity=".78"/>' +
    '<ellipse cx="64" cy="108" rx="5.6" ry="3.4" transform="rotate(20 64 108)" fill="#ff7aa6" opacity=".78"/>' +
    '<path d="M42 98 Q46 108 55 106" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
    '</svg>';

  // Sound toggle comic icons (ON / OFF)
  const soundOnSvg =
    '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path d="M10 19 H17 L27 11 V37 L17 29 H10 C8 29 7 27.5 7 26 V22 C7 20.5 8 19 10 19 Z" fill="#fffdf2" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"/>' +
    '<path d="M32 18 C35.5 21 35.5 27 32 30" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M36.5 13.5 C42 19 42 29 36.5 34.5" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
    '</svg>';
  const soundOffSvg =
    '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path d="M10 19 H17 L27 11 V37 L17 29 H10 C8 29 7 27.5 7 26 V22 C7 20.5 8 19 10 19 Z" fill="#e9e2ff" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"/>' +
    '<path d="M32 18 L41 30 M41 18 L32 30" fill="none" stroke="#ff5c8a" stroke-width="6.5" stroke-linecap="round"/>' +
    '<path d="M32 18 L41 30 M41 18 L32 30" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>' +
    '</svg>';

  // Golden comic star badge shown on visited planets
  const starBadgeSvg =
    '<svg class="orb-star-badge" viewBox="0 0 44 44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path d="M22 4 L27.6 15.2 L40 17 L31 25.8 L33.2 38 L22 32.2 L10.8 38 L13 25.8 L4 17 L16.4 15.2 Z" fill="#ffe44d" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>' +
    '<path d="M17 16 L21 10 L23 15" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>' +
    '</svg>';

  // Tiny twinkling comic corner sparkle on every planet card
  const cardSparkleSvg =
    '<svg class="orb-card-sparkle" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path class="orb-spark-main" d="M14 2 Q16.6 11.4 26 14 Q16.6 16.6 14 26 Q11.4 16.6 2 14 Q11.4 11.4 14 2 Z" fill="#fff9b8" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' +
    '<circle class="orb-spark-dot" cx="27" cy="25" r="3.4" fill="#ffffff" stroke="' + INK + '" stroke-width="1.8"/>' +
    '</svg>';

  // Smiling welcoming comic face overlaid on the approaching destination planet during flight!
  const targetFaceSvg =
    '<svg class="orb-target-face" viewBox="0 0 200 122" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<circle cx="80" cy="54" r="8.5" fill="' + INK + '"/><circle cx="77.5" cy="51" r="3" fill="#fff"/><circle cx="82.5" cy="56.5" r="1.4" fill="#fff"/>' +
    '<circle cx="120" cy="54" r="8.5" fill="' + INK + '"/><circle cx="117.5" cy="51" r="3" fill="#fff"/><circle cx="122.5" cy="56.5" r="1.4" fill="#fff"/>' +
    '<ellipse cx="66" cy="64" rx="9" ry="5.5" fill="#ff78a8" opacity=".68"/>' +
    '<ellipse cx="134" cy="64" rx="9" ry="5.5" fill="#ff78a8" opacity=".68"/>' +
    '<path d="M87 67 Q100 81 113 67" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
    '<g class="orb-target-spark s1"><path d="M26 24 Q30 20 34 24 Q30 28 26 24 M30 16 Q32 22 38 24 Q32 26 30 32 Q28 26 22 24 Q28 22 30 16 Z" fill="#ffe65a" stroke="' + INK + '" stroke-width="2"/></g>' +
    '<g class="orb-target-spark s2"><path d="M170 20 Q172 26 178 28 Q172 30 170 36 Q168 30 162 28 Q168 26 170 20 Z" fill="#7cf6ff" stroke="' + INK + '" stroke-width="2"/></g>' +
    '<g class="orb-target-spark s3"><path d="M164 88 Q166 93 171 95 Q166 97 164 102 Q162 97 157 95 Q162 93 164 88 Z" fill="#ff9ee6" stroke="' + INK + '" stroke-width="2"/></g>' +
    '</svg>';

  const rocketDrawing =
    '<i class="orb-rainbow-wake" aria-hidden="true"></i>' +
    '<i class="orb-exhaust" aria-hidden="true"></i>' +
    '<img src="assets/orbit/shuttle.webp" alt="" draggable="false">';

  // Vibrant, chunky, ink-outlined colorful illustrated mission badges (no reading needed!).
  const missionPictures = {
    mars:
      '<line x1="24" y1="9" x2="24" y2="4" stroke="' + INK + '" stroke-width="2.6"/>' +
      '<circle cx="24" cy="3.5" r="3" fill="#ffe44d" stroke="' + INK + '" stroke-width="2"/>' +
      '<rect x="11" y="9" width="26" height="15" rx="6" fill="#fff4db" stroke="' + INK + '" stroke-width="2.8"/>' +
      '<rect x="15" y="13" width="18" height="7" rx="3.5" fill="#3fd3d0" stroke="' + INK + '" stroke-width="2"/>' +
      '<circle cx="20" cy="16.5" r="1.8" fill="' + INK + '"/><circle cx="28" cy="16.5" r="1.8" fill="' + INK + '"/>' +
      '<rect x="13" y="24" width="22" height="10" rx="4" fill="#ff6b57" stroke="' + INK + '" stroke-width="2.8"/>' +
      '<circle cx="17" cy="36" r="4" fill="#ffe04a" stroke="' + INK + '" stroke-width="2.4"/>' +
      '<circle cx="31" cy="36" r="4" fill="#ffe04a" stroke="' + INK + '" stroke-width="2.4"/>',
    saturn:
      '<path d="M5 36 Q14 32 24 36 Q34 40 43 35" fill="none" stroke="#6ee7ff" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M8 28 H40 L34 35 H14 Z" fill="#ff9a3c" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<line x1="23" y1="28" x2="23" y2="5" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M22 7 L10 25 H22 Z" fill="#63f0e4" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M25 9 L37 25 H25 Z" fill="#ffe44d" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>',
    neptune:
      '<path d="M9 36 C4 36 4 28 10 27 C12 21 22 20 26 25 C32 22 40 27 38 33 C39 36 35 37 31 37 H12 Z" fill="#e8fbff" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<ellipse cx="26" cy="15" rx="14" ry="8.5" fill="#ff73a8" stroke="' + INK + '" stroke-width="2.6"/>' +
      '<path d="M13 15 H39" stroke="#ffe44d" stroke-width="4"/>' +
      '<path d="M9 11 L15 15 L9 19 Z" fill="#5fd668" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<rect x="21" y="23" width="10" height="5" rx="2" fill="#ffe04a" stroke="' + INK + '" stroke-width="2.2"/>',
    jupiter:
      '<ellipse cx="24" cy="22" rx="20" ry="9" transform="rotate(-22 24 22)" fill="none" stroke="#fff0b5" stroke-width="2.4"/>' +
      '<circle cx="24" cy="22" r="10.5" fill="#ffb86c" stroke="' + INK + '" stroke-width="2.6"/>' +
      '<path d="M15 19 H33 M15 24 H33" stroke="#e06655" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="8" cy="29" r="5" fill="#ffe44d" stroke="' + INK + '" stroke-width="2.4"/>' +
      '<circle cx="40" cy="13" r="4.8" fill="#7cf0ff" stroke="' + INK + '" stroke-width="2.4"/>',
    venus:
      '<path d="M12 16 A12 13 0 0 1 36 16 C36 24 28 28 24 31 C20 28 12 24 12 16 Z" fill="#ff6b98" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M24 3 C18 11 18 20 24 30 C30 20 30 11 24 3 Z" fill="#ffe44d" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<rect x="20" y="33" width="8" height="6" rx="2" fill="#7cf0ff" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<path d="M21 31 L21 33 M27 31 L27 33" stroke="' + INK + '" stroke-width="2"/>'
  };

  // Zero-allocation comic star & rainbow particle canvas for tap bursts & rocket flight!
  function createFxLayer(container) {
    const canvas = document.createElement('canvas');
    canvas.className = 'orb-fx';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const MAX = 140;
    // Fixed pool of particle structs — never allocated per frame.
    const pool = [];
    for (let i = 0; i < MAX; i++) {
      pool.push({ active: false, type: 0, x: 0, y: 0, vx: 0, vy: 0, size: 8, rot: 0, vrot: 0, life: 0, maxLife: 1, color: '#ffe44d' });
    }
    let cursor = 0, activeCount = 0, raf = 0, last = 0, cw = 1, ch = 1, dpr = 1;
    let emitter = null;

    function syncSize() {
      const w = container.clientWidth || 1, h = container.clientHeight || 1;
      const k = Math.min(window.devicePixelRatio || 1, 2);
      if (w === cw && h === ch && k === dpr) return;
      cw = w; ch = h; dpr = k;
      canvas.width = Math.round(w * k);
      canvas.height = Math.round(h * k);
    }
    function spawn(type, x, y, vx, vy, size, maxLife, color) {
      const p = pool[cursor];
      cursor = (cursor + 1) % MAX;
      if (!p.active) activeCount++;
      p.active = true; p.type = type; p.x = x; p.y = y; p.vx = vx; p.vy = vy;
      p.size = size; p.rot = Math.random() * pi * 2; p.vrot = (Math.random() - .5) * 7;
      p.life = 0; p.maxLife = maxLife; p.color = color;
      ensureLoop();
    }
    function burst(x, y, count) {
      syncSize();
      for (let i = 0; i < count; i++) {
        const a = (i / count) * pi * 2 + (Math.random() - .5) * .35;
        const sp = 90 + Math.random() * 210;
        const col = RAINBOW[i % RAINBOW.length];
        spawn(i % 3 === 0 ? 1 : 0, x, y, Math.cos(a) * sp, Math.sin(a) * sp - 35, 7 + Math.random() * 8, .55 + Math.random() * .42, col);
      }
    }
    function drawStar4(s) {
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * .22, -s * .22, s, 0);
      ctx.quadraticCurveTo(s * .22, s * .22, 0, s);
      ctx.quadraticCurveTo(-s * .22, s * .22, -s, 0);
      ctx.quadraticCurveTo(-s * .22, -s * .22, 0, -s);
      ctx.closePath();
    }
    function drawStar5(s) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? s : s * .46;
        const a = i * pi / 5 - pi * .5;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
    }
    function tick(now) {
      raf = 0;
      const dt = last ? Math.min(.04, (now - last) / 1000) : 1 / 60;
      last = now;
      if (emitter) emitter(dt);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      let alive = 0;
      for (let i = 0; i < MAX; i++) {
        const p = pool[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) { p.active = false; continue; }
        alive++;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + (p.type === 2 ? -12 : 48) * dt;
        p.rot += p.vrot * dt;
        const t = p.life / p.maxLife;
        const alpha = t < .15 ? t / .15 : Math.max(0, 1 - (t - .15) / .85);
        const sc = p.type === 2 ? (.6 + t * 1.1) : (1 - t * .45);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.type === 2) {
          ctx.beginPath(); ctx.arc(0, 0, p.size * sc, 0, pi * 2); ctx.fill();
        } else {
          if (p.type === 1) drawStar5(p.size * sc);
          else drawStar4(p.size * sc);
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = INK;
          ctx.lineJoin = 'round';
          ctx.stroke();
        }
        ctx.restore();
      }
      activeCount = alive;
      if (alive > 0 || emitter) raf = requestAnimationFrame(tick);
      else last = 0;
    }
    function ensureLoop() {
      if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
    }
    function setEmitter(fn) {
      emitter = fn;
      if (fn) { syncSize(); ensureLoop(); }
    }
    function clear() {
      emitter = null;
      for (let i = 0; i < MAX; i++) pool[i].active = false;
      activeCount = 0;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
    }
    return { burst, spawn, setEmitter, clear, syncSize };
  }

  M.createHub = function ({container, onDepart, onLaunch, initialArrival}) {
    container.classList.add('orbit-home');
    container.innerHTML =
      '<div class="orb-station" aria-hidden="true"></div>' +
      '<div class="orb-shade" aria-hidden="true"></div>' +
      '<div class="orb-deep" aria-hidden="true"></div>' +
      '<button type="button" class="orb-moon" aria-label="Gülümseyen Ay">' + moonSvg + '</button>' +
      '<div class="orb-target" aria-hidden="true"></div>' +
      '<div class="orb-ship" aria-hidden="true">' + rocketDrawing + '</div>' +
      '<div class="orb-title" role="banner">' + buildComicLogo() + '</div>' +
      '<button type="button" class="orb-sound" aria-label="Ses açık" aria-pressed="false">' + soundOnSvg + '</button>' +
      '<nav class="orb-dock" aria-label="Gezegen seç"><div class="orb-grid"></div></nav>' +
      '<div class="orb-announcement" aria-live="polite"></div>';

    const grid = container.querySelector('.orb-grid');
    const ship = container.querySelector('.orb-ship');
    const target = container.querySelector('.orb-target');
    const status = container.querySelector('.orb-announcement');
    const soundBtn = container.querySelector('.orb-sound');
    const moonBtn = container.querySelector('.orb-moon');
    const titleEl = container.querySelector('.orb-title');
    const fx = createFxLayer(container);
    const buttons = [];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    // The turning Earth and the waving pair sit behind the painted station.
    const live = M.createHubScene ? M.createHubScene(container) : null;
    let visible = false, busy = false, launchTimer = 0, flight = null, departureSound = null;
    let trailAcc = 0, trailColorIdx = 0;

    // Sync Sound On/Off comic button state with M.muted / M.soundIsOff()
    function syncSoundUi() {
      const off = !!M.muted;
      soundBtn.classList.toggle('is-muted', off);
      soundBtn.innerHTML = off ? soundOffSvg : soundOnSvg;
      soundBtn.setAttribute('aria-pressed', String(off));
      soundBtn.setAttribute('aria-label', off ? 'Ses kapalı, açmak için dokun' : 'Ses açık, kapatmak için dokun');
    }
    M.muted = M.soundIsOff();
    syncSoundUi();
    soundBtn.addEventListener('click', () => {
      M.muted = !M.muted;
      M.rememberPreference('muted', M.muted);
      syncSoundUi();
      soundBtn.classList.remove('orb-boing');
      void soundBtn.offsetWidth;
      soundBtn.classList.add('orb-boing');
      const r = soundBtn.getBoundingClientRect(), cr = container.getBoundingClientRect();
      if (!reduce.matches) fx.burst(r.left - cr.left + r.width * .5, r.top - cr.top + r.height * .5, 10);
      if (!M.muted) playChime([523.25, 659.25, 783.99]);
    });

    // Delightful interactive toys in the sky: tapping the smiling moon or comic logo makes them giggle-bounce & sparkle!
    moonBtn.addEventListener('click', () => {
      if (busy) return;
      moonBtn.classList.remove('orb-boing');
      void moonBtn.offsetWidth;
      moonBtn.classList.add('orb-boing');
      const r = moonBtn.getBoundingClientRect(), cr = container.getBoundingClientRect();
      if (!reduce.matches) fx.burst(r.left - cr.left + r.width * .48, r.top - cr.top + r.height * .5, 14);
      playChime([659.25, 880, 1046.5]);
    });
    titleEl.addEventListener('click', () => {
      if (busy) return;
      titleEl.classList.remove('orb-boing');
      void titleEl.offsetWidth;
      titleEl.classList.add('orb-boing');
      const r = titleEl.getBoundingClientRect(), cr = container.getBoundingClientRect();
      if (!reduce.matches) fx.burst(r.left - cr.left + r.width * .5, r.top - cr.top + r.height * .5, 16);
      playChime([587.33, 739.99, 880]);
    });

    function clearFlight() {
      clearTimeout(launchTimer);
      if (departureSound) {departureSound.pause(); departureSound = null;}
      if (flight) {flight.cancel(); flight = null;}
      fx.clear();
      target.replaceChildren();
      container.classList.remove('orb-travelling', 'orb-landing');
      for (const x of buttons) {x.classList.remove('orb-picked'); x.removeAttribute('aria-busy');}
      busy = false;
    }

    function launch(planet) {
      if (!visible || busy) return;
      clearFlight();
      busy = true;
      live?.pause();
      const chosen = buttons.find(x => x.dataset.planet === planet.id);
      if (chosen) {
        chosen.classList.add('orb-picked');
        chosen.setAttribute('aria-busy', 'true');
        if (!reduce.matches) {
          const br = chosen.getBoundingClientRect(), cr = container.getBoundingClientRect();
          fx.burst(br.left - cr.left + br.width * .5, br.top - cr.top + br.height * .42, 26);
        }
      }
      onDepart(planet.id);
      if (!M.muted) {
        playChime([523.25, 659.25, 783.99, 1046.5]);
        departureSound = new Audio('assets/orbit/liftoff.mp3');
        departureSound.volume = .55;
        departureSound.play().catch(() => {});
      }
      status.textContent = planet.name + ' yolculuğu başladı.';

      // Approaching smiling destination planet with sparkles!
      const picture = document.createElement('img');
      picture.src = 'assets/orbit/' + planet.id + '-globe.webp';
      picture.alt = '';
      target.style.setProperty('--planet-accent', planet.color);
      target.innerHTML = '';
      target.append(picture);
      target.insertAdjacentHTML('beforeend', targetFaceSvg);

      const sky = container.querySelector('.orb-deep');
      const cw = container.clientWidth, ch = container.clientHeight;
      if (!sky.firstChild || sky.firstChild.dataset.size !== cw + 'x' + ch) sky.replaceChildren(flightStars(cw, ch));
      const start = ship.getBoundingClientRect();
      container.classList.add('orb-travelling');
      const end = target.getBoundingClientRect();
      const sx = start.left + start.width * .5, sy = start.top + start.height * .5;
      const ex = end.left + end.width * .5, ey = end.top + end.height * .48;
      const w = container.clientWidth, h = container.clientHeight;
      const duration = reduce.matches ? 180 : 2380;

      if (!reduce.matches && ship.animate) {
        const at = (x, y, rest) => 'translate(' + (x - sx).toFixed(1) + 'px,' + (y - sy).toFixed(1) + 'px)' + rest;
        const half = start.width * .5, mx = w * .5, my = h * .47;
        const tilt = Math.max(-30, Math.min(4, Math.atan2(ey - my, ex - mx) * 180 / pi * .7));
        // Bouncy comic squash-and-stretch lift-off -> soaring rainbow flight -> diving into the smiling planet!
        flight = ship.animate([
          {transform: 'translate(0,0) scale(1,1)', opacity: 1, easing: 'ease-in-out'},
          {transform: 'translate(-12px,8px) rotate(8deg) scale(1.16,0.86)', opacity: 1, offset: .07, easing: 'cubic-bezier(.3,1.5,.5,1)'},
          {transform: 'translate(22px,-14px) rotate(-11deg) scale(0.92,1.15)', opacity: 1, offset: .13, easing: 'cubic-bezier(.55,0,.85,.55)'},
          {transform: at(w + half * 1.45, sy - h * .14, ' rotate(-9deg) scale(1.12)'), opacity: 1, offset: .26, easing: 'step-end'},
          {transform: at(-half * 1.5, h * .76, ' rotate(-7deg) scale(1.38)'), opacity: 1, offset: .265, easing: 'cubic-bezier(.2,.6,.4,1)'},
          {transform: at(w * .27, h * .62, ' rotate(-8deg) scale(1.34)'), opacity: 1, offset: .43, easing: 'ease-in-out'},
          {transform: at(mx, my, ' rotate(' + (tilt * .6).toFixed(1) + 'deg) scale(1.1)'), opacity: 1, offset: .65, easing: 'cubic-bezier(.45,0,.75,.6)'},
          {transform: at(mx + (ex - mx) * .82, my + (ey - my) * .82, ' rotate(' + tilt.toFixed(1) + 'deg) scale(.34)'), opacity: 1, offset: .9, easing: 'ease-in'},
          {transform: at(ex, ey, ' rotate(' + tilt.toFixed(1) + 'deg) scale(.06)'), opacity: 0}
        ], {duration, fill: 'forwards'});

        // Emit lush rainbow clouds + tumbling golden comic stars behind the flying rocket!
        trailAcc = 0;
        const startTime = performance.now();
        fx.setEmitter((dt) => {
          const elapsed = performance.now() - startTime;
          if (elapsed > duration - 140) { fx.setEmitter(null); return; }
          const cr = container.getBoundingClientRect();
          const sr = ship.getBoundingClientRect();
          if (sr.width < 16 || sr.right < cr.left - 30 || sr.left > cr.right + 30) return;
          trailAcc += dt;
          while (trailAcc >= 0.022) {
            trailAcc -= 0.022;
            const tx = sr.left - cr.left + sr.width * .14 + (Math.random() - .5) * 10;
            const ty = sr.top - cr.top + sr.height * .62 + (Math.random() - .5) * 10;
            const c = RAINBOW[trailColorIdx++ % RAINBOW.length];
            // Soft colorful rainbow puff
            fx.spawn(2, tx, ty, -80 - Math.random() * 75, 22 + (Math.random() - .5) * 44, 7 + Math.random() * 8, .48 + Math.random() * .24, c);
            // Sparkling comic golden/rainbow star!
            if (trailColorIdx % 2 === 0) {
              const starCol = trailColorIdx % 4 === 0 ? '#ffe65a' : c;
              fx.spawn(trailColorIdx % 6 === 0 ? 1 : 0, tx, ty, -110 - Math.random() * 90, 26 + (Math.random() - .5) * 85, 6.5 + Math.random() * 6.5, .58 + Math.random() * .32, starCol);
            }
          }
        });
      }

      const arrive = () => {
        if (!visible || !busy) return;
        fx.setEmitter(null);
        onLaunch(planet.id);
        if (visible) container.classList.remove('orb-landing');
      };
      if (reduce.matches) launchTimer = setTimeout(arrive, duration);
      else launchTimer = setTimeout(() => {
        if (!visible || !busy) return;
        container.classList.add('orb-landing');
        launchTimer = setTimeout(arrive, 340);
      }, duration - 340);
    }

    for (const planet of destinations) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'orb-planet'; b.dataset.planet = planet.id;
      b.style.setProperty('--planet-accent', planet.color);
      b.style.setProperty('--card-top', planet.top);
      b.style.setProperty('--card-bot', planet.bot);
      b.style.setProperty('--card-glow', planet.glow);
      b.style.setProperty('--pill-bg', planet.pill);
      b.setAttribute('aria-label', planet.name + ' gezegenine uç');

      const art = document.createElement('img');
      art.className = 'orb-globe'; art.alt = ''; art.draggable = false;
      art.width = 1000; art.height = 610;
      art.src = 'assets/orbit/' + planet.id + '-globe.webp';

      const name = document.createElement('span'); name.className = 'orb-caption';
      name.innerHTML = '<svg class="orb-mission-mark" viewBox="0 0 48 42" aria-hidden="true" focusable="false">' + missionPictures[planet.id] + '</svg>';
      const labelTxt = document.createElement('b');
      labelTxt.textContent = planet.name;
      name.append(labelTxt);

      const sheen = document.createElement('i'); sheen.className = 'orb-card-sheen'; sheen.setAttribute('aria-hidden', 'true');
      const gloss = document.createElement('i'); gloss.className = 'orb-card-gloss'; gloss.setAttribute('aria-hidden', 'true');
      const halo = document.createElement('i'); halo.className = 'orb-halo'; halo.setAttribute('aria-hidden', 'true');
      b.append(halo, sheen, gloss, art, name);
      b.insertAdjacentHTML('beforeend', cardSparkleSvg);
      b.addEventListener('click', () => launch(planet));
      grid.appendChild(b); buttons.push(b);
    }

    grid.addEventListener('keydown', e => {
      if (busy) {e.preventDefault(); e.stopPropagation(); return;}
      const index = buttons.indexOf(document.activeElement);
      if (index < 0) return;
      if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)) {
        e.preventDefault(); e.stopPropagation();
        let next = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : (index + (e.key === 'ArrowLeft' ? -1 : 1) + buttons.length) % buttons.length;
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          const from = buttons[index].getBoundingClientRect(), cx = from.left + from.width * .5, cy = from.top + from.height * .5;
          let best = Infinity; next = index;
          for (let i = 0; i < buttons.length; i++) {
            const rect = buttons[i].getBoundingClientRect(), dy = rect.top + rect.height * .5 - cy;
            if (dy * (e.key === 'ArrowUp' ? -1 : 1) <= from.height * .45) continue;
            const distance = Math.abs(dy) * 2 + Math.abs(rect.left + rect.width * .5 - cx);
            if (distance < best) {best = distance; next = i;}
          }
        }
        buttons[next].focus();
      }
      if (e.key === ' ' || e.key === 'Enter') e.stopPropagation();
    });

    function mountVisited(button, src) {
      if (src) {
        let print = button.querySelector('.orb-postcard');
        if (!print) {
          print = document.createElement('img');
          print.className = 'orb-postcard'; print.alt = ''; print.draggable = false;
          button.append(print);
        }
        print.src = src;
      }
      if (!button.querySelector('.orb-star-badge')) {
        button.insertAdjacentHTML('beforeend', starBadgeSvg);
      }
      button.dataset.visited = 'true';
      const label = button.querySelector('b')?.textContent || button.textContent;
      button.setAttribute('aria-label', label + ' gezegenine yeniden uç');
    }

    // The update itself may reload the tab. Only that navigation carries the prints.
    window.addEventListener('feza:collect-postcards', e => {
      for (const button of buttons) {
        const print = button.querySelector('.orb-postcard');
        if (print) e.detail[button.dataset.planet] = print.src;
      }
    });
    window.addEventListener('feza:restore-postcards', e => {
      for (const button of buttons) {
        const src = e.detail?.[button.dataset.planet];
        if (typeof src === 'string' && src.length < 85000 && src.startsWith('data:image/jpeg;base64,')) mountVisited(button, src);
      }
    }, {once: true});

    function show(arrival, postcard) {
      clearFlight(); visible = true; container.hidden = false;
      container.classList.remove('hidden', 'orb-away'); container.removeAttribute('inert');
      // Refresh sound toggle in case mute changed inside expedition!
      M.muted = M.soundIsOff();
      syncSoundUi();
      live?.start();
      const arrived = buttons.find(b => b.dataset.planet === arrival);
      status.textContent = arrived ? 'Uzay üssündesin. Bir gezegen seçebilirsin.' : '';
      if (arrived) {
        mountVisited(arrived, postcard);
        arrived.focus({preventScroll: true});
      }
      if (destinations.some(p => p.id === arrival) && !reduce.matches && ship.animate) {
        // Home again: joyful bouncy landing settle at the space station!
        flight = ship.animate([
          {transform: 'translate(-37vw,-22vh) rotate(19deg) scale(.12)', opacity: 0, easing: 'cubic-bezier(.3,.5,.5,1)'},
          {transform: 'translate(-9vw,-6vh) rotate(12deg) scale(.84)', opacity: 1, offset: .5, easing: 'cubic-bezier(.3,.4,.5,1)'},
          {transform: 'translate(6px,-4px) rotate(-4deg) scale(1.05,.96)', opacity: 1, offset: .84, easing: 'ease-in-out'},
          {transform: 'translate(0,0) rotate(0deg) scale(1,1)', opacity: 1}
        ], {duration: 1650});
      }
    }
    function hide() {
      visible = false; clearFlight(); live?.stop(); container.hidden = true; container.setAttribute('inert', '');
      container.classList.add('orb-away');
    }
    show(initialArrival);
    return {show, hide};
  };
})(window.MARS);
