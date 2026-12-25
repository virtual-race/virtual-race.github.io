/* Hero: la foto del local con profundidad. El cursor mueve la cámara,
   un pulso corre por los LED reales y el scroll acelera hacia el fondo. */
(() => {
  if (!VR.gl) return;
  const run = document.getElementById('heroRun'), canvas = document.getElementById('heroGL');
  const photo = document.querySelector('.hero-on'), depth = document.querySelector('.hero-depth');
  const body = document.querySelector('.hero-body'), hud = document.querySelector('.hud'), shade = document.querySelector('.hero-shade');
  const root = document.documentElement;
  const Y0 = 300, DH = 2700, DW = 2422;
  const boot = () => {
    root.classList.add('gl-hero');
    VR.stage(canvas, r => {
      const tex = img => { const t = new THREE.Texture(img); t.colorSpace = THREE.NoColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
      const u = {
        img: { value: tex(photo) }, dep: { value: tex(depth) }, cover: { value: new THREE.Vector2(1, 1) }, map: { value: [0, 0, 1, 1] },
        vp: { value: new THREE.Vector2() }, m: { value: new THREE.Vector2() }, p: { value: 0 }, t: { value: 0 }
      };
      const mat = new THREE.ShaderMaterial({
        uniforms: u, depthTest: false,
        vertexShader: 'varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: `
          varying vec2 v; uniform sampler2D img,dep; uniform vec2 cover,vp,m; uniform vec4 map; uniform float p,t;
          vec3 D(vec2 q){ vec2 d=map.xy+q*map.zw; return texture2D(dep,vec2(d.x,1.-d.y)).rgb; }
          float hash(vec2 q){ return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); }
          vec2 view(vec2 q){
            /* zoom por profundidad: lo cercano se abre antes que el fondo */
            float k=p*p; vec2 o=q;
            for(int i=0;i<3;i++){ float d=D(clamp(o,0.,1.)).r; o=vp+(q-vp)/(1.+k*(.75+d*2.4)); o-=m*(d-.32); }
            return o;
          }
          vec3 S(vec2 q){ return texture2D(img,vec2(q.x,1.-q.y)).rgb; }
          void main(){
            vec2 q=(v-.5)*cover+.5, o=view(q), dir=(vp-o);
            float b=smoothstep(.12,.85,p)*.42, n=hash(gl_FragCoord.xy+fract(t));
            vec3 c=vec3(0.); float w=0.;
            if(b<.004){ c=S(o); } else {
              for(int i=0;i<14;i++){ float f=(float(i)+n)/14.; vec3 s=S(o+dir*f*b); float g=1.+1.6*smoothstep(.5,1.,s.b); c+=s*g; w+=g; }
              c/=w;
            }
            vec3 L=D(clamp(o,0.,1.));                       // g: recorrido, b: cercanía al LED
            float h=fract(t*.13)*1.5-.25, e=L.g-h;
            float pulse=exp(-e*e*130.)+.35*exp(-max(e*-1.,0.)*7.)*step(e,0.);
            c+=vec3(.05,.62,.9)*pulse*(pow(L.b,2.4)*.95+L.b*.16)*(1.-p);
            c*=mix(vec3(1.),vec3(.62,.86,1.02),smoothstep(.15,.7,p));
            c=mix(c,vec3(.02,.027,.043),smoothstep(.6,.97,p));
            gl_FragColor=vec4(c+(n-.5)*.016,1.);
          }`
      });
      const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
      let tall = null, cx = 0, cy = 0, p = 0;
      photo.addEventListener('load', () => { u.img.value.dispose(); u.img.value = tex(photo); tall = null; });
      return {
        resize(w, h) {
          const isTall = photo.naturalWidth < photo.naturalHeight;
          tall = isTall;
          const [x0, y0, cw, ch] = isTall ? [330, 300, 1250, 2700] : [0, 600, 2422, 1540];
          const a = (w / h) / (cw / ch);
          u.cover.value.set(a < 1 ? a : 1, a < 1 ? 1 : 1 / a);
          u.map.value = [x0 / DW, (y0 - Y0) / DH, cw / DW, ch / DH];
          u.vp.value.set((1100 - x0) / cw, (1040 - y0) / ch);
        },
        frame(t) {
          const k = VR.pointer, sway = k.live ? 0 : 1;
          const tx = k.live ? k.x : Math.sin(t * .42) * .32, ty = k.live ? k.y : Math.cos(t * .31) * .22;
          cx += (tx - cx) * .05; cy += (ty - cy) * .05;
          const span = run.offsetHeight - innerHeight, want = Math.min(1, Math.max(0, -run.getBoundingClientRect().top / Math.max(1, span)));
          p += (want - p) * .16;
          u.m.value.set(cx * (tall ? .05 : .036), cy * .026); u.p.value = p; u.t.value = t;
          const out = Math.min(1, p / .42);
          body.style.opacity = hud.style.opacity = 1 - out;
          body.style.transform = `translate3d(0,${-out * 70}px,0) scale(${1 + out * .05})`;
          body.style.visibility = out >= 1 ? 'hidden' : '';
          shade.style.opacity = 1 - Math.min(1, p / .6) * .8;
          r.render(scene, cam);
        },
        fail() { root.classList.remove('gl-hero'); body.style.cssText = hud.style.cssText = shade.style.cssText = ''; }
      };
    }, { alpha: false });
  };
  const ok = i => i.complete && i.naturalWidth ? Promise.resolve() : new Promise((a, b) => { i.addEventListener('load', a, { once: true }); i.addEventListener('error', b, { once: true }); });
  /* abierta con doble clic (file://) el navegador no deja usar fotos en WebGL */
  if (location.protocol === 'file:' && !photo.currentSrc.startsWith('data:')) return;
  Promise.all([ok(photo), ok(depth)]).then(boot, () => {});
})();
