// La portada: cuadro(t, c, dt) pinta (c = 0 en reposo, 1 al entrar en la página siguiente)
(() => {
const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mezcla = (a, b, t) => a + (b - a) * t, suave = t => t * t * (3 - 2 * t), tramo = (t, a, b) => limita((t - a) / (b - a)), salida = t => t >= 1 ? 1 : 1 - 2 ** (-10 * t);
const azar = s => () => (s = s * 16807 % 2147483647) / 2147483647, PAPEL = [.898, .890, .874], AZUL = [.137, .282, .784];
const raton = { x: -1e5, y: -1e5 };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) { raton.x = e.clientX; raton.y = e.clientY; } }, { passive: true });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerType !== 'mouse') raton.x = raton.y = -1e5; }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { raton.x = raton.y = -1e5; });
const carga = src => new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = no; i.src = src; });
function programa(gl, v, f) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const memo = {}; return { p, u: n => n in memo ? memo[n] : (memo[n] = gl.getUniformLocation(p, n)) };
}
function textura(gl, img, mip = true) {
  const x = gl.createTexture(), ext = gl.getExtension('EXT_texture_filter_anisotropic'); gl.bindTexture(gl.TEXTURE_2D, x);
  if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([229, 227, 223]));
  for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  if (mip && ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8); return x;
}

/* ───── Hojas de papel que se doblan, giran y dan sombra ───── */
const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uno = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
function camara(ojo, mira, arriba, campo, asp, ox, oy, n, f) {
  const d = uno(resta(mira, ojo)), r = uno(cruz(d, arriba)), u = cruz(r, d), k = 1 / Math.tan(campo / 2), A = (f + n) / (n - f), B = 2 * f * n / (n - f);
  const v = [[...r, -punto(r, ojo)], [...u, -punto(u, ojo)], [-d[0], -d[1], -d[2], punto(d, ojo)]], m = new Float32Array(16);
  for (let c = 0; c < 4; c++) { m[c * 4] = k / asp * v[0][c] - ox * v[2][c]; m[c * 4 + 1] = k * v[1][c] - oy * v[2][c]; m[c * 4 + 2] = A * v[2][c] + (c === 3 ? B : 0); m[c * 4 + 3] = -v[2][c]; }
  return { m, ojo, d, r, u, k, asp, ox, oy };
}
function hojas(cv) {
  const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return null;
  const DOBLA = `attribute vec2 a;uniform mat4 vp,m;uniform vec2 tam;uniform vec4 dob;varying vec2 q;varying vec3 n,w;
    vec3 dobla(vec2 p,out vec3 N){vec2 d=vec2(cos(dob.w),sin(dob.w));float s=dot(p,d)-dob.z,A=dob.x+dob.y*s,x,z;
    if(abs(dob.y)<1e-5){x=s*cos(dob.x);z=s*sin(dob.x);}else{x=(sin(A)-sin(dob.x))/dob.y;z=(cos(dob.x)-cos(A))/dob.y;}
    N=vec3(-d*sin(A),cos(A));return vec3(p-d*dot(p,d)+d*(x+dob.z),z);}`;
  const hoja = programa(gl, DOBLA + `uniform vec4 uvr;varying vec2 uv;void main(){q=a;uv=uvr.xy+a*uvr.zw;vec3 N,P=dobla((a-.5)*tam,N);vec4 W=m*vec4(P,1.);w=W.xyz;n=(m*vec4(N,0.)).xyz;gl_Position=vp*W;}`,
    `precision highp float;varying vec2 q,uv;varying vec3 n,w;uniform sampler2D tex;uniform vec3 ojo,luz,papel,azul;uniform vec4 tono;uniform vec2 tam,sombra;
    float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
    void main(){vec3 N=normalize(n);bool cara=dot(N,ojo-w)>0.;if(!cara)N=-N;vec3 t=texture2D(tex,uv).rgb,c=mix(t,papel,tono.x);
    if(tono.y>0.){vec2 p=(q-vec2(.82,.865))*tam/tam.x;float R=.115*tono.y,r=length(p),b=.006;vec2 k=p/max(R,.001);
      c*=1.-.3*smoothstep(R*1.35,R*.8,length(p-vec2(.004,.012)));float v=min(seg(k,vec2(-.42,.04),vec2(-.1,.36)),seg(k,vec2(-.1,.36),vec2(.46,-.3)));
      c=mix(c,mix(azul,vec3(1.),smoothstep(.13,.07,v)),smoothstep(R+b,R-b,r)*(1.-tono.x));}
    if(!cara)c=mix(papel,t,.05)*.97;
    float l=mix(min(.5+.5*max(dot(N,luz),0.)/max(luz.y,.01),1.06),1.,tono.w);c*=l;c*=1.-sombra.y*smoothstep(sombra.x+.22,sombra.x-.02,q.x);gl_FragColor=vec4(c*tono.z,tono.z);}`);
  const suelo = programa(gl, DOBLA + `uniform vec3 luz;uniform float y,borde;void main(){vec2 e=(a-.5)*(1.+2.*borde);q=e+.5;vec3 N,P=dobla(e*tam,N);vec4 W=m*vec4(P,1.);W.xyz-=luz*(W.y-y)/luz.y;w=W.xyz;n=N;gl_Position=vp*W;}`,
    `precision highp float;varying vec2 q;varying vec3 n,w;uniform float borde,fuerza;void main(){vec2 e=smoothstep(vec2(-borde),vec2(borde),q)*smoothstep(vec2(-borde),vec2(borde),1.-q);gl_FragColor=vec4(.02,.04,.16,1.)*(e.x*e.y*fuerza);}`);
  const N = 18, v = [], ix = []; for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) v.push(x / N, y / N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * (N + 1) + x; ix.push(i, i + 1, i + N + 1, i + 1, i + N + 2, i + N + 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.BLEND); gl.depthFunc(gl.LEQUAL);
  let luz, cam; const comun = (s, o) => { gl.uniformMatrix4fv(s.u('m'), false, o.m); gl.uniform2f(s.u('tam'), ...o.tam); gl.uniform4f(s.u('dob'), ...(o.dob || [0, 0, 0, 0])); };
  return {
    gl,
    limpia(c, l) { cam = c; luz = uno(l); gl.viewport(0, 0, cv.width, cv.height); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (const s of [hoja, suelo]) { gl.useProgram(s.p); gl.uniformMatrix4fv(s.u('vp'), false, cam.m); gl.uniform3f(s.u('luz'), ...luz); } gl.useProgram(hoja.p); gl.uniform3f(hoja.u('ojo'), ...cam.ojo); gl.uniform3f(hoja.u('papel'), ...PAPEL); gl.uniform3f(hoja.u('azul'), ...AZUL); },
    hojas(lista) { gl.useProgram(hoja.p); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); for (const o of lista) { if (o.tex) gl.bindTexture(gl.TEXTURE_2D, o.tex); comun(hoja, o); gl.uniform4f(hoja.u('uvr'), ...o.uv); gl.uniform4f(hoja.u('tono'), o.blanco || 0, o.hecho || 0, o.alfa ?? 1, o.claro || 0); gl.uniform2f(hoja.u('sombra'), ...(o.sombra || [-1, 0])); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); } },
    sombras(lista, y) { gl.useProgram(suelo.p); gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.uniform1f(suelo.u('y'), y); for (const o of lista) { comun(suelo, o); gl.uniform1f(suelo.u('borde'), o.borde); gl.uniform1f(suelo.u('fuerza'), o.fuerza); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); } gl.depthMask(true); }
  };
}
const matriz = (X, Y, Z, p) => new Float32Array([...X, 0, ...Y, 0, ...Z, 0, ...p, 1]); // X: ancho de la hoja, Y: alto (hacia abajo), Z: la cara
function giro(ax, ay, az) { // ejes de la hoja tumbada en la mesa tras cabeceo, giro y alabeo
  const [a, b, c, d, e, f] = [Math.cos(ax), Math.sin(ax), Math.cos(ay), Math.sin(ay), Math.cos(az), Math.sin(az)];
  const r = v => { let [x, y, z] = v; [x, y] = [x * e - y * f, x * f + y * e]; [y, z] = [y * a - z * b, y * b + z * a]; return [x * c + z * d, y, -x * d + z * c]; };
  return [r([1, 0, 0]), r([0, 0, 1]), r([0, 1, 0])];
}

/* ───── El papeleo de una empresa se ordena solo. Los 12 papeles están en media/papeles.webp (4 x 3) ───── */
function orden(cv, M) {
  const h = hojas(cv); if (!h) return null;
  const C = 9, F = 11, DX = 1.17, DZ = 1.55, LARGO = F * DZ, GIRO = -.2, r = azar(20260), todas = []; let tex = null, cols = 6, avance = 0, edad = 0, elegida = null, W, H, cam, movil;
  for (let f = 0; f < F; f++) for (let c = 0; c < C; c++) todas.push({ c, f, cara: (c * 5 + f * 3) % 12, s: Array.from({ length: 9 }, () => r() * 2 - 1), sube: 0, ix: 0, iz: 0, hecho: 0 });
  const listo = carga(M + 'papeles.webp').then(i => { tex = textura(h.gl, i); });
  const gira = ([x, y, z]) => [x * Math.cos(GIRO) + z * Math.sin(GIRO), y, -x * Math.sin(GIRO) + z * Math.cos(GIRO)];
  return {
    listo,
    mide(w, a, d) { W = w; H = a; movil = w <= 820; cv.width = W * d; cv.height = H * d; const p = movil ? 1.08 : 1.02, D = movil ? 13.4 : 11.6 * Math.max(1, 1.58 / (W / H)); cols = movil ? 6 : W / H > 2.3 ? 9 : W / H > 1.85 ? 7 : 6; cam = camara([0, D * Math.sin(p), D * Math.cos(p)], [0, 0, 0], [0, 1, 0], .46, W / H, movil ? .06 : W < 1200 ? .64 : .47, movil ? -.56 : -.16, 1, 60); },
    cuadro(t, c, dt, quieta) {
      if (!tex) return; edad += dt; avance += dt * .34 * (1 - limita(c * 5)); if (quieta) { edad = 99; avance = 2; }
      const k = 1 / cam.k, nx = raton.x / W * 2 - 1, ny = 1 - raton.y / H * 2, dir = [0, 1, 2].map(i => cam.d[i] + cam.r[i] * (nx - cam.ox) * cam.asp * k + cam.u[i] * (ny - cam.oy) * k), s = -cam.ojo[1] / dir[1], mx = cam.ojo[0] + dir[0] * s, mz = cam.ojo[2] + dir[2] * s;
      const frente = mezcla(7.5, -3.3, salida(tramo(edad, .5, 3.6) * .8) / salida(.8)), quietas = [], vuelan = []; let mejor = 9;
      for (const o of todas) {
        if (o.c >= cols) continue;
        const z = (o.f * DZ + avance) % LARGO - 10.6, x = (o.c - (movil ? 2.5 : 1.62)) * DX, e = suave(tramo(z, frente - 1.6 + o.s[0] * 1.1, frente + .9 + o.s[0] * 1.1)), u = 1 - e, b = gira([x, 0, z]);
        const px = b[0] - mx, pz = b[2] - mz, dist = Math.hypot(px, pz), q = quieta ? 0 : limita(1 - dist / 2.3) ** 1.4 * e * (1 - limita(c * 6)), v = 1 - Math.exp(-dt * (q > o.sube ? 11 : 3.6));
        o.sube += (q - o.sube) * v; o.ix += (px * q - o.ix) * v; o.iz += (pz * q - o.iz) * v; o.hecho += ((z > frente + 3.1 + o.s[4] * .7 ? 1 : 0) - o.hecho) * (1 - Math.exp(-dt * 13)); if (quieta) o.hecho = +(z > 0); if (z < -9) o.hecho = 0;
        const a = edad * .8 + o.s[1] * 9, p = [b[0] + u * (movil ? o.s[2] * 1.6 : (o.s[2] + 1) * 1.1 + .5 + Math.sin(a * .7) * .4), u * (1.5 + (o.s[3] + 1) * 1.5 + Math.sin(a) * .35) + o.sube * 1.15 + .004, b[2] + u * (o.s[5] * 1.5 - .5 + Math.cos(a * .6) * .5)];
        const G = giro(u * (1.25 * Math.sin(a * .9 + o.s[6] * 3)) + o.iz * .75, GIRO + u * (o.s[7] * 2.2 + Math.sin(a * .5) * .7) + o.s[8] * .018, u * (1.15 * Math.sin(a * .75 + o.s[8] * 4)) - o.ix * .75);
        const g = { tex, m: matriz(...G, p), G, p, tam: [1, 1.332], dob: [0, u * .9 * Math.sin(a * 1.3) + o.sube * .75, 0, o.s[7] * 1.2 + .6], uv: [(o.cara % 4) / 4 + .0015, Math.floor(o.cara / 4) / 3 + .0015, .247, .3303], hecho: o.hecho, o, alto: p[1] };
        if (c > 0 && !elegida && e > .99) { const d = Math.hypot(b[0] + (movil ? 0 : 1.2), b[2] - 1); if (d < mejor) { mejor = d; g.cerca = true; for (const w of quietas) w.cerca = false; } }
        (g.alto < .03 ? quietas : vuelan).push(g);
      }
      if (c <= 0) elegida = null; else if (!elegida) elegida = quietas.find(g => g.cerca)?.o || quietas[0]?.o || null;
      let sale = null;
      if (c > 0 && elegida) { // una hoja se levanta, viene hacia quien mira y es la página siguiente
        const g = [...quietas, ...vuelan].find(g => g.o === elegida), e = suave(limita(c * 1.16)), d = movil ? 1.5 : 1.28, lejos = mezcla(8.5, d, e), px = -cam.ox * lejos * cam.asp * k, py = -cam.oy * lejos * k, fin = [0, 1, 2].map(i => cam.ojo[i] + cam.d[i] * lejos + cam.r[i] * px + cam.u[i] * py);
        const w = suave(limita(e * 1.25)), L = (a, b) => a.map((v, i) => mezcla(v, b[i], w)), X = uno(L(g.G[0], cam.r)), Z0 = L(g.G[2], cam.d.map(v => -v)), Z = uno(resta(Z0, X.map(v => v * punto(Z0, X)))), Y = cruz(X, Z).map(v => -v), Y1 = punto(Y, g.G[1]) < 0 ? Y.map(v => -v) : Y;
        sale = { ...g, m: matriz(X, Y1, Z, L(g.p, fin)), alto: 1, blanco: tramo(e, .3, .8), claro: tramo(e, .2, .9), hecho: g.hecho * (1 - tramo(e, .1, .4)), dob: [0, Math.sin(e * Math.PI) * .55, 0, .9] };
        for (const l of [quietas, vuelan]) { const i = l.indexOf(g); if (i >= 0) l.splice(i, 1); } vuelan.push(sale);
      }
      vuelan.sort((a, b) => a.alto - b.alto); const luz = [-.42, 1, -.34];
      h.limpia(cam, luz); for (const g of quietas) { g.borde = .05; g.fuerza = .5; } for (const g of vuelan) { g.borde = .06 + Math.min(.3, g.alto * .1); g.fuerza = .46 / (1 + g.alto * .55); }
      h.sombras(quietas, -.03); h.hojas(quietas); h.sombras(vuelan, .012); h.hojas(vuelan);
    }
  };
}

window.PORTADA = orden;
})();
