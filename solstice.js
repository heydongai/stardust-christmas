import { comets } from "./comet.js";
import { wishFlight } from "./wishFlight.js";
import { starWriting } from "./starWriting.js";
import { shimmer } from "./shimmer.js";
import { flourish } from "./flourish.js";
import { lace } from "./lace.js";
import { nebula } from "./veil.js";
import { flight } from "./flight.js";
import { prisms } from "./prisms.js";
import { orbitLight } from "./orbitLight.js";
import * as T from "three";
import { diadem } from "./diadem.js";
import { lake } from "./lake.js";
import { filigree } from "./filigree.js";

const tau = Math.PI * 2,
  { sin, cos, pow } = Math;
function frost(parent) {
  let seed = 17734;
  const r = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const xyz = [],
    params = [],
    orbit = [];
  function dot(x, y, z, brightness, size, kind) {
    xyz.push(x, y, z);
    params.push(r(), brightness, size, kind);
    const a = r() * tau,
      q = r(),
      R = 2.07 + 0.24 * (q - 0.5) + 0.05 * r() + 0.24 * sin(3 * a + q * 2);
    orbit.push(
      R * sin(a),
      2.6 + 0.54 * sin(2 * a + q) + 0.34 * (r() - 0.5) + 0.12 * cos(5 * a),
      R * cos(a),
    );
  }
  // Each bough is a bowed spine with alternating, feathered lateral sprays.
  for (let j = 0; j < 30; j++) {
    const h = (j + 0.3) / 30,
      span = 1.94 * (1 - h) ** 0.93;
    const n = Math.round(8 + 16 * (1 - h));
    for (let b = 0; b < n; b++) {
      const a = (tau * (b + 0.55 * r())) / n + j * 2.4,
        L = span * (0.78 + 0.26 * r()),
        base = 0.09 + 5.15 * h + (0.18 * r() - 0.09) * (1 - h);
      const bend = (r() - 0.5) * 0.66,
        up = 0.1 + 0.21 * r(),
        glow = 0.42 + 0.65 * r();
      for (let k = 0; k < 19; k++) {
        const u = 0.14 + (0.86 * k) / 19,
          side = k % 2 ? 1 : -1;
        const width =
          (0.07 + 0.22 * (1 - u)) * Math.sqrt(L) * (0.6 + 0.54 * r());
        for (let m = 0; m < 14; m++) {
          const v = m / 14,
            radius = L * u + v * width * 0.63,
            th = a + bend * (1 - u);
          const dx = side * v * width,
            dy = L * (0.39 * (1 - u) ** 2 + up * u ** 5) + width * v * 0.72;
          const px = radius * sin(th) + dx * cos(th),
            pz = radius * cos(th) - dx * sin(th),
            py = base + dy;
          let sp = r(),
            light = glow * (0.14 + u * u * 0.86) * (0.28 + 0.87 * v);
          dot(
            px + 0.035 * (r() - 0.5),
            py + 0.045 * (r() - 0.5),
            pz + 0.036 * (r() - 0.5),
            light,
            0.012 + 0.019 * r(),
            sp < 0.23 ? 1 : 0,
          );
          if (m === 13 && k > 8 && r() < 0.11)
            dot(px, py, pz, 1.1 + 2 * r(), 0.027 + 0.035 * r(), 2);
        }
      }
      if (r() < 0.38)
        dot(
          L * sin(a),
          base + L * up,
          L * cos(a),
          2.5 + r() * 2,
          0.061 + 0.066 * r(),
          3,
        );
    }
  }
  for (let j = 0; j < 9000; j++) {
    const a = tau * r(),
      y = r() * 5.35,
      radius = (1 - y / 5.35) * 1.94 + 0.04 + 0.74 * r() ** 3;
    dot(
      radius * sin(a),
      y,
      radius * cos(a),
      0.23 + 0.8 * r(),
      0.012 + 0.019 * r(),
      r() < 0.33 ? 1 : 0,
    );
  }
  lace(dot, r);
  // Fine inner sprays keep the density continuous beneath each skirt.
  for (let i = 0; i < 89000; i++) {
    const h = 1 - Math.pow(r(), 0.51),
      a = tau * r(),
      y = 0.12 + 5.18 * h;
    const whorl = Math.sin(y * 19 + 1.3 * sin(5 * a + y) + 0.5 * cos(a * 13));
    const R =
      1.89 *
      (1 - h) ** 0.91 *
      (0.92 + 0.064 * whorl) *
      Math.sqrt(0.12 + 0.88 * r());
    dot(
      R * sin(a),
      y,
      R * cos(a),
      (0.07 + 0.34 * r() ** 2) * (0.8 + 0.22 * whorl),
      0.011 + 0.011 * r(),
      5,
    );
  }
  for (let i = 0; i < 102; i++) {
    const h = 1 - Math.sqrt(1 - (i + 0.5) / 105),
      a = i * 2.39996 + 0.18 * r();
    const R = 1.86 * (1 - h) ** 0.91 * (0.94 + 0.09 * r());
    dot(
      R * sin(a),
      0.37 + 4.93 * h,
      R * cos(a),
      1,
      0.072 + 0.091 * r(),
      6 + (i % 3),
    );
  }
  for (let i = 0; i < 4900; i++) {
    const v = r(),
      a = tau * (5.4 * v + 0.12),
      R = 2.025 * (1 - v) ** 0.91 + 0.044;
    dot(
      R * sin(a) + 0.04 * (r() - 0.5),
      0.21 + 5.05 * v + 0.047 * (r() - 0.5),
      R * cos(a),
      0.42 + r(),
      i % 11 ? 0.019 : 0.059,
      9,
    );
  }
  const g = new T.BufferGeometry();
  for (const [name, arr, n] of [
    ["position", xyz, 3],
    ["spec", params, 4],
    ["orbit", orbit, 3],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(arr, n));
  const uniforms = {
    phase: { value: 0 },
    focus: { value: 0 },
    spread: { value: 0 },
    exposure: { value: 1 },
    res: { value: 900 },
  };
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
 attribute vec4 spec;attribute vec3 orbit;
 uniform float phase,focus,spread,res,exposure;
 varying vec3 colorV;varying float flare,kind;
 void main(){
 float s=spec.x;
 float k=smoothstep(.0,.76,spread-.23*s);
 vec3 p=mix(position,orbit,k);
 float a=k*(s*1.2+phase*3.)+sin(k*3.14159)*(3.*s+position.y*.52);
 p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
 p+=sin(k*3.14159)*vec3(sin(s*975.),cos(s*563.),sin(s*813.))*pow(s,3.)*2.;
 float t=phase*4.13802852;
 float dt=t-6.18-.065*s;
 float fly=(1.-pow(1.-clamp(dt/(.28+.52*s),0.,1.),3.))*(1.-smoothstep(13.42,15.7,t-.32*s));
 float released=fly*(1.-step(8.5,spec.w))*(1.-step(.947,s)*step(spec.w,5.));
 #ifdef CANOPY
 float restore=smoothstep(6.65,7.72,t+.33*(1.-position.y/5.5));
 float strength=mix(.75,1.,smoothstep(13.42,15.7,t));
 float canopy=restore*strength*smoothstep(.0,.28,released);
 fly=0.;
 released=0.;
 #endif
 if(released>0.){
 float lon=orbit.x*23.+t*(.24+.25*s);
 float r=pow(fract(orbit.y*34.),.45);
 float h=fract(orbit.z*19.)*2.-1.;
 vec3 end=vec3(5.6*r*cos(lon),2.6+h*(3.35+.8*s),4.2*r*sin(lon));
 p=mix(p,end,released);
 }
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 float depth=smoothstep(-1.6,1.8,(modelMatrix*vec4(p,1.)).z);
 float flash=pow(.5+.5*cos(phase*(4.+floor(7.*s))+s*350.),9.);
 float band=exp(-pow(abs(position.y-focus)*4.,2.));
 float rose=smoothstep(2.14,2.83,phase)*(1.-smoothstep(5.8,6.28,phase));
 float base=(spec.w<1.5?.68:.56)*(.079+.921*smoothstep(0.,1.58,5.35-position.y));
 kind=spec.w;
 vec3 c=mix(vec3(.024,.53,.275),vec3(.12,.86,.47),step(.5,spec.w));
 if(kind>1.5)c=mix(vec3(.97,.58,.20),vec3(1.,.95,.80),s);
 if(kind>3.5)c=mix(vec3(.045,.50,.28),vec3(.24,.84,.53),s);
 if(kind==5.)c=mix(vec3(.004,.34,.14),vec3(.016,.74,.31),s);
 if(kind==9.)c=vec3(1.,.63,.21);
 if(kind<1.5)base*=.88+.23*sin(14.*position.y+1.7*sin(position.x*2.2+position.z));
 c=mix(c,vec3(.27,.59,.94),.13*(1.-depth));
 c=mix(c,vec3(1.,.91,.63),band*.17);
  float ratio=res*spec.z/max(.1,-mv.z);
 flare=step(2.5,spec.w)*(1.-step(3.5,spec.w));
 gl_PointSize=clamp(ratio*(1.+flash*.24+1.5*flare),1.,86.);
 colorV=exposure*c*spec.y*base*(.12+depth*.88)*(.74+flash*1.83+band*.65)*min(1.,ratio*ratio)*mix(1.,.22,k);
 if(kind>5.5&&kind<8.5){
 gl_PointSize=clamp(ratio*(1.-.92*k),1.,65.);
 colorV=(kind==6.?vec3(.9,.012,.045):kind==7.?vec3(1.,.51,.062):vec3(.59,.86,1.))*smoothstep(.46,.93,depth)*exposure*(1.-k);
 }
 if(kind==9.){
 colorV=mix(colorV,vec3(1.,.82,.55)*(.55+.87*depth)*spec.y*(.75+flash),fly);
 gl_PointSize*=1.+.32*fly;
 }else{
 colorV*=mix(1.,.029+.33*step(.962,s),fly);
 gl_PointSize*=1.-.39*fly;
 }
 #ifdef CANOPY
 colorV*=canopy;
 #endif
 }`,
    fragmentShader: `
 varying vec3 colorV; varying float flare,kind;
 void main(){
 vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;
 if(kind>5.5&&kind<8.5){
 vec3 n=vec3(p,sqrt(1.-d));
 float sun=max(0.,dot(n,normalize(vec3(-.48,-.62,.69))));
 float edge=pow(d,5.);
 vec3 gem=colorV*(.22+.83*sun+.48*edge+.39*exp(-90.*pow(abs(p.y-.43),2.)));
 gem+=length(colorV)*vec3(1.,.92,.78)*(2.3*pow(sun,54.)+.4*edge);
 gl_FragColor=vec4(gem*(1.-smoothstep(.89,1.,d)),1.);return;}
 float dotLight=exp(-4.7*d)+.11*exp(-1.9*d);
 float star=exp(-80.*d)+.045*exp(-7.*d)+.37*exp(-75.*min(abs(p.x),abs(p.y))-3.*sqrt(d));
 gl_FragColor=vec4(colorV*mix(dotLight,star,flare)*(1.-smoothstep(.75,1.,d)),1.);
 }`,
  });
  const tree = new T.Points(g, mat);
  tree.frustumCulled = false;
  // Share geometry and clocks. Only the moving branch particles need a stationary counterpart.
  const foliage = mat.clone();
  foliage.defines = { CANOPY: 1 };
  foliage.uniforms = uniforms;
  const canopy = new T.Points(g, foliage);
  canopy.frustumCulled = false;
  parent.add(tree, canopy);
  const vp = new T.Vector4();
  tree.onBeforeRender = (renderer) =>
    (uniforms.res.value = renderer.getCurrentViewport(vp).w * 1.34);
  return (t, k) => {
    canopy.visible = t > 6.3 && t < 16.03;
    uniforms.phase.value = (t * tau) / 26;
    uniforms.focus.value = ((t + 2) % 8.6666667) * 0.89 - 1.1;
    uniforms.spread.value = k;
    const smooth = T.MathUtils.smoothstep;
    uniforms.exposure.value =
      1 - 0.53 * (smooth(t, 11.65, 13.4) - smooth(t, 18.75, 19.95));
  };
}
function night(scene) {
  const phase = { value: 0 },
    fold = { value: 0 };
  const mat = new T.ShaderMaterial({
    uniforms: { phase, fold },
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:
      nebula +
      `
 uniform float phase,fold;
 varying vec2 v;
 void main(){
 vec2 p=v-.5;
 vec3 c=nebula(v,phase,fold);
 float ridge=p.y-.14-.075*sin(p.x*9.+phase*.6)-.03*sin(p.x*16.-phase);
 float curtain=exp(-abs(ridge)*24.)*(.53+.32*sin(p.x*10.+phase)+.15*cos(p.x*61.));
 c+=vec3(.002,.074,.19)*curtain*(.35+.65*smoothstep(.06,.36,abs(p.x)));
 c+=vec3(.001,.013,.043)*exp(-dot(p,p)*16.);
 gl_FragColor=vec4(c,1.);
 }`,
  });
  const sky = new T.Mesh(new T.PlaneGeometry(2, 2), mat);
  sky.frustumCulled = false;
  sky.renderOrder = -100;
  scene.add(sky);
  return (a, k) => {
    phase.value = a;
    fold.value = k;
  };
}
export function solstice(scene, camera) {
  scene.add(camera);
  const weave = comets(scene);
  const horizon = night(scene),
    shards = prisms(T, camera);
  const fir = new T.Group(),
    trim = new T.Group();
  scene.add(fir);
  fir.add(trim);
  const signature = flourish(T, fir);
  const trails = orbitLight(T, fir),
    tick = frost(fir),
    crown = diadem(T, trim),
    branches = new T.Group(),
    silk = filigree(T, branches),
    water = lake(T, scene);
  trim.add(branches);
  const ease = T.MathUtils.smoothstep;
  const star = wishFlight(T, scene),
    waterLight = shimmer(T, scene),
    inscription = starWriting();
  const tip = new T.Vector3();
  const origin = { x: 0, y: 0 };
  return (t, { yaw, pitch, zoom, greeting }) => {
    const a = (t * tau) / 26,
      { u: k, dive, close } = flight(t);
    horizon(a, k);
    shards(11.08 + t * 0.67, dive);

    const slim = camera.aspect < 1.21;
    const view =
      (7.23 -
        0.14 * sin(2 * a) -
        (slim ? -0.24 : 0.84) * k -
        3.06 * dive +
        (slim ? 0.85 : 0.63) * close) *
      Math.max(1, (0.701 + 0.033 * k) / camera.aspect);
    // Leave water below the tree and progressively settle user zoom for the hand-off.
    const calm = ease(t, 11.6, 13.35) - ease(t, 18.25, 19.95);
    const settle = ease(t, 15.1, 16.4) * (1 - ease(t, 25.1, 26));
    const d =
      view * 1.338 * (1 + 0.045 * calm) * T.MathUtils.lerp(zoom, 1, settle);
    const tilt = Math.min(
      1.43,
      0.048 + pitch * (1 - settle) + 0.083 * calm + 0.045 * sin(a) + 1.02 * k,
    );
    camera.position.set(
      0,
      2.64 - 0.17 * calm + 0.22 * close + d * sin(tilt),
      d * cos(tilt),
    );
    camera.lookAt(0, 2.64 - 0.17 * calm + 0.22 * close, 0);
    camera.setViewOffset(
      innerWidth,
      innerHeight,
      slim ? 0 : innerWidth * 0.17 * close,
      slim ? -innerHeight * 0.102 * close : 0,
      innerWidth,
      innerHeight,
    );
    fir.rotation.y = a + yaw;
    tick(t, k);
    weave(t, camera.aspect);
    trails(11.08 + t * 0.67, ease(k, 0.25, 0.91));
    const fold = ease(k, 0, 0.53);
    trim.position.y = 2.6 * fold;
    trim.scale.setScalar(1 - fold);
    trim.visible = fold < 0.999;

    crown(t);
    signature(t);
    const branchLight =
      t < 6.28 ? 1 : ease(t, 6.6, 7.72) * (0.75 + 0.25 * ease(t, 13.42, 15.7));
    branches.visible = branchLight > 0;
    silk(t, branchLight);
    water(t, k);
    waterLight(t);
    star(t);
    camera.updateMatrixWorld();
    tip.set(0, 5.45, 0).project(camera);
    origin.x = (tip.x + 1) * 0.5 * innerWidth;
    origin.y = (1 - tip.y) * 0.5 * innerHeight;
    inscription(t, origin, slim, greeting);
  };
}
