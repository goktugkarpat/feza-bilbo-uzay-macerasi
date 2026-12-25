/* Gentle, child-paced snowflake play for the existing sled.
 * Owns only slideState.x/speed/score and the supplied rings' taken/visibility.
 * The host owns jump physics, seats, camera, boarding and completed tasks.
 */
(function (M) {
  'use strict';
  const T = window.THREE;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const GOLD = 0xffe055, ICE = 0x9ef4ff, QUIET = 0x458fa8, DARK = 0x32204d;
  let flakeGeometry = null, flakeMaterial = null, lightGeometry = null, lightMaterial = null, starGeometry = null, starMaterial = null, boostRingGeo = null, boostRingMat = null, puffGeo = null, puffMat = null;

  function resources() {
    if (flakeGeometry) return;
    const pieces = [], matrix = new T.Matrix4(), rotation = new T.Matrix4(), color = new T.Color();
    function add(g, tint, x, y, angle) {
      rotation.makeRotationZ(angle || 0); matrix.makeTranslation(x || 0, y || 0, 0).multiply(rotation);
      g.applyMatrix4(matrix); const flat = g.index ? g.toNonIndexed() : g;
      if (flat !== g) g.dispose();
      const p = flat.attributes.position, colors = new Float32Array(p.count * 3); color.setHex(tint);
      for (let i = 0; i < p.count; i++) { colors[i * 3] = color.r; colors[i * 3 + 1] = color.g; colors[i * 3 + 2] = color.b; }
      flat.setAttribute('color', new T.BufferAttribute(colors, 3)); pieces.push(flat);
    }
    function ray(length, width) {
      const s = new T.Shape(); s.moveTo(-width / 2, 0); s.lineTo(-width / 2, length - width / 2);
      s.lineTo(0, length); s.lineTo(width / 2, length - width / 2); s.lineTo(width / 2, 0); s.closePath();
      const g = new T.ExtrudeGeometry(s, { depth: .065, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1, steps: 1 });
      g.translate(0, 0, -.0325); return g;
    }
    for (let arm = 0; arm < 6; arm++) {
      const a = arm * Math.PI / 3, sx = -Math.sin(a), sy = Math.cos(a);
      add(ray(.76, .115), ICE, 0, 0, a);
      for (const side of [-1, 1]) add(ray(.30, .09), 0xe8fcff, sx * .40, sy * .40, a + side * .79);
    }
    const core = new T.IcosahedronGeometry(.25, 0); core.scale(1, 1, .58); add(core, GOLD, 0, 0, .18);
    const total = pieces.reduce((n, g) => n + g.attributes.position.count, 0);
    const positions = new Float32Array(total * 3), normals = new Float32Array(total * 3), colors = new Float32Array(total * 3);
    let offset = 0;
    for (const g of pieces) { positions.set(g.attributes.position.array, offset); normals.set(g.attributes.normal.array, offset); colors.set(g.attributes.color.array, offset); offset += g.attributes.position.array.length; g.dispose(); }
    flakeGeometry = new T.BufferGeometry(); flakeGeometry.setAttribute('position', new T.BufferAttribute(positions, 3));
    flakeGeometry.setAttribute('normal', new T.BufferAttribute(normals, 3)); flakeGeometry.setAttribute('color', new T.BufferAttribute(colors, 3));
    flakeGeometry.computeBoundingSphere();
    flakeMaterial = new T.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .08, emissive: 0x4cc4e0, emissiveIntensity: .38 });
    lightGeometry = new T.SphereGeometry(1, 12, 8);
    lightMaterial = new T.MeshStandardMaterial({ roughness: .35, metalness: .08, emissive: 0xffb838, emissiveIntensity: .28 });
    // Chunky comic 5-point collectible track stars
    const st = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .22 : .48;
      if (i) st.lineTo(Math.cos(a) * r, Math.sin(a) * r); else st.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    st.closePath();
    starGeometry = new T.ExtrudeGeometry(st, { depth: .11, bevelEnabled: true, bevelThickness: .035, bevelSize: .03, bevelSegments: 1, steps: 1 });
    starGeometry.translate(0, 0, -.055);
    starMaterial = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffaa28, emissiveIntensity: .55, roughness: .25, metalness: .12 });
    boostRingGeo = new T.TorusGeometry(1.42, .11, 10, 28);
    boostRingMat = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0x32e0d4, emissiveIntensity: .62, roughness: .24, metalness: .12 });
    puffGeo = new T.SphereGeometry(1, 8, 6);
    puffMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .88, depthWrite: false });
  }

  M.createSledPlay = function ({ root, world, rings, slideState, player, dog, onCollect, sound }) {
    if (!root || !world || !rings || !slideState) throw new Error('Sled play needs root, world, rings and slideState.');
    resources();
    const count = rings.length, flakes=rings.filter(q=>!q.kind||q.kind==='snowflake').length, order = new Uint8Array(count), pop = new Float32Array(count);
    const gemMesh = new T.InstancedMesh(flakeGeometry, flakeMaterial, count); gemMesh.name = 'Touchable snowflakes along the ice expedition';
    gemMesh.instanceMatrix.setUsage(T.DynamicDrawUsage); gemMesh.frustumCulled = false; gemMesh.visible = false; root.add(gemMesh);
    const progress = new T.Group(); progress.name = 'Sled warm snowflake lights';
    const lights = new T.InstancedMesh(lightGeometry, lightMaterial, flakes * 2); lights.name = 'Sled progress lights'; lights.frustumCulled = false; progress.add(lights);
    const controlPoint=new T.Vector3();
    const pose = new T.Object3D(), tint = new T.Color(), targetPoint = { x: 0, y: 0, z: .2, kind: 'sledSnowflake' };
    let active = false, collected = 0, snowflakes=0, direction = 1, velocity = 0, waiting = false, jumpReady = true, clock = 0, boostTimer = 0, finishFanfare = false, exhaustClock = 0;
    const isFlake=q=>!q.kind||q.kind==='snowflake';

    // === COMIC COASTER EXTRAS: Glowing Turbo Speed-Boost Rings, Bonus Stars & Rocket Exhaust Puffs ===
    const boostData = [295.5, 315.5, 336.5].map((x, idx) => ({ x, y: world.ground(x) + 1.55, hit: false, flash: 0, color: [0x3ef5e0, 0xff6fa8, 0xffe055][idx] }));
    const boostMesh = new T.InstancedMesh(boostRingGeo, boostRingMat, boostData.length);
    boostMesh.name = 'Turbo hız halkaları'; boostMesh.frustumCulled = false; boostMesh.visible = false; root.add(boostMesh);
    for (let i = 0; i < boostData.length; i++) boostMesh.setColorAt(i, tint.setHex(boostData[i].color));

    const bonusXs = [285.5, 292.2, 299.2, 310.0, 319.8, 323.6, 332.8, 341.2];
    const bonusColors = [0xffe055, 0xff6fa8, 0x46f5e4, 0xd494ff];
    const bonusStars = bonusXs.map((x, idx) => ({ x, y: world.ground(x) + 1.65 + (idx % 2) * .45, taken: false, pop: 0, color: bonusColors[idx % bonusColors.length] }));
    const bonusMesh = new T.InstancedMesh(starGeometry, starMaterial, bonusStars.length);
    bonusMesh.name = 'Kızak yolu yıldızları'; bonusMesh.frustumCulled = false; bonusMesh.visible = false; root.add(bonusMesh);
    for (let i = 0; i < bonusStars.length; i++) bonusMesh.setColorAt(i, tint.setHex(bonusStars[i].color));

    const puffPoolCount = 18;
    const exhaustMesh = new T.InstancedMesh(puffGeo, puffMat, puffPoolCount);
    exhaustMesh.name = 'Roket kızak köpük izi'; exhaustMesh.frustumCulled = false; exhaustMesh.visible = false; root.add(exhaustMesh);
    const exhaustColors = [0x8ef7ff, 0xffe670, 0xff88b8, 0xffffff];
    const puffs = [];
    for (let i = 0; i < puffPoolCount; i++) {
      puffs.push({ life: 0, max: .55, x: 0, y: -20, z: -1.1, vx: 0, vy: 0, s: .16 });
      pose.position.set(0, -20, 0); pose.scale.setScalar(.0001); pose.updateMatrix();
      exhaustMesh.setMatrixAt(i, pose.matrix); exhaustMesh.setColorAt(i, tint.setHex(exhaustColors[i % exhaustColors.length]));
    }
    function spawnExhaust(x, y, boost) {
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i]; if (p.life > 0) continue;
        p.life = p.max = boost ? .62 : .46;
        p.x = x - direction * 1.65; p.y = y + .32 + (i % 3) * .08; p.z = -1.1 + ((i % 3) - 1) * .22;
        p.vx = -direction * (1.8 + (boost ? 1.8 : 0) + (i % 3) * .4); p.vy = .55 + (i % 3) * .35;
        p.s = boost ? .26 : .17;
        exhaustMesh.visible = true;
        break;
      }
    }

    function nextIndex() { for (let k = 0; k < count; k++) { const i = order[k]; if (!rings[i].taken) return i; } return -1; }
    function setLight(i, lit) {
      pose.rotation.set(0, 0, 0); pose.position.set((i - (flakes - 1) / 2) * .23, 0, 0); pose.scale.set(.10, .10, .045); pose.updateMatrix();
      lights.setMatrixAt(i * 2, pose.matrix); lights.setColorAt(i * 2, tint.setHex(DARK));
      pose.position.z = .038; pose.scale.set(.077, .077, .037); pose.updateMatrix(); lights.setMatrixAt(i * 2 + 1, pose.matrix);
      lights.setColorAt(i * 2 + 1, tint.setHex(lit ? GOLD : QUIET)); lights.instanceMatrix.needsUpdate = true; lights.instanceColor.needsUpdate = true;
    }
    for (let i = 0; i < count; i++) { order[i] = i; gemMesh.setColorAt(i, tint.setHex(0xffffff)); }
    for (let i = 0; i < flakes; i++) setLight(i,false);

    function begin() {
      active = true; collected = 0; snowflakes=0; velocity = 0; waiting = false; jumpReady = true; clock = 0; boostTimer = 0; finishFanfare = false; exhaustClock = 0;
      direction = slideState.to >= slideState.from ? 1 : -1;
      slideState.score = 0; slideState.speed = 0;
      for (let k = 0; k < count; k++) {
        const i = direction > 0 ? k : count - 1 - k; order[k] = i;
        rings[k].taken = !!rings[k].workshop?.complete();if(rings[k].taken)collected++;rings[k].ring.visible = false; rings[k].inner.visible = false; pop[k] = 0;
      }
      for (let k = 0; k < boostData.length; k++) { boostData[k].hit = false; boostData[k].flash = 0; }
      for (let k = 0; k < bonusStars.length; k++) { bonusStars[k].taken = false; bonusStars[k].pop = 0; }
      for (let k = 0; k < puffs.length; k++) puffs[k].life = 0;
      for(let k=0;k<flakes;k++)setLight(k,false);
      gemMesh.visible = true; boostMesh.visible = true; bonusMesh.visible = true;
      update(0, 0, world.ground(slideState.x) + .12 + (slideState.lift || 0));
    }

    function advance(dt) {
      if (!active || slideState.phase !== 'slide' || !(dt > 0)) { slideState.speed = 0; return slideState.x; }
      dt = Math.min(dt, .1); const i = nextIndex();
      boostTimer = Math.max(0, boostTimer - dt);
      const stop = i < 0 ? slideState.to : rings[i].x - direction * (rings[i].stopOffset || 1.0);
      const remaining = Math.max(0, direction * (stop - slideState.x));
      waiting = i >= 0 && remaining < .055;
      const topSpeed = boostTimer > 0 ? 6.4 : 4.25;
      const wanted = remaining < .001 ? 0 : Math.min(topSpeed, (boostTimer > 0 ? 1.8 : .92) + remaining * 1.25);
      velocity = damp(velocity, wanted, wanted > velocity ? 4.4 : 6.8, dt);
      const step = Math.min(remaining, velocity * dt), before = slideState.x;
      slideState.x += direction * step;
      if (remaining - step < .025) slideState.x = stop;
      slideState.speed = (slideState.x - before) / dt;
      if (Math.abs(stop - slideState.x) < .026) { velocity = damp(velocity, 0, 9, dt); waiting = i >= 0; }
      return slideState.x;
    }

    function collect(i, action) {
      if (i < 0 || rings[i].taken || !active || slideState.phase !== 'slide') return false;
      const q = rings[i]; q.taken = true; q.ring.visible = false; q.inner.visible = false;
      pop[i] = .001; collected++; if(isFlake(q)){snowflakes++;setLight(snowflakes-1,true);}slideState.score = snowflakes; waiting = false;
      // A single jump cannot collect a later gem during the same flight.
      if (action === 'jump' || (slideState.lift || 0) > .1) jumpReady = false;
      boostTimer = Math.max(boostTimer, .55);
      if (typeof sound === 'function') sound('collect');
      M.sfx?.('star-pop');
      M.burst?.(q.x, q.y, { count: 20, palette: 'rainbow', spread: 1.25 });
      if (typeof onCollect === 'function') onCollect(q, i, collected);
      return true;
    }

    function update(dt, t, sledY) {
      if (!active) return;
      dt = clamp(Number(dt) || 0, 0, .1); clock += dt;
      const i = nextIndex(), lift = Number(slideState.lift) || 0, vy = Number(slideState.vy) || 0;
      const curY = Number.isFinite(sledY) ? sledY : world.ground(slideState.x) + .12 + lift;
      if (lift < .08 && vy <= .25) jumpReady = true;
      if (dt > 0 && slideState.phase === 'slide' && i >= 0 && isFlake(rings[i]) && jumpReady && lift > .34 && vy > .1 && Math.abs(slideState.x - rings[i].x) < 2.3) {
        const center = curY + 1.15;
        if (Math.abs(center - rings[i].y) < 1.6) collect(i, 'jump');
      }
      // Turbo speed-boost rings: joyful mini speed surge + bouncy spring hop over hills!
      for (let b = 0; b < boostData.length; b++) {
        const br = boostData[b];
        if (!br.hit && slideState.phase === 'slide' && Math.abs(slideState.x - br.x) < 1.15) {
          br.hit = true; br.flash = 1; boostTimer = 1.25;
          if ((slideState.lift || 0) < .35) slideState.vy = Math.max(slideState.vy || 0, 3.8);
          M.sfx?.('star-pop'); if (typeof sound === 'function') sound('slide');
          M.burst?.(br.x, br.y, { count: 22, palette: 'rainbow', spread: 1.3 }); M.puff?.(br.x, br.y - .6, -direction);
        }
        br.flash = Math.max(0, br.flash - dt * 2.2);
        const sc = br.hit ? 1 + br.flash * .45 : 1 + Math.sin(clock * 4 + b) * .06;
        pose.position.set(br.x, br.y + Math.sin(clock * 2.5 + b) * .08, -1.1);
        pose.rotation.set(0, Math.PI * .5, clock * (br.hit ? 6 : 1.6) + b);
        pose.scale.setScalar(sc); pose.updateMatrix(); boostMesh.setMatrixAt(b, pose.matrix);
      }
      boostMesh.instanceMatrix.needsUpdate = true;

      // Collectible comic bonus stars along the hill arcs (auto-collected on glide/hop!)
      for (let s = 0; s < bonusStars.length; s++) {
        const st = bonusStars[s];
        if (!st.taken && slideState.phase === 'slide' && Math.abs(slideState.x - st.x) < 1.45) {
          st.taken = true; st.pop = .001;
          M.sfx?.('star-pop'); M.burst?.(st.x, st.y, { count: 14, palette: 'rainbow' });
        }
        let sc = st.taken ? 0 : 1 + Math.sin(clock * 4.2 + s) * .10;
        let sy = st.y + Math.sin(clock * 2.6 + s * 1.1) * .12;
        if (st.pop > 0) {
          st.pop += dt; const u = Math.min(1, st.pop / .45);
          sc = (1 + Math.sin(u * Math.PI) * .55) * (1 - u); sy = st.y + u * .95;
          if (u >= 1) st.pop = 0;
        }
        pose.position.set(st.x, sy, -.95);
        pose.rotation.set(0, clock * (st.taken ? 9 : 2.2) + s, Math.sin(clock * 2 + s) * .12);
        pose.scale.setScalar(Math.max(.0001, sc)); pose.updateMatrix(); bonusMesh.setMatrixAt(s, pose.matrix);
      }
      bonusMesh.instanceMatrix.needsUpdate = true;

      // Sparkling rocket-sled exhaust puffs!
      if (slideState.phase === 'slide' && Math.abs(slideState.speed || 0) > .45) {
        exhaustClock += dt * (boostTimer > 0 ? 18 : 10);
        if (exhaustClock >= 1) {
          exhaustClock -= 1;
          spawnExhaust(slideState.x, curY, boostTimer > 0);
          if (boostTimer > 0) M.puff?.(slideState.x - direction * 1.5, curY + .3, -direction);
        }
      }
      if (exhaustMesh.visible) {
        let anyPuff = false;
        for (let k = 0; k < puffs.length; k++) {
          const p = puffs[k]; if (p.life <= 0) continue;
          p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
          const u = clamp(p.life / p.max, 0, 1);
          pose.position.set(p.x, p.y, p.z); pose.rotation.set(0, 0, 0);
          pose.scale.setScalar(p.life > 0 ? p.s * (1.35 - u * .6) * Math.min(1, u * 3) : .0001);
          pose.updateMatrix(); exhaustMesh.setMatrixAt(k, pose.matrix);
          if (p.life > 0) anyPuff = true;
        }
        exhaustMesh.instanceMatrix.needsUpdate = true;
        if (!anyPuff) exhaustMesh.visible = false;
      }

      const next = nextIndex();
      for (let k = 0; k < count; k++) {
        const q = rings[k], taken = q.taken, isNext = k === next;
        let scale = taken ? 0 : isNext ? 1.12 + Math.sin(clock * 3.8) * .07 : .78;
        let y = q.y + (taken ? 0 : Math.sin(clock * 2.1 + k) * .08);
        if (pop[k] > 0) {
          pop[k] += dt; const u = Math.min(1, pop[k] / .65); scale = (1.15 + Math.sin(u * Math.PI) * .35) * (1 - u); y = q.y + u * .85;
          if (u >= 1) pop[k] = 0;
        }
        pose.position.set(q.x, y, (q.ring.position.z || 0) + .13); pose.rotation.set(0, taken ? clock * 2.8 : Math.sin(clock * .9 + k) * .16, taken ? clock * .9 : Math.sin(clock * .8 + k) * .06);
        pose.scale.setScalar(isFlake(q)?Math.max(.0001, scale):.0001); pose.updateMatrix(); gemMesh.setMatrixAt(k, pose.matrix);
        gemMesh.setColorAt(k, tint.setHex(taken ? 0xffe066 : isNext ? 0xffffff : 0xa6e4f5));
      }
      gemMesh.instanceMatrix.needsUpdate = true; gemMesh.instanceColor.needsUpdate = true;

      // Celebratory finish fanfare on reaching the end!
      if (!finishFanfare && finished()) {
        finishFanfare = true;
        boostMesh.visible = false; bonusMesh.visible = false;
        M.sfx?.('star-pop');
        M.burst?.(slideState.x, curY + 1.4, { count: 34, palette: 'rainbow', spread: 1.45, vy: 2.3 });
        M.puff?.(slideState.x, curY + .6, 0);
      }
    }

    function pointer(type, p, event) {
      if (!active || slideState.phase !== 'slide') return false;
      const pending=nextIndex();if(pending>=0&&rings[pending].workshop&&Math.abs(rings[pending].x-slideState.x)<5.4){const accepted=rings[pending].workshop.pointer(type,p,event);if(rings[pending].workshop.complete())collect(pending,'match');return accepted;}
      if (type !== 'down' || !p) return false;
      const i = nextIndex(); if (i < 0 || Math.abs(rings[i].x - slideState.x) > 5.4) return false;
      const q = rings[i];
      if(!isFlake(q))return q.control&&M.touchPlayPart(p,q.control,.34)?collect(i,'tap'):false;
      const z=(q.ring.position.z||0)+.13,y=q.y+Math.sin(clock*2.1+i)*.08,camera=M.camera,k=camera.position.z/(camera.position.z-z),x=camera.position.x+(q.x-camera.position.x)*k,yy=camera.position.y+(y-camera.position.y)*k;
      if(Math.hypot(p.x-x,p.y-yy)<1.48)return collect(i,'tap');
      return false;
    }

    function target() {
      if (!active || slideState.phase !== 'slide') return null;
      const i = nextIndex(); if (i < 0 || Math.abs(rings[i].x - slideState.x) > 5.1) return null;
      if(rings[i].workshop)return rings[i].workshop.target();
      const q=rings[i];if(q.targetNode){q.targetNode.getWorldPosition(controlPoint);targetPoint.x=controlPoint.x;targetPoint.y=controlPoint.y;targetPoint.z=controlPoint.z;}else{targetPoint.x=q.x;targetPoint.y=q.y+Math.sin(clock*1.8+i)*.055;targetPoint.z=(q.ring.position.z||0)+.13;}targetPoint.kind=q.kind||'sledSnowflake';
      return targetPoint;
    }
    function finished() { return active && collected === count && Math.abs(slideState.x - slideState.to) < .035; }
    const status={active:false,collected:0,snowflakes:0,total:count,waiting:false,next:-1,direction:1,speed:0,finished:false};
    function state(){status.active=active;status.collected=collected;status.snowflakes=snowflakes;status.waiting=waiting;status.next=nextIndex();status.direction=direction;status.speed=slideState.speed||0;status.finished=finished();return status;}
    return { begin, advance, update, pointer, target, finished, state, nextIndex, progress, gems: gemMesh };
  };
})(window.MARS);
