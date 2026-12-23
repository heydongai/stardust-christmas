import { embers } from "./direction.js";
import { fade } from "./atelier.js";
import * as T from "three";
export function fireworks(camera) {
  const shells = [];
  const pos = [],
    colors = [];
  let state = 501;
  const random = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 260; i++) {
    const seed = [random(), random(), random()];
    for (let j = 0; j < 112; j++) {
      pos.push(i / 260, j / 112, 0);
      colors.push(...seed);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("seed", new T.Float32BufferAttribute(colors, 3));
  function add(start, x, y, color, r, manual = false) {
    const id = shells.length,
      [blue, purple, rose] = embers(id);
    const mat = new T.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: {
        age: { value: 0 },
        finale: { value: !manual && start > 23 },
        origin: { value: new T.Vector2() },
        fromTree: { value: !manual && start > 16 && start < 17 },
        mode: { value: id % 3 },
        glow: { value: 1 },
        cold: { value: new T.Color(blue) },
        middle: { value: new T.Color(purple) },
        hot: { value: new T.Color(rose) },
        tint: { value: new T.Color(color) },
        radius: { value: r },
        aspect: { value: 1 },
        density: { value: 1 },
        center: { value: new T.Vector2(x, y) },
      },
      vertexShader: `

attribute vec3 seed;uniform bool finale,fromTree;uniform vec2 origin,center;uniform float age,mode,radius,aspect,density,glow;uniform vec3 tint,cold,middle,hot;varying vec3 v;
 void main(){
 float tail=position.y;
 vec2 q=vec2(0.);
 float b=1.;vec3 hue=tint;
 if(age<0.49){
 float u=clamp(age/.49-tail*.32,0.,1.);
 q=vec2(.04*sin(3.14*u),-(center.y+1.)*pow(1.-u,2.));
 b=step(position.x,.001)*.25*(1.-tail);
 if(fromTree){
  q=(origin-center)*(1.-u)+vec2(0.,.18*sin(3.14159*u));
  hue=vec3(1.,.67,.19);
  b*=1.6;
 }
 }else{
 float elapsed=age-.49;
 // Sample the actual flight path at emission time; embers lose momentum.
 float z=seed.y*2.-1., angle=seed.x*6.283185+mode*2.4;
 float f=fract(seed.z*78.13),rand=fract(seed.x*732.31+position.y*257.3);
 float life=.88+1.33*f;
 float u=max(0.,elapsed-seed.z*.126);
 float lag=tail*min(u,.76+.36*f);
 float t=u-lag;
 float speed=(.47+.87*seed.z)*sqrt(1.-z*z);
 vec2 dir=vec2(cos(angle),sin(angle));
 vec2 p=dir*speed*(1.-exp(-2.28*t));
 p.y+=.18*t-.34*t*t-.19*lag*lag;
 p.x+=.068*t*t+tail*.018*sin(14.*t+angle);
 p+=tail*tail*.036*vec2(rand-.5,fract(rand*73.)-.5);
 q=p*radius;
 q.x/=max(aspect,.76);
 float ash=(1.-smoothstep(.32*life,life,u))*(1.-tail)*(.22+.78*rand);
 float flick=.7+.3*sin(38.*elapsed+seed.y*77.+tail*43.);
 b=(1.2+5.5*smoothstep(.26,.91,u))*ash*flick*glow*smoothstep(.01,.25,t)*(.23+1.4*seed.z);
 hue=mix(vec3(1.,.27,.052),vec3(1.,.79,.44),exp(-lag*4.));
 if(seed.x<.2)hue=mix(hue,tint,.65);
 if(finale){
   vec3 core=mix(tint,vec3(1.),.34);
   hue=mix(core,vec3(1.,.43,.095),smoothstep(.63,1.43,elapsed+lag*.5));
   b*=1.-smoothstep(1.55,2.12,elapsed);
   if(center.x>0.)b*=smoothstep(.32,.43,center.y+q.y);
 }
 if(position.x==0. && tail==0.){q=vec2(0.);b=exp(-elapsed*11.)*2.;}
 }
 gl_Position=vec4(center+q,0.,1.);
 gl_PointSize=(2.4+2.0*seed.z+min(2.,b))*(1.-.45*tail);
 if(age>=.49&&position.x==0.&&tail==0.)gl_PointSize=155.;
 gl_PointSize*=density; v=hue*b*1.45;
 }`,
      fragmentShader: `varying vec3 v;void main(){vec2 d=gl_PointCoord-.5;gl_FragColor=vec4(v,exp(-17.*dot(d,d)));}`,
    });
    const p = new T.Points(geo, mat);
    p.frustumCulled = false;
    p.renderOrder = 15;
    camera.add(p);
    shells.push({ p, start, manual, x, y, r });
  }
  for (const [t, x, y, c, r] of [
    [5.46, -0.59, 0.48, 0xffbb58, 0.51],
    [5.65, 0.56, 0.54, 0xff6885, 0.46],
    [9.12, -0.63, 0.48, 0xffb965, 0.54],
    [9.39, 0.63, 0.52, 0xff9483, 0.52],
    [11.66, -0.69, 0.33, 0xffcc77, 0.455],
    [12.86, 0.67, 0.33, 0x91ffed, 0.48],
    [23.82, -0.755, 0.49, 0xffbd56, 0.34],
    [24.04, 0.585, 0.68, 0x519eff, 0.235],
  ])
    add(t, x, y, c, r);
  return {
    launch(t, x, y) {
      if (shells.length < 16)
        add(
          t,
          (x * 2) / innerWidth - 1,
          1 - (2 * y) / innerHeight,
          Math.random() < 0.5 ? 0xffc36d : 0xff7595,
          0.45,
          true,
        );
    },
    tick(t, preview = false) {
      for (const s of [...shells]) {
        // The title has settled at 23.78. Start both bursts in the sky.
        const finale = s.p.material.uniforms.finale.value;
        const a = finale ? 0.49 + (t - s.start) * 1.77 : t - s.start;
        s.p.visible = t >= s.start && a < 2.65;
        if (!preview && s.manual && !s.p.visible) {
          camera.remove(s.p);
          s.p.material.dispose();
          shells.splice(shells.indexOf(s), 1);
        }
        const u = s.p.material.uniforms;
        u.age.value = a;
        if (u.fromTree.value && a >= 0 && a < 0.49) {
          camera.updateMatrixWorld();
          const screen = new T.Vector3(0, 5.5, -0.65).project(camera);
          u.origin.value.set(screen.x, screen.y);
        }
        u.glow.value =
          fade(Math.max(0, a - 0.49)) *
          (s.manual ? 1 : s.start > 22 ? 0.72 : s.start > 19 ? 0.48 : 0.74);
        if (!s.manual) {
          const narrow = camera.aspect < 0.95;
          u.center.value.set(
            narrow ? Math.sign(s.x) * 0.55 : s.x,
            narrow ? (s.start > 14 && s.start < 18 ? 0.48 : 0.49) : s.y,
          );
          u.radius.value = s.r * (narrow ? 0.68 : 1);
        }
        if (!s.manual && s.start > 11) u.glow.value *= 1.35;
        u.aspect.value = camera.aspect;
        u.density.value = Math.min(
          1,
          ((globalThis.innerHeight || 1080) *
            Math.min(
              globalThis.devicePixelRatio || 1,
              2,
              3840 /
                Math.max(
                  globalThis.innerWidth || 1920,
                  globalThis.innerHeight || 1080,
                ),
            )) /
            2160,
        );
      }
    },
  };
}
