import { gifts } from "./gifts.js";
import * as T from "three";
export function comets(scene) {
  const presents = gifts(scene);
  const g = new T.BufferGeometry(),
    data = [];
  let seed = 169;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  // Uniform surface area, with short exposure trails for the brightest stars.
  for (let i = 0; i < 24000; i++) {
    const h = rand() * 2 - 1,
      a = rand();
    data.push(h, a, 0);
    if (i < 1500) for (let j = 1; j <= 12; j++) data.push(h, a, j / 12);
  }
  g.setAttribute("position", new T.Float32BufferAttribute(data, 3));
  const uniforms = { time: { value: 0 }, px: { value: 1 }, span: { value: 1 } };
  const mesh = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
uniform float time,px,span;
varying vec3 light;
varying float spark;
void main(){
float h=position.x, lon=position.y*6.283185, tail=position.z;
float w=fract(position.y*4973.71),v=fract(position.y*775.3);
float t=time-.075*v-tail*.064;
float open=1.-pow(1.-clamp((t-6.18)/(.26+.53*fract(lon*28.)),0.,1.),3.),back=smoothstep(13.42,15.8,t);
float k=open*(1.-back);
float a=lon+(t-6.)*(.41+.18*h)+1.55*back;
float r=sqrt(max(0.,1.-h*h));
vec3 n=vec3(r*cos(a),h,r*sin(a));
float tilt=.39*sin(time*.83);
n.xy=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*n.xy;
float radius=2.98+.18*(v-.5)+.045*sin(lon*7.+t*2.);
vec3 p=mix(vec3(.74*(1.-h)*cos(a),2.64+2.19*h,.74*(1.-h)*sin(a)),vec3(0.,2.64,0.)+n*radius*span*vec3(1.54,1.075,1.31)*(.13+1.25*pow(v,.46)),k);
float front=smoothstep(-.15,.35,p.z);
float edge=smoothstep(.0,.35,abs(p.x)-.36*(5.45-p.y));
float mask=1.;
vec4 mv=modelViewMatrix*vec4(p,1.);
gl_Position=projectionMatrix*mv;
spark=step(.995,w)*(1.-step(.01,tail));
float tw=.5+.5*sin(time*4.+v*437.);
float wave=.5+.5*sin(h*14.+4.*lon+2.3*sin(lon*3.+h*4.)+.6*t);
float power=mix(.065,1.,pow(w,5.))*(.42+wave*wave*1.2);
light=mix(vec3(1.,.77,.46),vec3(.63,.87,1.),smoothstep(.28,.76,wave))*(.4+tw)*power*mask*smoothstep(6.18,6.32,t)*(1.-smoothstep(15.,15.85,t))*(.36+.64*front);
light*=1.46+2.4*exp(-pow(abs(time-6.39)*7.,2.));if(tail>0.)light*=(.34+.7*(1.-open))*(1.-tail);
gl_PointSize=px*9./(-mv.z)*(2.6+7.*w*w+spark*23.);
light*=1.+spark*3.;
}`,
      fragmentShader: `varying vec3 light;varying float spark;
void main(){vec2 q=abs(gl_PointCoord-.5)*2.;float r=length(q);
float glow=mix(exp(-5.*r*r),exp(-9.*r)+exp(-65.*min(q.x,q.y)-4.*r),spark);
gl_FragColor=vec4(light*glow,1.);}`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 12;
  scene.add(mesh);
  return (t, aspect) => {
    presents(t, aspect);
    mesh.visible = t > 5.65 && t < 16.61;
    uniforms.time.value = t;
    uniforms.span.value = Math.min(1, 0.72 * Math.max(0.72, aspect));
    uniforms.px.value =
      (innerHeight *
        Math.min(
          devicePixelRatio,
          2,
          3840 / Math.max(innerHeight, innerWidth),
        )) /
      1080;
  };
}
