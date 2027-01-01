// Las tres portadas. Todas comparten contrato: cuadro(t, c, dt) pinta (c = 0 en reposo, 1 al entrar en la página siguiente)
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

/* ───── Hojas de papel que se doblan, giran y dan sombra (portadas 1 y 3) ───── */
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

/* ───── Portada 1: el papeleo de una empresa se ordena solo ───── */
function orden(cv, M) {
  const h = hojas(cv); if (!h) return null;
  const C = 9, F = 11, DX = 1.17, DZ = 1.55, LARGO = F * DZ, GIRO = -.2, r = azar(20260), todas = []; let tex = null, cols = 6, avance = 0, edad = 0, elegida = null, W, H, cam, movil;
  for (let f = 0; f < F; f++) for (let c = 0; c < C; c++) todas.push({ c, f, cara: (c * 5 + f * 3) % 12, s: Array.from({ length: 9 }, () => r() * 2 - 1), sube: 0, ix: 0, iz: 0, hecho: 0 });
  const listo = carga(M + 'papeles.webp').then(i => { tex = textura(h.gl, i); });
  const gira = ([x, y, z]) => [x * Math.cos(GIRO) + z * Math.sin(GIRO), y, -x * Math.sin(GIRO) + z * Math.cos(GIRO)];
  return {
    listo, tarde: .89, oscura: true, cambia: 1.08, luz: .42,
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

/* ───── Portada 2: una imagen escrita a máquina ───── */
const LETRAS = 'abcdefghijklmnopqrstuvwxyzáéíóúñ0123456789,.%+¿?'; // 48: 16 x 3
const TEXTOS = [
  'soy juan jurado, consultor de ia para empresas. miro cómo trabaja tu negocio, diseño el plan y lo ejecuto. automatizo tareas, creo vídeo y contenido y hago webs. sin intermediarios, sin humo: un solo consultor. ',
  'contesto mensajes, apunto citas, paso facturas, mando presupuestos, aviso de los pedidos, ordeno correos, relleno informes, recuerdo los cobros. el trabajo repetido sale solo y tú ganas tiempo para lo demás. ',
  'guion, voz, dibujo, música, montaje, subtítulos, portada. vídeo y contenido hechos con ia para que publiques a menudo sin organizar un rodaje. noticias para llevar: escritas, dibujadas y locutadas con ia. ',
  'portada, textos, fotos, menú, botones, formulario, buscadores, móvil. hago webs que cargan rápido, se entienden a la primera y convierten las visitas en clientes. diseño, programo y publico. hablamos. '
];
function maquina(cv, M, caja) {
  const gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) return null;
  const s = programa(gl, 'attribute vec2 a;void main(){gl_Position=vec4(a*2.-1.,0.,1.);}', `precision highp float;
    uniform vec2 res,celda,foco;uniform float d,t,c,p,lupa,grano;uniform vec2 rt;uniform vec4 ra,rb;uniform vec3 modo;uniform sampler2D A,B,F,glifos,texto;uniform vec2 filas;
    float azar(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
    vec3 foto(sampler2D s,vec4 r,vec2 x){vec2 u=(x-r.xy)/r.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec3(1.);return texture2D(s,u).rgb;}
    void main(){vec2 x=vec2(gl_FragCoord.x,res.y*d-gl_FragCoord.y)/d;float Z=exp(c*3.2);x=(x-foco)/Z+foco;
    vec2 m=x-rt;float l=length(m)/max(lupa,1.);float cerca=lupa>1.?1.-smoothstep(1.,1.7,l):0.;x-=normalize(m+1e-4)*cerca*(1.7-max(l,1.))*lupa*.16*step(1.,l);
    vec2 n=floor(x/celda),g=x/celda-n,mid=(n+.5)*celda;float co=(mid.x-min(ra.x,rb.x))/max(ra.z,rb.z);
    float cabeza=p*(filas.y-filas.x+14.)+filas.x-7.-n.y-4.*co+(azar(n)-.5)*3.;bool nuevo=cabeza>0.;float prisa=p>0.&&p<1.?1.-smoothstep(0.,2.6,abs(cabeza)):0.;
    vec2 v=mix(mid,x,.86);vec3 f=nuevo?foto(B,rb,v):foto(A,ra,v);float lum=dot(f,vec3(.3,.59,.11)),sat=max(f.r,max(f.g,f.b))-min(f.r,min(f.g,f.b)),color=nuevo?modo.y:modo.x;
    float osc=clamp((.97-lum)*1.16,0.,1.);osc=mix(osc,(.34+.56*osc)*smoothstep(.02,.1,1.-lum+sat),color);osc=max(osc,prisa*.5*step(.01,osc+prisa*.3));
    float fila=nuevo?modo.z+1.:modo.z,i=mod(n.x+n.y*41.+floor(azar(n+floor(t*2.5))*1.02)*7.,256.);fila=mod(fila,4.);if(prisa>.2)i=mod(i+floor(t*24.+azar(n)*9.),256.);
    float id=floor(texture2D(texto,vec2((i+.5)/256.,(fila+.5)/4.)).r*255.+.5);float a=0.;
    if(osc>.045){vec2 q=vec2(mod(id,16.),floor(id/16.));float e=id<48.?texture2D(glifos,(q+g*vec2(.96,.94)+vec2(.02,.03))/vec2(16.,4.)).r*2.-1.:-.42-c*2.5;float borde=max(.02,1.9/(celda.x*Z*d));a=smoothstep(-borde,borde,e+mix(-.34,.94,osc)*(1.-.55*c))*smoothstep(.045,.16,osc);}
    vec3 tinta=mix(vec3(.055,.085,.27),pow(f,vec3(1.25))*.92,color);tinta=mix(tinta,vec3(.137,.282,.784),clamp(prisa*1.6,0.,1.));
    vec3 o=tinta*a;if(l<1.&&lupa>1.){float k=1.-smoothstep(.93,1.,l);vec3 pf=foto(F,nuevo?rb:ra,x);vec3 pap=vec3(.898,.89,.874);o=mix(o,pf*pap*1.06,k);a=mix(a,1.,k);}
    gl_FragColor=vec4(o,a)*(1.-smoothstep(.62,.97,c));}`);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.disable(gl.BLEND);
  // Las letras, como distancia al borde: así el mismo tipo va de fino a muy negro según la luz de la foto
  function tipos() {
    const w = 64, h = 128, R = 15, o = document.createElement('canvas'); o.width = w * 16; o.height = h * 4; const k = o.getContext('2d', { willReadFrequently: true }); k.fillStyle = '#fff'; k.font = "700 98px 'Courier Prime'"; k.textAlign = 'center';
    [...LETRAS].forEach((l, i) => k.fillText(l, (i % 16 + .5) * w, Math.floor(i / 16) * h + 88)); const im = k.getImageData(0, 0, o.width, o.height), n = o.width * o.height, out = new Uint8Array(n * 3), INF = 1e9, ancho = o.width, alto = o.height;
    const edt = ok => { const g = new Float32Array(n), f = new Float32Array(Math.max(ancho, alto)), v = new Int32Array(f.length), z = new Float32Array(f.length + 1); for (let i = 0; i < n; i++) g[i] = ok(im.data[i * 4 + 3]) ? 0 : INF;
      const linea = (ini, paso, len) => { for (let q = 0; q < len; q++) f[q] = g[ini + q * paso]; let j = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < len; q++) { let s; do { const r = v[j]; s = (f[q] - f[r] + q * q - r * r) / (2 * q - 2 * r); } while (s <= z[j] && --j > -1); j++; v[j] = q; z[j] = s; z[j + 1] = INF; } j = 0; for (let q = 0; q < len; q++) { while (z[j + 1] < q) j++; const r = v[j]; g[ini + q * paso] = f[r] + (q - r) ** 2; } };
      for (let x = 0; x < ancho; x++) linea(x, ancho, alto); for (let y = 0; y < alto; y++) linea(y * ancho, 1, ancho); return g; };
    const fuera = edt(a => a > 127), dentro = edt(a => a <= 127); for (let i = 0; i < n; i++) { const e = limita((Math.sqrt(dentro[i]) - Math.sqrt(fuera[i])) / R, -1, 1); out[i * 3] = out[i * 3 + 1] = out[i * 3 + 2] = (e + 1) * 127.5; }
    const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, ancho, alto, 0, gl.RGB, gl.UNSIGNED_BYTE, out); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return x;
  }
  function textos() { const d = new Uint8Array(256 * 4 * 3); TEXTOS.forEach((s, f) => { for (let i = 0; i < 256; i++) { const k = LETRAS.indexOf(s[i % s.length]); d[(f * 256 + i) * 3] = k < 0 ? 255 : k; } }); const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 256, 4, 0, gl.RGB, gl.UNSIGNED_BYTE, d); for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST); return x; }
  const sobre = (img, w, h, pinta) => { const o = document.createElement('canvas'); o.width = w; o.height = h; const k = o.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, w, h); pinta ? pinta(k) : k.drawImage(img, 0, 0, w, h); return o; };
  const fuentes = [{ prop: 900 / 1282, color: 1 }, { prop: 779 / 1040, color: 1 }, { prop: 540 / 960, color: 1, src: 'npl.mp4', poster: 'npl-poster.webp' }, { prop: 480 / 300, color: 1, src: 'hero-web.mp4', poster: 'hero-web.webp' }];
  let glifos, letras, W, H, D, cel, hecho = false, edad = 0, yo = 0, otro = 0, p = 0, espera = 3.4, lupa = 0, lx = 0, ly = 0, avisa = () => {}, pide = null;
  const listo = Promise.all([carga(M + 'retrato.webp'), document.fonts.load("700 20px 'Courier Prime'")]).then(([i]) => { glifos = tipos(); letras = textos(); fuentes[0].tex = textura(gl, sobre(i, 900, 1282, k => { k.filter = 'brightness(1.2) contrast(1.04) saturate(1.12)'; k.drawImage(i, 0, 0, 900, 1282); }), false); fuentes.vacia = textura(gl, sobre(null, 4, 4, () => {}), false); hecho = true; });
  function resto() { // lo que no es el retrato, cuando la portada ya está en pantalla
    if (fuentes[1].tex !== undefined) return; fuentes[1].tex = null; carga(M + 'reloj.webp').then(i => { fuentes[1].tex = textura(gl, sobre(i, 779, 1040), false); });
    for (const f of fuentes.slice(2)) { f.tex = null; carga(M + f.poster).then(i => { f.tex ||= textura(gl, i, false); }); const v = f.v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: M + f.src }); }
  }
  const sitio = i => { const r = caja.getBoundingClientRect(), f = fuentes[i], lleno = i === 0, alto = lleno ? Math.max(r.width * (W <= 820 ? 1 : 1.16) / f.prop, r.height) : Math.min(r.height * (i === 3 ? 1 : .94), r.width * (i === 1 ? .8 : 1) / f.prop), an = alto * f.prop; return [lleno && W > 820 ? r.left + W * .005 : r.left + (r.width - an) / 2, lleno ? r.top : r.top + (r.height - alto) / 2 - (i === 3 ? r.height * .03 : 0), an, alto]; };
  return {
    listo, tarde: .72, oscura: false, luz: .75, papel: true, ver(f) { avisa = f; }, elige(i) { pide = i; },
    mide(w, h, d) { W = w; H = h; D = d; cv.width = W * D; cv.height = H * D; const a = W <= 820 ? 5.6 : limita(W / 172, 6.8, 11); cel = [a, a * 1.58]; },
    cuadro(t, c, dt, quieta) {
      if (!hecho) return; edad += dt; if (quieta) { edad = 99; otro = yo = 0; p = 1; } else if (edad > 1.2) resto();
      const intro = edad < 2.2 && !quieta;
      if (!intro && !quieta && c <= 0) { const quiere = pide ?? (yo + 1) % 4; if (p === 0 && ((espera -= dt) < 0 && pide === null || pide !== null && pide !== yo) && fuentes[quiere].tex) { otro = quiere; avisa(otro); p = .0001; } if (p > 0 && (p += dt / 1.5) >= 1) { yo = otro; p = 0; espera = 3.6; } }
      for (const i of [yo, otro]) { const f = fuentes[i]; if (f.v && f.tex && !quieta) { if (f.v.paused && c < .5) f.v.play().catch(() => {}); if (f.v.readyState > 2 && f.v.currentTime !== f.u) { f.u = f.v.currentTime; gl.bindTexture(gl.TEXTURE_2D, f.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, f.v); } } }
      fuentes.forEach((f, i) => { if (f.v && !f.v.paused && i !== yo && i !== otro) f.v.pause(); });
      const a = sitio(yo), b = intro ? a : sitio(otro), P = intro ? tramo(edad, .25, 2.1) : p, r = caja.getBoundingClientRect(), dentro = raton.x > r.left - 20 && c <= 0 && raton.x > 0;
      lupa += ((dentro ? Math.min(W, H) * .105 : 0) - lupa) * (1 - Math.exp(-dt * 9)); if (dentro) { const k = lupa < 4 ? 1 : 1 - Math.exp(-dt * 12); lx += (raton.x - lx) * k; ly += (raton.y - ly) * k; }
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(s.p);
      const pon = (n, x, u) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(s.u(n), u); };
      pon('A', intro ? fuentes.vacia : fuentes[yo].tex, 0); pon('B', intro ? fuentes[0].tex : fuentes[otro].tex, 1); pon('F', fuentes[intro ? 0 : p > .5 ? otro : yo].tex, 4); pon('glifos', glifos, 2); pon('texto', letras, 3);
      gl.uniform2f(s.u('res'), W, cv.height / D); gl.uniform2f(s.u('celda'), ...cel); gl.uniform1f(s.u('d'), D); gl.uniform1f(s.u('t'), quieta ? 1 : edad); gl.uniform1f(s.u('c'), suave(c) * .35 + c * .65); gl.uniform1f(s.u('p'), P); gl.uniform1f(s.u('lupa'), lupa); gl.uniform2f(s.u('rt'), lx, ly);
      gl.uniform2f(s.u('foco'), r.left + r.width * .46, r.top + r.height * (W <= 820 ? .16 : .14)); gl.uniform4f(s.u('ra'), ...a); gl.uniform4f(s.u('rb'), ...b); gl.uniform3f(s.u('modo'), fuentes[yo].color, fuentes[intro ? 0 : otro].color, yo); gl.uniform2f(s.u('filas'), Math.max(0, Math.min(a[1], b[1])) / cel[1], Math.min(H, Math.max(a[1] + a[3], b[1] + b[3])) / cel[1]);
      const x0 = c > 0 ? 0 : Math.max(0, Math.floor((r.left - W * .06) * D)); gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, 0, cv.width - x0, cv.height); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.SCISSOR_TEST);
    },
    duerme() { for (const f of fuentes) if (f.v && !f.v.paused) f.v.pause(); }
  };
}

/* ───── Portada 3: el libro de tiras ───── */
function tiras(cv, M, caja) {
  const h = hojas(cv); if (!h) return null; const gl = h.gl; let caras = null, W, H, cam, edad = 0, sobre = -1; const t3 = [0, 1, 2].map(() => ({ cara: 0, g: 0 }));
  const listo = Promise.all([carga(M + 'libro-retrato.webp'), carga(M + 'libro-servicios.webp')]).then(i => { const pot = x => { const o = document.createElement('canvas'); o.width = 1024; o.height = 2048; const k = o.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(x, 0, 0, 1024, 2048); return o; }; caras = i.map(x => textura(gl, pot(x))); });
  const objetivo = i => { const u = edad - 1.9; if (u < 0) return 0; const c = u % 11.4; return +(c > i * .95 && c < 7.6 + i * .16); };
  return {
    listo, oscura: true, lisa: true, luz: .24, origen: () => { const r = caja; return [r.offsetLeft, r.offsetTop, r.offsetWidth, r.offsetHeight]; }, sobre(i) { sobre = i; },
    mide(w, a, d) { W = w; H = a; cv.width = W * d; cv.height = H * d; const D = Math.max(W, H) * 1.5; cam = camara([0, D, 0], [0, 0, 0], [0, 0, -1], 2 * Math.atan(H / 2 / D), W / H, 0, 0, D * .05, D * 2); },
    cuadro(t, c, dt, quieta) {
      if (!caras) return; edad += dt; const x0 = caja.offsetLeft, y0 = caja.offsetTop, w = caja.offsetWidth, a = caja.offsetHeight, lista = [], fondo = [], som = [];
      t3.forEach((o, i) => {
        const quiere = quieta || c > 0 ? o.cara : sobre === i ? 1 : objetivo(i); if (!o.g && quiere !== o.cara) { o.g = .0001; o.va = quiere; } if (o.g) { o.g += dt / 1.15; if (o.g >= 1) { o.cara = o.va; o.g = 0; } }
        const fin = c > 0 ? tramo(c, i * .07, .62 + i * .07) : 0, alto = a / 3, cy = y0 + alto * (i + .5) - H / 2, uv = [0, i / 3, 1, 1 / 3], tam = [w, alto - 1.5];
        const pasa = (g, cara, y) => { const e = g < .5 ? 4 * g ** 3 : 1 - (-2 * g + 2) ** 3 / 2, al = e * Math.PI * 1.02, k = Math.sin(Math.min(1, g * 1.15) * Math.PI) * 1.9 / w, aparta = tramo(e, .62, 1) ** 2 * w * .75; lista.push({ tex: caras[cara], tam, uv, dob: [al, k, -w / 2, 0], m: matriz([1, 0, 0], [0, 0, 1], [0, 1, 0], [x0 + w / 2 - W / 2 - aparta, y, cy]), borde: .05, fuerza: .3 * (1 - e) }); return Math.cos(al) * (1 - g * .3); };
        const plana = (cara, y, s) => fondo.push({ tex: caras[cara], tam, uv, m: matriz([1, 0, 0], [0, 0, 1], [0, 1, 0], [x0 + w / 2 - W / 2, y, cy]), sombra: s });
        if (fin > 0) { const q = o.g ? o.va : o.cara; if (fin < 1) pasa(Math.max(fin, .0001), q, 3); if (o.g) pasa(o.g, o.cara, 5); }
        else if (o.g) { const s = pasa(o.g, o.cara, 3); plana(o.va, 0, [Math.max(0, s) * .98, .42 * (1 - o.g) + .05]); }
        else plana(o.cara, 0);
      });
      h.limpia(cam, [-.32, 1, -.3]); h.hojas(fondo); h.hojas(lista);
    }
  };
}
window.PORTADAS = { 1: orden, 2: maquina, 3: tiras };
})();
