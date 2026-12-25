/* Experiencia: simulador en holograma. El scroll mueve la cámara y enciende
   la parte de la que habla cada texto. Modelo propio, sin marcas. */
(() => {
  if (!VR.gl) return;
  const canvas = document.getElementById('rigGL'), pillars = [...document.querySelectorAll('.pillar')];
  const T = THREE, clamp = T.MathUtils.clamp;
  VR.stage(canvas, r => {
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .05, 40);
    const DIM = new T.Color('#2f6f8d'), HOT = new T.Color('#5df0ff'), res = new T.Vector2(1, 1), lines = [];
    const face = new T.MeshBasicMaterial({ color: '#07121d', polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
    const line = part => {
      const m = new T.LineMaterial({ color: DIM.clone(), linewidth: 1.5, transparent: true, resolution: res });
      m.userData = { part, heat: 0 }; lines.push(m); return m;
    };
    const box = (w, h, d) => new T.BoxGeometry(w, h, d);
    const build = () => {
      const g = new T.Group(), mats = {};
      for (const k of ['frame', 'seat', 'wheel', 'pedals', 'screen']) mats[k] = line(k);
      const put = (geo, part, pos = [0, 0, 0], rot = [0, 0, 0], to = g, edge = 24) => {
        const m = new T.Mesh(geo, face), l = new T.LineSegments2(new T.LineSegmentsGeometry().fromEdgesGeometry(new T.EdgesGeometry(geo, edge)), mats[part]);
        l.userData.n = l.geometry.instanceCount; const o = new T.Group(); o.add(m, l); o.position.set(...pos); o.rotation.set(...rot); to.add(o); return o;
      };
      const extr = (pts, depth, hole) => {
        const s = new T.Shape(pts.map(p => new T.Vector2(...p))); if (hole) s.holes.push(new T.Path(hole.map(p => new T.Vector2(...p))));
        const e = new T.ExtrudeGeometry(s, { depth, bevelEnabled: false }); e.translate(0, 0, -depth / 2); return e;
      };
      /* chasis */
      put(box(1.7, .03, .86), 'frame', [.1, .015, 0]);
      for (const z of [-.27, .27]) put(box(1.5, .055, .055), 'frame', [.12, .085, z]);
      for (const x of [-.45, .1, .72]) put(box(.055, .05, .54), 'frame', [x, .085, 0]);
      for (const z of [-.29, .29]) {
        put(box(.05, .62, .05), 'frame', [.36, .4, z], [0, 0, -.16]);
        put(box(.5, .045, .045), 'frame', [.15, .3, z], [0, 0, .12]);
      }
      put(box(.05, .05, .62), 'frame', [.42, .7, 0]);
      /* butaca: perfil de competición */
      const side = [[-.12, .02], [.34, .1], [.38, .19], [.3, .235], [-.02, .16], [-.2, .5], [-.27, .86], [-.31, 1.0], [-.39, 1.0], [-.38, .8], [-.31, .42], [-.2, .06]];
      put(extr(side, .36), 'seat', [-.32, .12, 0]);
      const bolster = [[-.1, .04], [.36, .13], [.38, .27], [.12, .31], [-.04, .36], [-.1, .62], [-.24, .74], [-.33, .56], [-.27, .28], [-.18, .08]];
      for (const z of [-.225, .225]) put(extr(bolster, .07), 'seat', [-.32, .12, z]);
      const head = [[-.24, .8], [-.18, .9], [-.24, 1.04], [-.35, 1.05], [-.4, .92], [-.34, .78]];
      for (const z of [-.17, .17]) put(extr(head, .05), 'seat', [-.32, .12, z]);
      /* volante GT */
      const wheel = new T.Group(); wheel.position.set(.26, .82, 0); wheel.rotation.set(0, -Math.PI / 2, 0); g.add(wheel);
      const tilt = new T.Group(); tilt.rotation.x = -.32; wheel.add(tilt);
      const spin = new T.Group(); tilt.add(spin);
      const R = [], I = [], n = 44;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = v => Math.sign(v) * Math.pow(Math.abs(v), .62);
        R.push([f(c) * .165, Math.max(-.112, f(s) * .128)]); I.push([f(c) * .128, clamp(f(s) * .1, -.078, .094)]);
      }
      put(extr(R, .034, I), 'wheel', [0, 0, 0], [0, 0, 0], spin, 40);
      put(box(.2, .105, .03), 'wheel', [0, .005, 0], [0, 0, 0], spin);
      for (const x of [-.112, .112]) put(box(.05, .03, .024), 'wheel', [x, .01, 0], [0, 0, 0], spin);
      for (const x of [-.066, .066]) for (const y of [-.024, .034]) put(new T.CylinderGeometry(.0105, .0105, .016, 12), 'wheel', [x, y, .02], [Math.PI / 2, 0, 0], spin, 40);
      put(box(.07, .042, .006), 'wheel', [0, .024, .018], [0, 0, 0], spin);
      put(box(.15, .15, .22), 'frame', [0, 0, -.16], [0, 0, 0], tilt);
      /* pedalera y freno de mano */
      put(box(.3, .025, .42), 'pedals', [.74, .19, 0], [0, 0, .5]);
      for (const z of [-.13, 0, .12]) { put(box(.02, .15, .062), 'pedals', [.69, .29, z], [0, 0, .3]); put(box(.016, .12, .016), 'pedals', [.715, .22, z], [0, 0, .3]); }
      put(box(.05, .5, .05), 'frame', [.16, .36, .4]); put(box(.13, .06, .1), 'frame', [.16, .64, .4]);
      put(new T.CylinderGeometry(.016, .02, .24, 10), 'wheel', [.14, .78, .4], [0, 0, .2], g, 40);
      /* pantalla curva */
      put(box(.05, 1.0, .06), 'frame', [.98, .58, 0]);
      const cols = 14, wide = 1.12, high = .56, pos = [], uv = [], idx = [], rim = [];
      for (let i = 0; i <= cols; i++) { const f = i / cols * 2 - 1, z = f * wide / 2, x = .88 - f * f * .11; for (const j of [0, 1]) { pos.push(x, .8 + j * high, z); uv.push(i / cols, j); } if (i < cols) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      for (let i = 0; i < cols; i++) for (const j of [0, 1]) rim.push(...pos.slice((i * 2 + j) * 3, (i * 2 + j) * 3 + 3), ...pos.slice((i * 2 + 2 + j) * 3, (i * 2 + 2 + j) * 3 + 3));
      for (const i of [0, cols]) rim.push(...pos.slice(i * 6, i * 6 + 6));
      const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); sg.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); sg.setIndex(idx);
      const glass = new T.Mesh(sg, game); g.add(glass);
      const rl = new T.LineSegments2(new T.LineSegmentsGeometry().setPositions(rim), mats.screen); rl.userData.n = rim.length / 6; g.add(rl);
      return { g, spin, mats };
    };
    /* lo que se ve en la pantalla: una pista en perspectiva, en vivo */
    const road = new T.ShaderMaterial({
      uniforms: { t: { value: 0 }, turn: { value: 0 }, on: { value: .5 } }, side: T.DoubleSide,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform float t,turn,on;
        void main(){ vec2 q=vec2((v.x-.5)*2.,v.y); float hz=.56; vec3 c=mix(vec3(.01,.05,.09),vec3(.03,.2,.32),smoothstep(1.,hz,q.y));
          if(q.y<hz){ float z=.16/(hz-q.y+.012); float x=q.x*z*1.7+turn*z*z*.035; float s=fract(z*1.1+t*2.6);
            c=mix(vec3(.012,.045,.075),vec3(.02,.03,.05),step(abs(x),1.));
            c+=vec3(.1,.85,1.)*(smoothstep(.09,.0,abs(abs(x)-1.))*1.1+smoothstep(.045,.0,abs(x))*step(.5,s)*.8);
            c+=vec3(.05,.3,.4)*step(1.12,abs(x))*step(abs(x),1.42)*step(.5,fract(z*2.+t*5.2))*1.3;
            c*=smoothstep(9.,1.2,z)*.9+.1; }
          else { float m=.6+.09*sin(q.x*3.+turn*.6)+.04*sin(q.x*9.+turn); c=mix(vec3(.012,.07,.11),c,step(m,q.y)); c+=vec3(.1,.7,.9)*smoothstep(.008,.0,abs(q.y-m))*.8; }
          c+=vec3(.3,.95,1.)*step(abs(q.y-.93),.012)*step(abs(q.x),.62)*step(q.x,-.62+1.24*fract(t*.11));
          gl_FragColor=vec4(c*on,1.); }`
    });
    var game = road;
    const a = build(), b = build();
    scene.add(a.g, b.g); b.g.position.z = 1.35;
    /* piso: grilla que se pierde */
    const floor = new T.Mesh(new T.PlaneGeometry(14, 14), new T.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { t: { value: 0 } },
      vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader: `varying vec3 w;uniform float t;void main(){vec2 q=w.xz/.45;vec2 g=abs(fract(q-.5)-.5)/fwidth(q);float l=1.-min(min(g.x,g.y),1.);float d=length(w.xz-vec2(.1,.3));
        float ring=exp(-pow((d-fract(t*.16)*5.)*5.,2.))*.5;gl_FragColor=vec4(vec3(.15,.75,.95),(l*(.2+ring)+ring*.05)*smoothstep(3.6,.4,d));}`
    })); floor.rotation.x = -Math.PI / 2; scene.add(floor);

    /* cámaras: [posición, objetivo] por pilar */
    const wideK = [
      [[-2.1, 1.5, -1.55], [.2, .72, .02]],
      [[-.78, 1.62, -.62], [.62, .93, .02]],
      [[-.52, 1.26, -.72], [.4, .66, .06]],
      [[-2.75, 2.1, -2.0], [.2, .62, .6]]
    ];
    const ps = new T.Vector3(), tg = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3();
    const HEAT = { frame: [.1, .05, .2, .5], seat: [.35, .05, .1, 1], wheel: [.4, .35, 1, 1], pedals: [.25, 0, 1, .7], screen: [.6, 1, .3, 1] };
    let s = 0, grow = 0, portrait = false;
    const ease = x => x * x * (3 - 2 * x);
    return {
      resize(w, h, d) { portrait = w / h < 1; cam.aspect = w / h; cam.fov = w / h < 1.05 ? 44 : 34; cam.updateProjectionMatrix(); res.set(w, h); },
      frame(t, dt) {
        const mid = innerHeight * (portrait || innerWidth < 961 ? .72 : .52);
        let want = 0;
        pillars.forEach((el, i) => { const q = el.getBoundingClientRect(); const e = clamp((mid - q.top) / (q.height * .55) + .35, 0, 1); if (e > 0) want = Math.max(want, i + e); });
        want = clamp(want, 0, 3); s += (want - s) * Math.min(1, dt * 3.4);
        grow = Math.min(1, grow + dt * .55);
        const i = Math.min(2, Math.floor(s)), f = ease(clamp((s - i) * 1.25 - .12, 0, 1));
        A.set(...wideK[i][0]); B.set(...wideK[i + 1][0]); ps.lerpVectors(A, B, f);
        A.set(...wideK[i][1]); B.set(...wideK[i + 1][1]); tg.lerpVectors(A, B, f);
        const k = VR.pointer, orb = (k.live ? k.x * .22 : 0) + Math.sin(t * .35) * .07 * (1 - .6 * Math.min(1, Math.abs(s - 1.5) < .8 ? 1 : 0));
        ps.sub(tg); const cs = Math.cos(orb), sn = Math.sin(orb); ps.set(ps.x * cs - ps.z * sn, ps.y + (k.live ? k.y * .12 : 0), ps.x * sn + ps.z * cs).add(tg);
        cam.position.copy(ps); cam.lookAt(tg);
        const steer = Math.sin(t * 1.1) * .55 + Math.sin(t * 2.3) * .16, sw = clamp(s - .9, 0, 1);
        a.spin.rotation.z = steer * (.35 + sw); b.spin.rotation.z = Math.sin(t * 1.1 + .7) * .9;
        road.uniforms.t.value = t; road.uniforms.turn.value = steer * 2.2; road.uniforms.on.value = .55 + .6 * Math.max(0, 1 - Math.abs(s - 1)) + .3 * clamp(s - 2, 0, 1);
        floor.material.uniforms.t.value = t;
        const two = ease(clamp((s - 2.1) / .7, 0, 1)); b.g.visible = two > .01;
        const g = 1 - Math.pow(1 - grow, 3);
        a.g.traverse(o => { if (o.isLineSegments2) o.geometry.instanceCount = Math.ceil(o.userData.n * g); });
        b.g.traverse(o => { if (o.isLineSegments2) o.geometry.instanceCount = Math.ceil(o.userData.n * two); else if (o.isMesh && o.material === road) o.visible = two > .85; });
        for (const m of lines) {
          const h = HEAT[m.userData.part], j = Math.min(2, Math.floor(s)), v = h[j] + (h[j + 1] - h[j]) * (s - j);
          m.color.lerpColors(DIM, HOT, v); m.linewidth = 1.25 + v * 1.15; m.opacity = .42 + v * .58;
        }
        pillars.forEach((el, n) => el.classList.toggle('now', Math.round(clamp(s, 1, 3)) === n + 1));
        r.render(scene, cam);
      },
      fail() { document.documentElement.classList.remove('gl'); }
    };
  });
})();
