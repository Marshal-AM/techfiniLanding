/* Merchant Risk Report · "seven weights"
   Hero: seven brass shop weights, one per risk area and sized by its weight, are raymarched in WebGL and drop with
   real weight onto a shelf that rests on the name. Two carry amber enamel bands with their reason codes; a live pulse
   keeps running along the shelf. Then the case as a picture story (a score you can see, 33 capsules that fill, the
   two reasons as drawings, the verdict sealed by a ring), the seven-area instrument, 33 checks routed into a lane, a live
   payment trace that fires alerts, and re-KYC countdown rings.
   The WebGL hero renders on demand only; every loop stops off screen; DOM motion is transform / opacity only. */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF || !TF.gsap) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce, fine } = TF;
  const NS = "http://www.w3.org/2000/svg", TAU = Math.PI * 2;
  const AREAS = [["Identity", 18], ["Integrity", 14], ["Documents", 12], ["Business", 16], ["Location", 12], ["Category", 14], ["History", 14]];
  const WTS = AREAS.map((a) => a[1]);
  const CAT = 5; // Category: the flagged area (high-risk MCC)
  const axis = (i) => -Math.PI / 2 + (i * TAU) / 7;
  const isMob = () => innerWidth < 900;
  const mk = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  const pts = (rs) => rs.map((r, i) => `${(Math.cos(axis(i)) * r).toFixed(2)},${(Math.sin(axis(i)) * r).toFixed(2)}`).join(" ");
  const watch = (node, cb, margin = "0px") => { const io = new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: margin }); io.observe(node); return io; };
  const shape = (scale) => WTS.map((w) => scale * Math.pow(w / 18, 1.6));

  /* =================================================================
     HERO · seven brass weights stand on the name
     ================================================================= */
  function hero() {
    const sec = $(".mrr-hero"); if (!sec) return;
    const cv = $(".mrr-wcv", sec), stage = $(".mrr-stage", sec), engr = $(".mrr-engr", sec), inner = $(".mrr-hero-in", sec);
    const shelf = $(".mrr-shelf", sec), slot = $(".mrr-slot", sec), crumb = $(".pp-crumb", sec), live = $(".mrr-livetag", sec);
    const notes = $$(".mrr-note", sec), scEl = $("[data-mrr-sc]", sec);
    const FLAGGED = [2, 5]; // Documents (GST could not be verified) and Category (high-risk MCC)
    const WT = AREAS.map(([name, w], i) => { const r = 0.62 + 0.38 * (w - 12) / 6; return { i, name, w, r, h: 2.05 * r, top: 2.05 * r + 0.78 * r, x: 0, z: 0, y: 0, ring: 0, flag: 0 }; });
    const eng = WT.map((o) => { const s = document.createElement("span"); s.className = "mrr-eg"; s.innerHTML = `<small>${o.name}</small><b>${o.w}</b>`; engr.appendChild(s); return s; });

    // a long shift lens raised above the shelf: its axis stays level, so every vertical stays vertical (no lean)
    const D = 46, C = [0, 1.2 + D * 0.27, D], F = [0, 0, -1], U = [0, 1, 0];
    let S = 100, cx = 0, cy = 0, W = 1, H = 1, dpr = 1, mob = false, zF = 1.2, shelfY = 0, lx = -1.3, lxT = -1.3, dirty = true;
    let wx0 = 0, wx1 = 1; // the horizontal window the scene is shaded in (the object column, with a soft bleed)
    const proj = (x, y, z, s = S, ox = cx, oy = cy) => {
      const rx = x - C[0], ry = y - C[1], rz = z - C[2], zc = ry * F[1] + rz * F[2];
      return [ox + (rx * D / zc) * s, oy - ((ry * U[1] + rz * U[2]) * D / zc) * s];
    };
    // a still life in two ranks: the heavier four behind, the three lighter ones (both flagged weights among them) in front
    const BACK = [0, 3, 1, 6], FRONT = [2, 4, 5];
    const place = () => {
      const g = mob ? 0.4 : 0.58; let x = 0;
      BACK.forEach((k, n) => { const o = WT[k]; if (n) x += g; x += o.r; o.x = x; o.z = -0.9; x += o.r; });
      BACK.forEach((k) => (WT[k].x -= x / 2));
      FRONT.forEach((k, n) => { WT[k].x = (WT[BACK[n]].x + WT[BACK[n + 1]].x) / 2; WT[k].z = 0.72; });
      zF = 0.72 + 0.75 + 0.3;
      // engravings on the back rank sit in the part of the face the front rank leaves clear
      WT.forEach((o) => {
        o.ex = o.x; if (o.z >= 0) return;
        let l = o.x - o.r, r = o.x + o.r;
        FRONT.forEach((k) => { const f = WT[k]; if (f.x < o.x) l = Math.max(l, f.x + f.r + 0.06); else r = Math.min(r, f.x - f.r - 0.06); });
        const hw = 0.4 * o.r; o.ex = Math.min(Math.max(o.x, l + hw), r - hw);
      });
    };

    // ---------- WebGL ----------
    let gl = null, ctx2 = null; const UL = {};
    try { gl = cv.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: "high-performance" }); } catch (e) { gl = null; }
    const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const FS = `precision highp float;
uniform vec2 uRes;uniform float uDpr;uniform vec3 uC;uniform vec3 uF;uniform vec3 uU;uniform float uD;uniform vec2 uCen;uniform float uS;
uniform vec4 uW[7];uniform vec4 uM[7];uniform float uZF;uniform float uLx;uniform float uAmb;uniform float uSY;uniform vec2 uWin;
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float sdW(vec3 p,vec4 w){
  vec3 q=p-vec3(w.x,w.w,w.y);float r=w.z,h=2.05*r,rr=length(q.xz),e=.06*r;
  vec2 d=vec2(rr-r+e,abs(q.y-h*.5)-h*.5+e);
  float b=min(max(d.x,d.y),0.)+length(max(d,0.))-e;
  b=max(b,-(length(vec2(rr-r,q.y-h*.86))-.028*r));
  b=max(b,-(length(vec2(rr-r,q.y-h*.1))-.02*r));
  vec2 dn=vec2(rr-.2*r,abs(q.y-(h+.12*r))-.16*r);
  float n=min(max(dn.x,dn.y),0.)+length(max(dn,0.));
  vec3 kq=vec3(q.x,q.y-h-.5*r,q.z);float k=(length(kq*vec3(1.,1.18,1.))-.28*r)/1.18;
  return smin(b,smin(n,k,.05*r),.05*r);
}
vec3 nrm(vec3 p,vec4 w){float e=.004*w.z;vec2 k=vec2(1.,-1.);
  return normalize(k.xyy*sdW(p+k.xyy*e,w)+k.yyx*sdW(p+k.yyx*e,w)+k.yxy*sdW(p+k.yxy*e,w)+k.xxx*sdW(p+k.xxx*e,w));}
float env(vec3 d){
  float az=atan(d.x,d.z),el=d.y,k=.07+.1*smoothstep(-.2,.6,el);
  k+=2.9*exp(-pow((az-(-1.05+uLx))/.34,2.))*smoothstep(-.35,.1,el)*smoothstep(.95,.5,el);
  k+=1.25*exp(-pow((az-2.45)/.16,2.))*smoothstep(-.25,.25,el);
  k+=.7*exp(-pow((az+2.55)/.16,2.))*smoothstep(-.25,.25,el);
  k+=.55*exp(-pow((az-.85)/.5,2.))*smoothstep(-.1,.5,el);
  k+=.95*smoothstep(.5,.95,el);
  k+=.05*smoothstep(0.,-.6,el);
  return k;
}
bool box(vec3 ro,vec3 iv,vec4 w,out float tn,out float tf){
  vec3 lo=vec3(w.x-w.z,w.w,w.y-w.z),hi=vec3(w.x+w.z,w.w+2.86*w.z,w.y+w.z);
  vec3 a=(lo-ro)*iv,b=(hi-ro)*iv,mn=min(a,b),mx=max(a,b);
  tn=max(max(mn.x,mn.y),mn.z);tf=min(min(mx.x,mx.y),mx.z);
  return tf>max(tn,0.);
}
vec3 metal(vec3 p,vec3 n,vec3 rd,vec4 w,vec4 m,float lite){
  vec3 q=p-vec3(w.x,w.w,w.y);float r=w.z,h=2.05*r;
  vec3 rf=reflect(rd,n);float cs=clamp(dot(-rd,n),0.,1.);
  vec3 F0=vec3(1.,.77,.4);vec3 Fr=F0+(1.-F0)*pow(1.-cs,5.);
  float E=env(rf);
  vec3 L=normalize(vec3(-.55+uLx*.45,.95,.6));float dif=max(dot(n,L),0.);
  vec3 col=Fr*E+F0*(.05+.08*dif);
  float side=step(.93*r,length(q.xz));
  float band=m.x*side*smoothstep(.012*r,0.,abs(q.y-h*.62)-h*.07);
  vec3 en=vec3(.93,.5,.13)*(.18+.85*dif)+vec3(1.,.55,.16)*.22*uAmb+vec3(1.)*E*.16*(.06+pow(1.-cs,4.));
  col=mix(col,en,band);
  if(lite<.5){float ao=clamp(sdW(p+n*.1*r,w)/(.1*r),0.,1.);col*=.42+.58*ao;}
  col*=mix(.5,1.,smoothstep(0.,.2*r,p.y));
  return col;
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
  vec2 uv=vec2(px.x-uCen.x,uCen.y-px.y)/uS;
  vec3 rd=normalize(uF*uD+vec3(1.,0.,0.)*uv.x+uU*uv.y),ro=uC,iv=1./rd;
  float best=1e9;vec4 hw=vec4(0.),hm=vec4(0.);
  for(int i=0;i<7;i++){
    vec4 w=uW[i];float tn,tf;
    if(box(ro,iv,w,tn,tf)&&tn<best){
      float t=max(tn,0.);
      for(int s=0;s<56;s++){
        float d=sdW(ro+rd*t,w);
        if(d<.0012*w.z){if(t<best){best=t;hw=w;hm=uM[i];}break;}
        t+=d;if(t>tf)break;
      }
    }
  }
  vec3 c=vec3(0.);float a=0.;
  if(best<1e8){
    vec3 p=ro+rd*best;
    c=metal(p,nrm(p,hw),rd,hw,hm,0.);a=1.;
  }else if(rd.y<0.){
    float t=-ro.y/rd.y;vec3 p=ro+rd*t;
    if(p.z<uZF){
      float pool=exp(-p.x*p.x/10.-(p.z+.1)*(p.z+.1)/7.);
      float sh=1.,glow=0.;
      for(int i=0;i<7;i++){
        vec4 w=uW[i];float r=w.z;vec2 d2=p.xz-vec2(w.x,w.y);
        float lift=clamp(w.w/(1.6*r),0.,1.);
        float dc=max(length(d2)-r,0.);
        sh*=1.-.8*exp(-dc*5./r)*(1.-lift);
        float dsh=length(d2-vec2(.42,-.62)*r);
        sh*=1.-.38*smoothstep(1.55*r,.55*r,dsh)*(1.-lift);
        float rg=uM[i].y;
        if(rg>0.&&rg<1.){glow+=(1.-rg)*exp(-pow((length(d2)-r*(1.+rg*1.6))/(.07*r),2.));}
      }
      vec3 rr=reflect(rd,vec3(0.,1.,0.)),riv=1./rr;vec3 rc=vec3(0.);float rb=1e9;
      for(int i=0;i<7;i++){
        vec4 w=uW[i];float tn,tf;
        if(box(p,riv,w,tn,tf)&&tn<rb){
          float s2=max(tn,0.);
          for(int s=0;s<28;s++){
            float d=sdW(p+rr*s2,w);
            if(d<.004*w.z){if(s2<rb){rb=s2;vec3 h2=p+rr*s2;rc=metal(h2,nrm(h2,w),rr,w,uM[i],1.)*.2*exp(-h2.y*.9/w.z);}break;}
            s2+=d;if(s2>tf)break;
          }
        }
      }
      float lip=smoothstep(.05,0.,uZF-p.z)*.5;
      vec3 warm=vec3(.95,.75,.42);
      c=(warm*(.075*pool+lip*pool*.35)+rc)*sh+vec3(1.,.85,.5)*glow*.5;
      a=clamp((1.-sh)*.9,0.,.9);
    }
  }
  if(a<1.){
    float haze=exp(-pow((px.x-uCen.x)/(uS*4.6),2.))*smoothstep(uSY-uS*5.,uSY-uS*.3,px.y)*smoothstep(uSY+1.,uSY-6.,px.y);
    c+=vec3(.95,.76,.4)*.03*haze*(1.-a);
    float win=smoothstep(uWin.x,uWin.x+uS*2.4,px.x)*smoothstep(uWin.y,uWin.y-uS*2.4,px.x);
    c*=win;a*=win;
  }
  float g=fract(sin(dot(px,vec2(12.9898,78.233)))*43758.5453);
  c+=(g-.5)/255.;
  c=1.-exp(-c*1.35);
  gl_FragColor=vec4(max(c,0.),a);
}`;
    if (gl) {
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      try {
        const prog = gl.createProgram();
        gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
        gl.useProgram(prog);
        const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        ["uRes", "uDpr", "uC", "uF", "uU", "uD", "uCen", "uS", "uW", "uM", "uZF", "uLx", "uAmb", "uSY", "uWin"].forEach((n) => (UL[n] = gl.getUniformLocation(prog, n)));
        gl.clearColor(0, 0, 0, 0); gl.enable(gl.SCISSOR_TEST);
      } catch (e) { gl = null; }
    }
    if (!gl) { ctx2 = cv.getContext("2d"); sec.classList.add("mrr-nogl"); }

    const UW = new Float32Array(28), UM = new Float32Array(28);
    let amb = 0;
    const engAt = () => {
      if (mob) return;
      WT.forEach((o, i) => { const [x, y] = proj(o.ex, o.y + o.h * (o.z < 0 ? 0.62 : 0.31), o.z + o.r); eng[i].style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`; });
    };
    // canvas 2D stand-in when WebGL is unavailable: flat brass silhouettes
    const draw2d = () => {
      const k = cv.width / W; ctx2.setTransform(k, 0, 0, k, 0, 0); ctx2.clearRect(0, 0, W, H);
      WT.slice().sort((a, b) => a.z - b.z).forEach((o) => {
        const [bx, by] = proj(o.x, o.y, o.z + o.r), [, ty] = proj(o.x, o.y + o.h, o.z + o.r), rw = o.r * S, [kx, ky] = proj(o.x, o.y + o.h + 0.5 * o.r, o.z);
        const g = ctx2.createLinearGradient(bx - rw, 0, bx + rw, 0);
        g.addColorStop(0, "#5a4114"); g.addColorStop(0.3, "#f2d78a"); g.addColorStop(0.55, "#b8892a"); g.addColorStop(0.92, "#e9c96e"); g.addColorStop(1, "#6b4d17");
        ctx2.fillStyle = g; ctx2.fillRect(bx - rw, ty, rw * 2, by - ty);
        ctx2.beginPath(); ctx2.arc(kx, ky, 0.34 * o.r * S, 0, TAU); ctx2.fill();
        if (o.flag > 0.5) { ctx2.fillStyle = "#e8962c"; const y0 = by - (by - ty) * 0.675; ctx2.fillRect(bx - rw, y0, rw * 2, (by - ty) * 0.15); }
      });
    };
    const draw = () => {
      engAt();
      if (ctx2) { draw2d(); return; }
      if (!gl) return;
      WT.forEach((o, i) => { UW[i * 4] = o.x; UW[i * 4 + 1] = o.z; UW[i * 4 + 2] = o.r; UW[i * 4 + 3] = o.y; UM[i * 4] = o.flag; UM[i * 4 + 1] = o.ring; });
      // shade only the part of the hero that is on screen
      const r = sec.getBoundingClientRect(), k = cv.width / W;
      const top = Math.max(0, -r.top), bot = Math.min(H, innerHeight - r.top);
      if (bot <= top) return;
      const x0 = Math.max(0, Math.floor(wx0 * k)), x1 = Math.min(cv.width, Math.ceil(wx1 * k));
      gl.scissor(x0, Math.floor((H - bot) * k), x1 - x0, Math.ceil((bot - top) * k) + 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(UL.uRes, cv.width, cv.height); gl.uniform1f(UL.uDpr, k);
      gl.uniform3f(UL.uC, C[0], C[1], C[2]); gl.uniform3f(UL.uF, F[0], F[1], F[2]); gl.uniform3f(UL.uU, U[0], U[1], U[2]);
      gl.uniform1f(UL.uD, D); gl.uniform2f(UL.uCen, cx, cy); gl.uniform1f(UL.uS, S);
      gl.uniform4fv(UL.uW, UW); gl.uniform4fv(UL.uM, UM);
      gl.uniform1f(UL.uZF, zF); gl.uniform1f(UL.uLx, lx); gl.uniform1f(UL.uAmb, amb); gl.uniform1f(UL.uSY, shelfY);
      gl.uniform2f(UL.uWin, wx0, wx1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // ---------- layout: the object column sets the shelf, the shelf sets the weights ----------
    const lines = $$(".mrr-h1 .ln-in", sec);
    const notesOf = notes.map((n) => ({ n, o: WT[+n.dataset.at], p: $("p", n), r: n.dataset.at === "5" }));
    const measure = () => {
      W = sec.clientWidth; H = sec.clientHeight; mob = W < 760;
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      place();
      const sr = sec.getBoundingClientRect(), br = slot.getBoundingClientRect();
      const L = br.left - sr.left, T = br.top - sr.top, SW = br.width, SH = br.height;
      const room = mob ? 132 : 128; // clear air above the weights for the two reason codes
      let xl = 1e9, xr = -1e9, yt = 1e9;
      WT.forEach((o) => {
        xl = Math.min(xl, proj(o.x - o.r, 0, o.z + o.r, 1, 0, 0)[0]); xr = Math.max(xr, proj(o.x + o.r, 0, o.z + o.r, 1, 0, 0)[0]);
        yt = Math.min(yt, proj(o.x, o.top, o.z - o.r * 0.3, 1, 0, 0)[1]);
      });
      const ye = proj(0, 0, zF, 1, 0, 0)[1];
      S = Math.min(SW * (mob ? 0.97 : 0.94) / (xr - xl), Math.max(60, SH - room) / (ye - yt));
      shelfY = T + SH; cy = shelfY - ye * S; cx = L + SW / 2 - ((xl + xr) / 2) * S;
      const bleed = mob ? W : Math.max(40, SW * 0.07);
      wx0 = Math.max(0, L - bleed); wx1 = Math.min(W, L + SW + bleed);
      sec.style.setProperty("--shelf", `${shelfY.toFixed(1)}px`); sec.style.setProperty("--slt", `${T.toFixed(1)}px`);
      sec.style.setProperty("--sl", `${wx0.toFixed(1)}px`); sec.style.setProperty("--sw", `${(wx1 - wx0).toFixed(1)}px`);
      WT.forEach((o, i) => { eng[i].style.fontSize = `${(0.5 * o.r * S).toFixed(1)}px`; });
      // reason codes: a lead line from the knob of each flagged weight up to clear air above the weights under its label.
      // Documents (front left) reads to the right and sits higher; Category (front right) reads to the left, lower.
      const topAt = (a, b) => Math.min(...WT.filter((o) => { const x = cx + o.x * S; return x + o.r * S > a && x - o.r * S < b; }).map((o) => proj(o.x, o.top, o.z)[1]));
      const lo = notesOf.find((q) => q.r), hi = notesOf.find((q) => !q.r);
      [lo, hi].forEach((q) => { q.n.classList.toggle("is-r", q.r); const [ax, ay] = proj(q.o.x, q.o.top + 0.05, q.o.z); q.ax = ax; q.ay = ay; q.w = q.p.offsetWidth; q.h = q.p.offsetHeight; });
      lo.roof = topAt(lo.ax - lo.w, lo.ax) - (mob ? 14 : 20);
      hi.roof = topAt(hi.ax, hi.ax + hi.w) - (mob ? 14 : 20);
      if (hi.ax + hi.w > lo.ax - lo.w) hi.roof = Math.min(hi.roof, lo.roof - lo.h - (mob ? 12 : 16));
      [lo, hi].forEach((q) => {
        q.n.style.transform = `translate3d(${q.ax.toFixed(1)}px,${q.ay.toFixed(1)}px,0)`;
        q.n.style.setProperty("--lead", `${Math.max(26, q.ay - q.roof).toFixed(1)}px`);
      });
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      if (gl) gl.viewport(0, 0, cv.width, cv.height);
      dirty = true;
    };
    measure();
    new ResizeObserver(() => measure()).observe(sec);
    document.fonts?.ready.then(measure);

    const tick = () => {
      if (Math.abs(lxT - lx) > 0.001) { lx += (lxT - lx) * 0.06; dirty = true; }
      if (dirty) { dirty = false; draw(); }
    };
    let running = false;
    const run = (v) => { if (v === running) return; running = v; v ? gsap.ticker.add(tick) : gsap.ticker.remove(tick); sec.classList.toggle("mrr-paused", !v); if (v) dirty = true; };
    let introDone = reduce;
    if (fine) sec.addEventListener("pointermove", (e) => { if (introDone) lxT = (e.clientX / W - 0.5) * 1.3; }, { passive: true });
    if (TF.lenis) TF.lenis.on("scroll", () => { if (running) dirty = true; });

    const leads = notes.map((n) => $(".mrr-lead", n)), labels = notes.map((n) => $("p", n));
    if (reduce) {
      FLAGGED.forEach((k) => (WT[k].flag = 1)); amb = 1; lx = lxT = 0;
      watch(sec, run);
      return;
    }

    // ---------- the intro: the name rises, the weights fall one by one, the reasons are tagged ----------
    const fades = [crumb, $(".mrr-lead-in", sec), $(".mrr-ctas", sec), live, $(".mrr-ex", sec)];
    gsap.set(lines, { yPercent: 112 });
    gsap.set(fades, { opacity: 0, y: 16 });
    gsap.set(shelf, { scaleX: 0 });
    gsap.set(leads, { scaleY: 0 }); gsap.set(labels, { opacity: 0, y: 10 }); gsap.set(eng, { opacity: 0 });
    const lift = () => shelfY / S + 4;
    WT.forEach((o) => (o.y = lift()));
    scEl.textContent = "0";
    const dip = [stage, shelf];
    const thud = (o) => gsap.fromTo(dip, { y: 1.5 + 3.5 * o.r }, { y: 0, duration: 0.55, ease: "elastic.out(1, 0.32)", overwrite: "auto" });
    const tl = gsap.timeline({ paused: true, onUpdate: () => (dirty = true), onComplete: () => { introDone = true; } });
    tl.to(lines, { yPercent: 0, duration: 1.3, stagger: 0.1, ease: "expo.out" }, 0)
      .to(shelf, { scaleX: 1, duration: 1.3, ease: "expo.inOut" }, 0.05)
      .to(fades, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08, ease: "expo.out" }, 0.9);
    let end = 0;
    BACK.concat(FRONT).forEach((k, n) => {
      const o = WT[k], at = 0.5 + n * 0.19, fall = 0.6, hop = o.r * 0.06;
      tl.fromTo(o, { y: lift }, { y: 0, duration: fall, ease: "power2.in", immediateRender: false }, at)
        .to(o, { y: hop, duration: 0.1, ease: "power2.out" }, at + fall)
        .to(o, { y: 0, duration: 0.1, ease: "power2.in" }, at + fall + 0.1)
        .fromTo(o, { ring: 0.001 }, { ring: 1, duration: 0.9, ease: "power2.out", immediateRender: false }, at + fall)
        .call(thud, [o], at + fall);
      end = Math.max(end, at + fall + 0.2);
    });
    const num = { v: 0 };
    tl.to(FLAGGED.map((k) => WT[k]), { flag: 1, duration: 0.5, stagger: 0.25, ease: "power2.out" }, end + 0.1)
      .to({ v: 0 }, { v: 1, duration: 0.6, onUpdate() { amb = this.targets()[0].v; } }, end + 0.1)
      .to(eng, { opacity: 1, duration: 0.9, stagger: 0.05, ease: "power1.out" }, end - 0.1)
      .to(leads, { scaleY: 1, duration: 0.8, stagger: 0.25, ease: "expo.out" }, end + 0.25)
      .to(labels, { opacity: 1, y: 0, duration: 0.8, stagger: 0.25, ease: "expo.out" }, end + 0.55)
      .to(num, { v: 35, duration: 1.2, ease: "power2.out", onUpdate: () => { scEl.textContent = Math.round(num.v); } }, end + 0.2)
      .fromTo({ v: -1.3 }, { v: -1.3 }, { v: 0, duration: 2.6, ease: "power2.inOut", onUpdate() { lx = lxT = this.targets()[0].v; } }, end - 0.4);
    TF.ready.then(() => tl.play());
    watch(sec, run);
  }

  /* =================================================================
     THE CASE · a story told in pictures
     ================================================================= */
  function caseStory() {
    const sec = $(".mrr-case"); if (!sec) return;
    watch(sec, (v) => sec.classList.toggle("mrr-on", v));

    // 1 · the score rides a 0–100 ruler; the ticks it has passed turn gold
    const sc = $(".mrr-sc", sec), ride = $(".mrr-sc-ride", sec), mv = $(".mrr-sc-mv", sec), mvIn = $(".mrr-sc-mv > i", sec), sv = $("[data-mrr-sv]", sec);
    let lastN = -1;
    const setScore = (p) => {
      const f = (p * 35) / 100;
      ride.style.transform = `translate3d(${(f * 100).toFixed(3)}%,0,0)`;
      mv.style.transform = `translate3d(${((f - 1) * 100).toFixed(3)}%,0,0)`;
      mvIn.style.transform = `translate3d(${((1 - f) * 100).toFixed(3)}%,0,0)`;
      const n = Math.round(p * 35); if (n !== lastN) { lastN = n; sv.textContent = n; }
    };

    // 2 · thirty-three capsules: 31 fill (one of them amber, flagged), two stay open
    const row = $(".mrr-ck-row", sec), ckN = $("[data-mrr-ck]", sec);
    const MISS = [19, 29], FLAG = 7, STEP = 0.07, caps = [];
    for (let i = 0; i < 33; i++) {
      const k = MISS.includes(i) ? "miss" : i === FLAG ? "flag" : "pass", c = document.createElement("i");
      c.className = `mrr-cap ${k}`;
      c.innerHTML = k === "miss" ? "<em>?</em>" : k === "flag" ? "<b></b><em>!</em>" : "<b></b>";
      row.appendChild(c); caps.push({ c, k, b: $("b", c), at: i * STEP });
    }

    // 3 · the reasons draw themselves, then the verdict is sealed with a ring
    const why = $(".mrr-why", sec), pains = $(".mrr-pains", sec), kpis = $(".mrr-ck-kpis", sec);
    const final = () => {
      setScore(1); ckN.textContent = "31";
      caps.forEach((o) => { if (o.b) o.b.style.transform = "none"; o.c.classList.add("is-on"); });
      [why, pains, kpis].forEach((el) => el.classList.add("is-in"));
    };
    if (reduce) { final(); return; }

    setScore(0);
    const sp = { p: 0 };
    gsap.to(sp, { p: 1, ease: "none", onUpdate: () => setScore(sp.p), scrollTrigger: { trigger: sc, start: "top 94%", end: "top 52%", scrub: 1 } });

    gsap.set(caps.filter((o) => o.b).map((o) => o.b), { yPercent: 101 });
    const tl = gsap.timeline({ paused: true });
    caps.forEach((o) => {
      if (o.b) tl.fromTo(o.b, { yPercent: 101 }, { yPercent: 0, duration: 0.42, ease: "power2.out" }, o.at);
    });
    tl.to({}, { duration: 0.2 });
    let lastC = -1;
    const sync = () => {
      const t = tl.time(); let n = 0;
      for (const o of caps) { const on = t >= o.at + 0.3; if (on !== o.on) { o.on = on; o.c.classList.toggle("is-on", on); } if (on && o.b) n++; }
      if (n !== lastC) { lastC = n; ckN.textContent = n; }
    };
    tl.eventCallback("onUpdate", sync); sync();
    ST.create({ trigger: row, start: "top 94%", end: "top 56%", scrub: 1, animation: tl });

    ST.create({ trigger: kpis, start: "top 85%", once: true, onEnter: () => kpis.classList.add("is-in") });
    // the verdict is sealed by CSS: the ring closes, the review mark resolves, the word settles, a hairline sweeps
    ST.create({ trigger: why, start: "top 70%", once: true, onEnter: () => why.classList.add("is-in") });
    ST.create({ trigger: pains, start: "top 80%", once: true, onEnter: () => pains.classList.add("is-in") });
  }

  /* =================================================================
     SCORE · seven-area instrument
     ================================================================= */
  function score() {
    const sec = $(".mrr-score"); if (!sec) return;
    const hept = $(".mrr-hept", sec), svg = $("svg", hept);
    const wring = $(".mrr-wring", svg), grid = $(".mrr-sgrid", svg), poly = $(".mrr-spoly", svg), wedge = $(".mrr-swedge", svg), dg = $(".mrr-sdots", svg);
    const btns = $$(".mrr-areas button", hept);
    const rK = $("[data-mrr-k]", hept), rV = $("[data-mrr-v]", hept), rS = $("[data-mrr-s]", hept);
    const SH = ["#c19325", "#d7b357", "#e7cd85", "#c99c33", "#e2c069", "#b8892a", "#d0a84b"];
    const segs = AREAS.map(([, w], i) => {
      const g = mk("g", {}, wring), a0 = axis(i) - Math.PI / 7 + 0.05, a1 = axis(i) + Math.PI / 7 - 0.05, r0 = 100, r1 = 100 + w * 0.5;
      const P = (r, a) => `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
      mk("path", { d: `M${P(r0, a0)} A${r0} ${r0} 0 0 1 ${P(r0, a1)} L${P(r1, a1)} A${r1} ${r1} 0 0 0 ${P(r1, a0)}Z`, fill: SH[i] }, g);
      return g;
    });
    [90, 60, 30].forEach((r) => mk("polygon", { points: pts(Array(7).fill(r)) }, grid));
    for (let i = 0; i < 7; i++) mk("line", { x1: 0, y1: 0, x2: (Math.cos(axis(i)) * 96).toFixed(2), y2: (Math.sin(axis(i)) * 96).toFixed(2) }, grid);
    const BASE = shape(90), cur = BASE.map(() => 0), dots = AREAS.map(() => mk("circle", { r: 2.2 }, dg));
    let sel = -1, mt = null;
    const morph = (to, dur, delay) => {
      mt?.kill();
      const from = cur.slice(), o = { t: 0 };
      mt = gsap.to(o, { t: 1, duration: dur, delay, ease: "expo.out", onUpdate: () => { for (let k = 0; k < 7; k++) cur[k] = from[k] + (to[k] - from[k]) * o.t; draw(); } });
    };
    const draw = () => {
      poly.setAttribute("points", pts(cur));
      dots.forEach((d, i) => { d.setAttribute("cx", (Math.cos(axis(i)) * cur[i]).toFixed(2)); d.setAttribute("cy", (Math.sin(axis(i)) * cur[i]).toFixed(2)); });
      if (sel >= 0) {
        const a = (sel + 6) % 7, b = (sel + 1) % 7, P = (i, f = 1) => `${(Math.cos(axis(i)) * cur[i] * f).toFixed(2)},${(Math.sin(axis(i)) * cur[i] * f).toFixed(2)}`;
        wedge.setAttribute("points", `0,0 ${P(a, 0.5)} ${P(sel)} ${P(b, 0.5)}`);
      }
    };
    // place the area buttons around the instrument
    btns.forEach((b, i) => { b.style.left = `${50 + 54 * Math.cos(axis(i))}%`; b.style.top = `${50 + 54 * Math.sin(axis(i))}%`; b.setAttribute("aria-pressed", "false"); });
    const target = (i) => (i < 0 ? BASE.slice() : BASE.map((r, k) => (k === i ? 98 : r * 0.62)));
    const select = (i) => {
      if (i === sel) return;
      sel = i;
      hept.classList.toggle("is-sel", i >= 0);
      btns.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      segs.forEach((g, k) => {
        g.classList.toggle("on", k === i);
        const m = k === i ? 6 : 0;
        g.style.transform = `translate(${(Math.cos(axis(k)) * m).toFixed(2)}px, ${(Math.sin(axis(k)) * m).toFixed(2)}px)`;
      });
      if (i < 0) { rK.textContent = "Risk score"; rV.textContent = "35"; rS.textContent = "Grade B · medium"; }
      else { rK.textContent = "Weight"; rV.textContent = AREAS[i][1]; rS.textContent = AREAS[i][0]; }
      const t = target(i);
      if (reduce) { t.forEach((v, k) => (cur[k] = v)); draw(); return; }
      morph(t, 0.9, 0);
    };
    let user = false, auto = null, ai = 0;
    const stopAuto = () => { user = true; auto?.kill(); auto = null; };
    btns.forEach((b, i) => {
      b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { stopAuto(); select(i); } });
      b.addEventListener("focus", () => { stopAuto(); select(i); });
      b.addEventListener("click", () => { stopAuto(); select(sel === i ? -1 : i); });
    });
    hept.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && user) select(-1); });
    const cycle = () => { if (user) return; ai = (ai + 1) % 8; select(ai === 7 ? -1 : ai); auto = gsap.delayedCall(ai === 7 ? 2.6 : 2.1, cycle); };

    if (reduce) { BASE.forEach((v, k) => (cur[k] = v)); draw(); return; }
    draw();
    gsap.set(grid, { opacity: 0, scale: 0.6, svgOrigin: "0 0" });
    gsap.set(segs, { opacity: 0 });
    ST.create({ trigger: hept, start: "top 72%", once: true, onEnter: () => {
      gsap.to(grid, { opacity: 1, scale: 1, duration: 1.6, ease: "expo.out" });
      gsap.to(segs, { opacity: 1, duration: 0.6, stagger: 0.08, ease: "power1.out", delay: 0.2 });
      morph(BASE, 1.4, 0.3);
      gsap.fromTo(btns, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.7, stagger: 0.06, ease: "back.out(2)", delay: 0.4, clearProps: "opacity,scale,transform" });
      ai = -1; auto = gsap.delayedCall(2.4, cycle);
    } });
    // pause the auto-cycle off screen
    watch(sec, (v) => { if (!auto) return; v ? auto.resume() : auto.pause(); });
  }

  /* =================================================================
     DECIDE · 33 tiles, then three lanes
     ================================================================= */
  function decide() {
    const sec = $(".mrr-decide"); if (!sec) return;
    const box = $(".mrr-tiles", sec), pin = $(".mrr-dec-pin", sec), vis = $(".mrr-dec-vis", sec);
    const CHK = '<svg viewBox="0 0 16 16"><path d="M3.5 8.4 6.5 11.2 12.5 5"/></svg>';
    const kind = (i) => (i === 7 ? "flag" : i === 21 || i === 28 ? "miss" : "pass");
    const tiles = [];
    for (let i = 0; i < 33; i++) {
      const k = kind(i), t = document.createElement("div");
      t.className = `mrr-tile ${k}`;
      t.innerHTML = `<div class="mrr-tile-in"><span class="mrr-tf">${String(i + 1).padStart(2, "0")}</span><span class="mrr-tb">${k === "pass" ? CHK : k === "flag" ? "!" : "?"}</span></div>`;
      box.appendChild(t); tiles.push({ f: $(".mrr-tf", t), b: $(".mrr-tb", t), k, col: i % 11, row: Math.floor(i / 11) });
    }
    const cnt = { pass: $('[data-mrr-c="pass"]', sec), flag: $('[data-mrr-c="flag"]', sec), miss: $('[data-mrr-c="miss"]', sec) };
    const lanes = $$(".mrr-lane", sec), review = lanes[1], token = $(".mrr-token", sec), arm = $(".mrr-arm", sec), tag = $(".mrr-this", sec);
    const dA = $(".mrr-dt.a", sec), dB = $(".mrr-dt.b", sec), lanesBox = $(".mrr-lanes", sec);
    const laneY = (l) => l.offsetTop + l.offsetHeight / 2;
    const placeArm = () => { arm.style.top = `${laneY(review)}px`; };
    placeArm();
    const final = () => {
      tiles.forEach((t) => { gsap.set(t.f, { opacity: 0, scale: 0.6 }); gsap.set(t.b, { opacity: 1, scale: 1 }); });
      box.classList.add("is-open"); review.classList.add("is-on"); dA.classList.add("is-on"); dB.classList.add("is-on");
      gsap.set(token, { y: laneY(review) - 14, x: isMob() ? review.offsetLeft - 14 - 5 : review.offsetLeft + review.offsetWidth * 0.5 - 14 - 14 });
    };
    if (reduce) { final(); return; }

    const order = tiles.map((t, i) => [i, t.col + t.row * 1.6]).sort((a, b) => a[1] - b[1]).map((a) => a[0]);
    const flipAt = new Array(33);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
    // each check resolves in place: the numbered outline shrinks away and the result pops up straight
    tiles.forEach((t) => gsap.set(t.b, { opacity: 0, scale: 0.35 }));
    order.forEach((idx, n) => {
      const at = n * 0.16, t = tiles[idx]; flipAt[idx] = at + 0.5;
      tl.fromTo(t.f, { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.6, duration: 0.5, ease: "power2.in" }, at)
        .fromTo(t.b, { opacity: 0, scale: 0.35 }, { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(2.2)" }, at + 0.3);
    });
    const FLIP_END = order.length * 0.16 + 0.9;
    gsap.set(token, { opacity: 0, y: -40, x: 0 });
    gsap.set(arm, { scaleX: 0 });
    gsap.set(tag, { opacity: 0, x: 10 });
    tl.to(box, { opacity: 0.45, duration: 0.5 }, FLIP_END + 0.2)
      .to(token, { opacity: 1, y: -10, duration: 0.4 }, FLIP_END + 0.3)
      .to(token, { y: () => laneY(review) - 14, duration: 1.2, ease: "power2.inOut" }, FLIP_END + 0.7)
      .to(arm, { scaleX: 1, duration: 0.4, ease: "power2.out" }, FLIP_END + 1.8)
      .to(token, { x: () => (isMob() ? review.offsetLeft - 14 - 5 : review.offsetLeft + review.offsetWidth * 0.5 - 28), duration: 1.1, ease: "power2.inOut" }, FLIP_END + 2.0)
      .to(tag, { opacity: 1, x: 0, duration: 0.4 }, FLIP_END + 2.9)
      .to({}, { duration: 0.6 });
    const TOTAL = tl.duration(), LANE_ON = (FLIP_END + 2.9) / TOTAL;
    let last = "";
    const sync = () => {
      const t = tl.time();
      let p = 0, f = 0, m = 0;
      for (let i = 0; i < 33; i++) if (t >= flipAt[i]) { const k = tiles[i].k; k === "pass" ? p++ : k === "flag" ? f++ : m++; }
      const key = `${p}|${f}|${m}`;
      if (key !== last) { last = key; cnt.pass.textContent = Math.round((p / 30) * 31); cnt.flag.textContent = f; cnt.miss.textContent = m; }
      box.classList.toggle("is-open", m > 0);
      dA.classList.toggle("is-on", t > 0.05 && t < FLIP_END + 0.4);
      dB.classList.toggle("is-on", t >= FLIP_END + 0.4);
      review.classList.toggle("is-on", tl.progress() >= LANE_ON);
    };
    tl.eventCallback("onUpdate", sync);
    sync();
    const pinIt = !isMob() && innerHeight >= 620;
    ST.create(pinIt
      ? { trigger: sec, start: "top top", end: "+=210%", pin: pin, anticipatePin: 1, scrub: 1, animation: tl, invalidateOnRefresh: true, onRefresh: placeArm }
      : { trigger: vis, start: "top 78%", end: "bottom 30%", scrub: 1, animation: tl, invalidateOnRefresh: true, onRefresh: placeArm });
    watch(sec, (v) => box.classList.toggle("mrr-paused", !v));
  }

  /* =================================================================
     MONITOR · live payment trace
     ================================================================= */
  function monitor() {
    const sec = $(".mrr-mon"); if (!sec) return;
    const cv = $(".mrr-tcv", sec), trace = $(".mrr-trace", sec), headEl = $(".mrr-head", sec);
    const flags = $$(".mrr-flag", sec), rules = $$(".mrr-rules li", sec);
    const act = { link: $('[data-act="link"]', sec), susp: $('[data-act="susp"]', sec), str: $('[data-act="str"]', sec) };
    const ctx = cv.getContext("2d");
    const P = 124, EVS = [16, 56, 94], EVT = [0, 1, 1], LEN = [3, 12];
    const USUAL = 0.24, SPIKE = [4.1, 6, 3.4];
    const fw = [180, 220];
    let w = 1, h = 1, dpr = 1, headX = 1, base = 1, ys = 1, bw = 7, s = 0, k1Last = 0, evIdx = 0, evStart = 0;
    const hash = (k) => { const x = Math.sin(k * 12.9898) * 43758.5453; return x - Math.floor(x); };
    const evType = (k) => {
      const ph = ((k % P) + P) % P;
      for (let j = 0; j < 3; j++) { const t = EVT[j]; if (ph >= EVS[j] && ph < EVS[j] + LEN[t]) { evIdx = ph - EVS[j]; evStart = k - evIdx; return t; } }
      return -1;
    };
    const val = (k) => { const t = evType(k); if (t === 0) return USUAL * SPIKE[evIdx]; if (t === 1) return 0.07 + 0.03 * hash(k); return 0.15 + 0.18 * hash(k); };
    const measure = () => {
      w = trace.clientWidth; h = trace.clientHeight; dpr = Math.min(devicePixelRatio || 1, isMob() ? 1.5 : 1.75);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      fw[0] = flags[0].offsetWidth; fw[1] = flags[1].offsetWidth;
      headX = Math.round(w * 0.82); base = h - 40; ys = (h * 0.6) / (USUAL * 6); bw = isMob() ? 6 : 7;
    };
    measure();
    // fired alerts: one live flag per rule, attached to the event that fired it
    const FL = [{ k: 0, pop: 0, on: false }, { k: 0, pop: 0, on: false }];
    const fired = new Set();
    const hot = (i, red) => { const r = rules[i]; r.classList.add("is-hot"); if (red) r.classList.add("red"); if (!reduce) gsap.delayedCall(2.8, () => r.classList.remove("is-hot", "red")); };
    const light = (a, dur) => { a.classList.add("is-on"); if (dur && !reduce) gsap.delayedCall(dur, () => a.classList.remove("is-on")); };
    const fire = (k, t) => {
      const j = EVS.indexOf((((k % P) + P) % P));
      fired.add(k);
      const f = FL[t]; f.k = k; f.on = true;
      if (reduce) f.pop = 1; else gsap.fromTo(f, { pop: 0 }, { pop: 1, duration: 0.6, ease: "back.out(2.2)", overwrite: true });
      hot(t, t === 1); light(act.link, 2.4);
      if (j === 0) { act.susp.classList.remove("is-on"); act.str.classList.remove("is-on"); }
      if (j === 2) { light(act.susp); if (reduce) light(act.str); else gsap.delayedCall(0.7, () => light(act.str)); }
    };
    let scanT = 0, scanI = 2;
    const step = (d) => {
      s += d * (isMob() ? 52 : 64);
      const k1 = Math.floor((s + headX) / bw);
      for (let k = k1Last + 1; k <= k1; k++) { const t = evType(k); if (t >= 0 && evIdx === 0) fire(k, t); }
      k1Last = k1;
      scanT += d;
      if (scanT > 0.55) { scanT = 0; rules[scanI].classList.remove("is-scan"); scanI = scanI >= 7 ? 2 : scanI + 1; rules[scanI].classList.add("is-scan"); }
    };
    const render = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const k0 = Math.floor(s / bw) - 1, k1 = Math.floor((s + headX) / bw);
      // bars, batched by colour
      for (let pass = 0; pass < 3; pass++) {
        ctx.fillStyle = pass === 0 ? "rgba(213,179,84,.42)" : pass === 1 ? "#eaa33c" : "#e2654d";
        for (let k = k0; k <= k1; k++) {
          const t = evType(k);
          if ((pass === 0 && t !== -1) || (pass === 1 && t !== 0) || (pass === 2 && t !== 1)) continue;
          const x = k * bw - s; if (x > headX) continue;
          const g = Math.min(1, (headX - x) / 16), v = val(k) * ys * g;
          ctx.fillRect(x, base - v, bw - 2, v);
        }
      }
      // smoothed volume line
      ctx.beginPath();
      for (let k = k0; k <= k1; k++) {
        const x = k * bw - s + bw / 2; if (x > headX) break;
        const v = ((val(k - 1) + val(k) * 2 + val(k + 1)) / 4) * ys;
        k === k0 ? ctx.moveTo(x, base - v - 6) : ctx.lineTo(x, base - v - 6);
      }
      ctx.strokeStyle = "rgba(244,224,122,.85)"; ctx.lineWidth = 1.4; ctx.stroke();
      // baseline
      ctx.fillStyle = "rgba(255,255,255,.14)"; ctx.fillRect(0, base, w, 1);
      // brackets linking each fired alert to its payments
      for (let t = 0; t < 2; t++) {
        const f = FL[t]; if (!f.on) continue;
        const x0 = f.k * bw - s, x1 = x0 + LEN[t] * bw - 2; if (x1 < 0) continue;
        ctx.fillStyle = t ? "#e2654d" : "#eaa33c";
        ctx.globalAlpha = f.pop > 1 ? 1 : Math.max(0, f.pop);
        ctx.fillRect(x0, base + 10, x1 - x0, 1.5); ctx.fillRect(x0, base + 5, 1.5, 6.5); ctx.fillRect(x1 - 1.5, base + 5, 1.5, 6.5);
        ctx.globalAlpha = 1;
      }
      // the live point at the head
      const vh = val(k1) * ys;
      ctx.fillStyle = "#f4e07a"; ctx.beginPath(); ctx.arc(headX, base - vh - 6, 3, 0, TAU); ctx.fill();
      // flags follow their events
      for (let t = 0; t < 2; t++) {
        const f = FL[t], el = flags[t];
        if (!f.on) { el.style.opacity = "0"; continue; }
        const x = Math.min(f.k * bw - s - 10, w - fw[t] - 10);
        if (x < -320) { f.on = false; el.style.opacity = "0"; continue; }
        const top = t === 0 ? base - USUAL * 6 * ys : base - 0.1 * ys;
        // phones: the trace is short, so keep the flag below the "Live payments" / "Now" labels (it still clears the spike)
        const y = isMob() ? Math.max(38, top - 80) : top - 34 - 46;
        el.style.opacity = Math.min(1, f.pop).toFixed(3);
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(0.6 + 0.4 * f.pop).toFixed(3)})`;
      }
    };
    const start = () => { s = (EVS[0] * bw) - headX - 36; k1Last = Math.floor((s + headX) / bw); };
    start();
    new ResizeObserver(() => { const k = Math.floor((s + headX) / bw); measure(); s = k * bw - headX; k1Last = Math.floor((s + headX) / bw); render(); }).observe(trace);
    flags.forEach((f) => (f.style.transformOrigin = "16px 100%"));
    if (reduce) { for (let i = 0; i < 60 * 17; i++) step(1 / 60); render(); return; }
    const tick = (t, dtMs) => { step(Math.min(dtMs, 50) / 1000); render(); };
    let on = false;
    watch(sec, (v) => { if (v === on) return; on = v; v ? gsap.ticker.add(tick) : gsap.ticker.remove(tick); sec.classList.toggle("mrr-paused", !v); }, "80px");
    render();
  }

  /* =================================================================
     KEEP IT CURRENT · countdown rings, grade tracks, channels
     ================================================================= */
  function kyc() {
    const sec = $(".mrr-kyc"); if (!sec) return;
    const pin = $(".mrr-kyc-pin", sec), box = $(".mrr-rings-box", sec);
    const rings = [$(".r0", sec), $(".r1", sec), $(".r2", sec)], steps = $$(".mrr-steps li", sec);
    const dayEl = $("[data-mrr-days]", sec), dayL = $("[data-mrr-dl]", sec), due = $(".mrr-due", sec), count = $(".mrr-count", sec);
    let lastD = -1;
    const render = (d) => {
      const di = Math.ceil(d);
      rings[0].style.strokeDashoffset = (100 * (1 - d / 60)).toFixed(2);
      rings[1].style.strokeDashoffset = (100 * (1 - Math.min(d, 30) / 30)).toFixed(2);
      rings[2].style.strokeDashoffset = (100 * (1 - Math.min(d, 7) / 7)).toFixed(2);
      // a zero-length dash with a round cap still paints a dot: hide empty rings
      rings[0].style.opacity = d > 0.05 ? 1 : 0; rings[1].style.opacity = d > 0.05 ? 1 : 0; rings[2].style.opacity = d > 0.05 ? 1 : 0;
      if (di !== lastD) {
        lastD = di;
        dayEl.textContent = di;
        dayL.textContent = di === 1 ? "day to re-KYC" : "days to re-KYC";
        steps[0].classList.toggle("is-on", di <= 60);
        steps[1].classList.toggle("is-on", di <= 30);
        steps[2].classList.toggle("is-on", di <= 7);
        steps[3].classList.toggle("is-on", di <= 0);
      }
      const z = d <= 0.5 ? 1 : 0;
      if (z !== render.z) { render.z = z; due.classList.toggle("is-on", !!z); gsap.to(count, { opacity: z ? 0 : 1, duration: 0.4, overwrite: true }); }
    };
    const proxy = { d: 60 };

    // grade tracks: re-KYC every 10 / 8 / 2 years across a 20-year span
    const trks = $$(".mrr-trk", sec), playI = $(".mrr-play i", sec), tracks = $(".mrr-tracks", sec), marks = [];
    trks.forEach((t) => {
      const every = +t.dataset.every, rail = $(".mrr-rail", t);
      for (let y = every; y <= 20; y += every) { const sm = document.createElement("s"); sm.style.left = `${(y / 20) * 100}%`; rail.appendChild(sm); marks.push([sm, y]); }
    });
    const cells = $(".mrr-cells", sec);
    const cellEls = [];
    for (let i = 0; i < 20; i++) { const c = document.createElement("i"); cells.appendChild(c); cellEls.push(c); }
    const runIdx = [0, 3, 7, 12, 16];
    const paths = $$(".mrr-fork-svg path", sec);

    if (reduce) {
      render(0);
      marks.forEach(([m]) => m.classList.add("is-on"));
      gsap.set(playI, { x: () => $(".mrr-play", sec).offsetWidth });
      runIdx.forEach((i) => cellEls[i].classList.add("is-on"));
      return;
    }
    render(60);
    const pinIt = !isMob() && innerHeight >= 620;
    gsap.to(proxy, { d: 0, ease: "none", onUpdate: () => render(proxy.d), scrollTrigger: pinIt
      ? { trigger: sec, start: "top top", end: "+=160%", pin: pin, anticipatePin: 1, scrub: 1 }
      : { trigger: box, start: "top 80%", end: "bottom 30%", scrub: 1 } });

    const play = $(".mrr-play", sec);
    const tp = { p: 0 };
    gsap.to(tp, { p: 1, ease: "none", scrollTrigger: { trigger: tracks, start: "top 82%", end: "bottom 40%", scrub: 1 }, onUpdate: () => {
      playI.style.transform = `translate3d(${(tp.p * play.offsetWidth).toFixed(1)}px,0,0)`;
      const yr = tp.p * 20 + 0.05;
      for (let i = 0; i < marks.length; i++) { const on = yr >= marks[i][1]; if (on !== marks[i][0]._on) { marks[i][0]._on = on; marks[i][0].classList.toggle("is-on", on); } }
    } });

    paths.forEach((p) => { const L = Math.ceil(p.getTotalLength()) + 2; p.style.strokeDasharray = `${L}`; p.style.strokeDashoffset = `${L}`; });
    ST.create({ trigger: $(".mrr-chans", sec), start: "top 75%", once: true, onEnter: () => {
      gsap.to(paths, { strokeDashoffset: 0, duration: 1.2, stagger: 0.15, ease: "power2.inOut" });
      runIdx.forEach((i, n) => gsap.delayedCall(0.9 + n * 0.18, () => cellEls[i].classList.add("is-on")));
    } });
  }

  hero();
  caseStory();
  score();
  decide();
  monitor();
  kyc();
})();
