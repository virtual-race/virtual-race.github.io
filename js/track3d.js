/* Cierre: persecución dentro del circuito. Trazado propio. */
(() => {
  if (!VR.gl) return;
  const canvas = document.getElementById('trackGL'), btn = document.getElementById('ctaBtn'), T = THREE;
  VR.boost = 0; let want = 0;
  for (const e of ['pointerenter', 'focus']) btn.addEventListener(e, () => { want = 1; });
  for (const e of ['pointerleave', 'blur']) btn.addEventListener(e, () => { want = 0; });
  VR.stage(canvas, r => {
    const P = [[-7, 1.5], [-6.2, -2.4], [-3.4, -3.6], [-1.6, -1.4], [.8, -1.2], [2, -3.8], [5.6, -4], [7.2, -1.4], [5, .4], [6.4, 2.8], [3.4, 4.2], [.4, 2.2], [-2.4, 4], [-5.4, 3.8]];
    const curve = new T.CatmullRomCurve3(P.map(p => new T.Vector3(p[0] * 13, 0, p[1] * 13)), true, 'catmullrom', .5);
    const N = 900, LEN = curve.getLength(), pts = curve.getSpacedPoints(N).slice(0, N);
    const nor = pts.map((p, i) => { const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], x = b.x - a.x, z = b.z - a.z, l = Math.hypot(x, z); return [-z / l, x / l]; });
    const at = (d, lane, y, out) => { const u = ((d / LEN % 1) + 1) % 1 * N, i = Math.floor(u), f = u - i, a = pts[i % N], b = pts[(i + 1) % N], n = nor[i % N], m = nor[(i + 1) % N]; return out.set(a.x + (b.x - a.x) * f + (n[0] + (m[0] - n[0]) * f) * lane, y, a.z + (b.z - a.z) * f + (n[1] + (m[1] - n[1]) * f) * lane); };
    const FOG = '#05070B', fog = 'float fg(float d){return exp(-d*d*.00055);}';
    const strip = (l0, y0, l1, y1) => {
      const pos = [], uv = [], ix = [];
      for (let i = 0; i <= N; i++) { const p = pts[i % N], n = nor[i % N]; pos.push(p.x + n[0] * l0, y0, p.z + n[1] * l0, p.x + n[0] * l1, y1, p.z + n[1] * l1); uv.push(0, i / N * LEN, 1, i / N * LEN); if (i < N) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); return g;
    };
    const vs = 'varying vec2 v;varying float dz;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);dz=-p.z;gl_Position=projectionMatrix*p;}';
    const mat = (fragmentShader, uniforms = {}, o = {}) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 v;varying float dz;' + fog + fragmentShader, uniforms, side: T.DoubleSide, ...o });
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .1, 170);
    const HW = 4.2, uT = { value: 0 };
    /* piso infinito */
    const ground = new T.Mesh(new T.PlaneGeometry(420, 420), new T.ShaderMaterial({
      vertexShader: 'varying vec3 w;varying float dz;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;p=viewMatrix*p;dz=-p.z;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'varying vec3 w;varying float dz;' + fog + 'void main(){vec2 q=w.xz/5.,g=abs(fract(q-.5)-.5)/fwidth(q);float l=1.-min(min(g.x,g.y),1.);gl_FragColor=vec4(mix(vec3(.0196,.0275,.043),vec3(.03,.22,.33),l*.55*fg(dz*1.15)),1.);}'
    })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.12; scene.add(ground);
    scene.add(new T.Mesh(strip(-HW, 0, HW, 0), mat(`void main(){float x=(v.x-.5)*2.,a=abs(x),aa=fwidth(x)*1.2;float e=smoothstep(.026+aa,.0,abs(a-.955));float glow=exp(-abs(a-.955)*13.)*.42;
      float dash=smoothstep(.012+aa,.0,a)*step(.55,fract(v.y/7.));
      vec3 c=vec3(.012,.022,.036)+vec3(.1,.82,1.)*(e*1.25+glow+dash*.55);gl_FragColor=vec4(mix(vec3(.0196,.0275,.043),c,fg(dz)),1.);}`)));
    /* estelas: pared de luz detrás de cada auto */
    const cars = [{ lane: -2.75, c: '#00D9FF', d: 11, v: 1 }, { lane: 2.75, c: '#CFF6FF', d: 14.5, v: 1.012 }];
    const shape = new T.Shape([[-1.75, .16], [-1.7, .52], [-.95, .62], [-.25, .92], [.45, .9], [1.0, .56], [1.85, .36], [1.95, .14]].map(p => new T.Vector2(...p)));
    const carGeo = new T.ExtrudeGeometry(shape, { depth: 1.35, bevelEnabled: false }); carGeo.translate(0, 0, -.675); carGeo.scale(.62, .62, .72);
    const res = new T.Vector2(1, 1);
    const cg = document.createElement('canvas'); cg.width = cg.height = 128; const x2 = cg.getContext('2d'), gr = x2.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.12, 'rgba(120,240,255,.8)'); gr.addColorStop(.4, 'rgba(0,190,255,.2)'); gr.addColorStop(1, 'rgba(0,160,255,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 128, 128);
    const halo = new T.CanvasTexture(cg);
    for (const c of cars) {
      c.u = { head: { value: 0 }, len: { value: LEN }, col: { value: new T.Color(c.c) }, t: uT };
      const w = new T.Mesh(strip(c.lane, .06, c.lane, .92), mat(`uniform float head,len,t;uniform vec3 col;void main(){float b=mod(head-v.y+len,len);if(b>58.||b<.4)discard;float k=1.-b/58.;
        float top=smoothstep(.1,.0,1.-v.x),body=.24+.2*v.x+.12*sin(v.y*2.4-t*9.);gl_FragColor=vec4(col*(body*k+top*1.5*k)*fg(dz),1.);}`, c.u, { transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
      scene.add(w);
      c.m = new T.Group(); c.m.add(new T.Mesh(carGeo, new T.MeshBasicMaterial({ color: '#050a10', polygonOffset: true, polygonOffsetFactor: 1 })));
      const lm = new T.LineMaterial({ color: c.c, linewidth: 2, resolution: res }); c.m.add(new T.LineSegments2(new T.LineSegmentsGeometry().fromEdgesGeometry(new T.EdgesGeometry(carGeo, 20)), lm));
      const sp = new T.Sprite(new T.SpriteMaterial({ map: halo, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); sp.scale.set(3.4, 1.7, 1); sp.position.set(-1.15, .28, 0); c.m.add(sp); scene.add(c.m);
    }
    /* balizas y pórticos con el corte de la V */
    const posts = new T.InstancedMesh(new T.BoxGeometry(.09, 1.5, .09), new T.ShaderMaterial({ vertexShader: 'varying float y,dz;void main(){y=position.y;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);dz=-p.z;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float y,dz;' + fog + 'void main(){gl_FragColor=vec4(mix(vec3(.0196,.0275,.043),vec3(.15,.75,1.)*smoothstep(-.75,.75,y),fg(dz)),1.);}' }), 180), o3 = new T.Object3D(), v3 = new T.Vector3();
    for (let i = 0; i < 180; i++) { at(LEN * i / 180, i % 2 ? HW + 1.1 : -HW - 1.1, .65, o3.position); o3.updateMatrix(); posts.setMatrixAt(i, o3.matrix); } posts.frustumCulled = false; scene.add(posts);
    const gate = [[-HW - 1.4, 0], [-HW - 1.4, 3.3], [-HW - .3, 5.4], [HW + .3, 5.4], [HW + 1.4, 3.3], [HW + 1.4, 0]], gp = [];
    for (let i = 0; i < 9; i++) { const d = LEN * i / 9 + 12, q = gate.map(([l, y]) => at(d, l, y, new T.Vector3())); for (let j = 0; j < q.length - 1; j++) gp.push(q[j].x, q[j].y, q[j].z, q[j + 1].x, q[j + 1].y, q[j + 1].z); }
    const gm = new T.LineMaterial({ color: '#8BEFFF', linewidth: .13, worldUnits: true, resolution: res, fog: false }), gates = new T.LineSegments2(new T.LineSegmentsGeometry().setPositions(gp), gm); gates.frustumCulled = false; scene.add(gates);
    let d = 0, roll = 0, back = 0; const look = new T.Vector3(), q1 = new T.Vector3(), q2 = new T.Vector3();
    return {
      resize(w, h) { cam.aspect = w / h; cam.userData.f = w < h ? 74 : 58; back = w < h ? 7 : 0; res.set(w, h); },
      frame(t, dt) {
        VR.boost += (want - VR.boost) * Math.min(1, dt * 3);
        const b = VR.boost, sp = 17 + b * 34; d += sp * dt; uT.value = t;
        cars.forEach((c, i) => {
          const h = d + c.d + Math.sin(t * .5 + i * 2) * 1.8 + b * 5; c.u.head.value = ((h % LEN) + LEN) % LEN;
          at(h, c.lane, .02, c.m.position); at(h + 1.2, c.lane, .02, v3); c.m.rotation.y = -Math.atan2(v3.z - c.m.position.z, v3.x - c.m.position.x);
        });
        at(d - back, 0, 2.9 + back * .16 - b * .8, cam.position); at(d + 22, 0, .9, look);
        at(d + 4, 0, 0, q1); at(d + 16, 0, 0, q2);
        const a1 = Math.atan2(q1.z - cam.position.z, q1.x - cam.position.x), a2 = Math.atan2(q2.z - q1.z, q2.x - q1.x); let da = a2 - a1; da = Math.atan2(Math.sin(da), Math.cos(da));
        roll += (da * -.16 - roll) * Math.min(1, dt * 2.5);
        if (VR.pointer.live) look.y -= VR.pointer.y * 1.2;
        cam.lookAt(look); cam.rotateZ(roll); cam.fov = cam.userData.f + b * 20; cam.updateProjectionMatrix();
        r.setClearColor(FOG, 1); r.render(scene, cam);
      }
    };
  }, { alpha: false, max: 1.35 });
})();
