import * as T from "three";
// Screen-space near flakes complement the world-space distant snow.
export function flurries(camera) {
  const g = new T.BufferGeometry(),
    a = new Float32Array(440 * 3);
  for (let i = 0; i < a.length; i++) a[i] = Math.random();
  g.setAttribute("position", new T.BufferAttribute(a, 3));
  const uniforms = { t: { value: 0 }, scale: { value: 1 } };
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
 uniform float t,scale; varying float opacity;
 void main(){float z=pow(position.z,3.);float w=position.y*49.;
 float a=t*6.2831853/26.;float y=fract(position.y-t*(1.+floor(2.99*z))/26.);
 float x=fract(position.x+.018*sin(w+a*6.)+.045*sin(a)+.024*z*sin(a*3.+w));
 gl_Position=vec4(vec2(x,y)*2.-1.,0.,1.);
 gl_PointSize=(1.6+4.8*z)*scale;
 opacity=(.16+.31*z)*smoothstep(0.,.17,y)*(.8+.2*sin(w+a*7.));}`,
    fragmentShader: `varying float opacity;void main(){vec2 d=gl_PointCoord-.5;gl_FragColor=vec4(.85,.92,1.,opacity*exp(-13.*dot(d,d)));}`,
  });
  const points = new T.Points(g, mat);
  points.frustumCulled = false;
  points.renderOrder = 25;
  camera.add(points);
  return (t) => {
    uniforms.t.value = t;
    uniforms.scale.value = Math.min(1.45, innerHeight / 760);
  };
}
