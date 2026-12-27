// El punto azul del logo, encendido detrás de un cristal acanalado.
export const VERT='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
export const FRAG=`
precision highp float;
uniform vec2 R,C;uniform float T,rad,ribs,refr,ang,claro,grano,halo,foco,tope;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
// intensidad de la luz en un punto de detrás del cristal
float luz(vec2 p,vec2 c){
  vec2 d=p-c;float r=length(d)/rad;
  float disco=1.-smoothstep(.985-foco*.25,1.0+foco*.18,r);
  float vol=.62+.38*dot(normalize(vec3(d/rad,.75)),normalize(vec3(-.45,.62,.65)));
  float borde=smoothstep(.55,1.,r)*.22;
  float dentro=disco*(vol+borde);
  float fuera=exp(-max(r-1.,0.)*2.1)*.42*halo+exp(-max(r-1.,0.)*.75)*.16*halo;
  return max(dentro,fuera);
}
vec3 oscuro(float t){
  vec3 a=vec3(.020,.022,.028),b=vec3(.030,.072,.150),c=vec3(.040,.215,.620),d=vec3(.102,.494,.984),e=vec3(.440,.745,1.),f=vec3(.93,.97,1.);
  vec3 k=mix(a,b,smoothstep(0.,.20,t));k=mix(k,c,smoothstep(.16,.44,t));k=mix(k,d,smoothstep(.40,.68,t));k=mix(k,e,smoothstep(.68,.90,t));return mix(k,f,smoothstep(.90,1.08,t));
}
vec3 suave(float t){
  vec3 a=vec3(.945,.965,.990),b=vec3(.800,.885,.990),c=vec3(.470,.710,1.),d=vec3(.102,.494,.984),e=vec3(.060,.360,.860);
  vec3 k=mix(a,b,smoothstep(.0,.26,t));k=mix(k,c,smoothstep(.22,.52,t));k=mix(k,d,smoothstep(.50,.82,t));return mix(k,e,smoothstep(.86,1.1,t));
}
void main(){
  vec2 uv=gl_FragCoord.xy/R;float asp=R.x/R.y;
  vec2 p=vec2(uv.x*asp,uv.y),c=vec2(C.x*asp,C.y);
  vec2 q=rot(ang)*(p-.5*vec2(asp,1.));
  float w=asp/ribs,x=q.x/w,i=floor(x),l=(fract(x)-.5)*2.;
  float curva=l*(.35+.65*l*l);
  float amp=w*refr*(.92+.16*h(vec2(i,3.)));
  float gr=(h(gl_FragCoord.xy+T)-.5);
  vec3 col=vec3(0.);float s=0.;
  for(int k=0;k<7;k++){
    float f=(float(k)-3.)/3.;
    float dx=curva*amp*(1.+f*.10)+gr*.012+f*.006;
    vec2 a=rot(-ang)*(q+vec2(-dx,0.))+.5*vec2(asp,1.);
    a.y+=.010*sin(i*1.7);
    float t=luz(a,c);if(tope>0.)t=tope*(1.-exp(-t/tope));
    vec3 m=mix(oscuro(t),suave(t),claro);
    vec3 peso=vec3(1.+f*.5,1.,1.-f*.5);
    col+=m*peso;s+=1.;
  }
  col/=s;
  float t=luz(rot(-ang)*q+.5*vec2(asp,1.),c);if(tope>0.)t=tope*(1.-exp(-t/tope));
  float brillo=pow(max(0.,1.-abs(l-.62)*2.6),3.)*(.05+.16*t);
  float canto=smoothstep(.80,1.,abs(l));
  col+=brillo*mix(vec3(.55,.78,1.),vec3(1.),claro);
  col*=1.-canto*mix(.34,.10,claro);
  col+=gr*grano;
  gl_FragColor=vec4(col,1.);
}`;
