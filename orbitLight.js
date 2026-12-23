// A sequenced, seekable rose orrery. All motion is evaluated from screen time.
export function orbitLight(T, parent) {
  const group = new T.Group();
  group.position.y = 2.64;
  group.visible = false;
  parent.add(group);
  const uniforms = {
    t: { value: 0 },
    open: { value: 0 },
    pulse: { value: 0 },
    px: { value: 1 },
  };
  const common = {
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  };
  function attach(obj) {
    obj.frustumCulled = false;
    group.add(obj);
  }
  const shared = `
    uniform float t, open, pulse, px;
    const float TAU=6.2831853;
    vec3 rose(float h) {return mix(vec3(.05,.68,.65),vec3(1.,.89,.64),h);}
    mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
  `;
  let seed = 287;
  const rand = () =>
    ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const data = [];
  for (let j = 0; j < 6; j++) {
    const n = j < 4 ? 2400 : 3000;
    for (let i = 0; i < n; i++) data.push(i / n, j, rand());
  }
  const rings = new T.BufferGeometry();
  rings.setAttribute("position", new T.Float32BufferAttribute(data, 3));
  attach(
    new T.Points(
      rings,
      new T.ShaderMaterial({
        ...common,
        vertexShader:
          shared +
          `
      varying vec3 c;
      void main(){
        float u=position.x,j=position.y,h=position.z;
        float inner=step(1.5,j)-step(3.5,j);
        float dust=step(3.5,j);
        float tail=exp(-u*9.);
        float a=t*(1.43-inner*2.65)+j*2.13-u*TAU;
        float r=2.42-.72*inner+.055*mod(j,2.)+.032*sin(a*3.+t);
        r+=dust*(h-.5)*.31;
        vec3 p=vec3(r*cos(a),.115*sin(2.*a+t)+dust*.12*cos(h*140.),r*sin(a));
        p.yz=spin(.21-inner*.59)*p.yz;
        p.xy=spin(-.19+.33*inner)*p.xy;
        p*=.52+.48*open;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        float hot=exp(-u*360.);
        float glint=pow(.5+.5*cos(h*134.+t*4.),20.);
        gl_PointSize=clamp(px*(1.95+.87*h+hot*9.+dust*glint*2.4),1.,20.);
        float gain=mix(.31+.88*tail+.16*pow(.5+.5*cos(5.*a+t),5.),.036+.33*glint,dust);
        c=rose(.16+.53*tail+.25*h)*open*open*(gain+hot*.7)*(1.-.38*inner);
      }`,
        fragmentShader: `varying vec3 c;void main(){vec2 q=gl_PointCoord-.5;gl_FragColor=vec4(c*exp(-16.*dot(q,q)),1.);}`,
      }),
    ),
  );
  // Faceted, double-ended shards. Their leading wave outruns the fine dust.
  const shards = new T.OctahedronGeometry(1, 0);
  const mesh = new T.InstancedMesh(
    shards,
    new T.ShaderMaterial({
      ...common,
      side: T.DoubleSide,
      forceSinglePass: true,
      vertexShader:
        shared +
        `
      attribute vec4 grain;
      varying vec3 c;
      void main(){
        float a=grain.x*TAU,h=grain.y,v=grain.z,s=grain.w;
        float spread=smoothstep(0.,1.,clamp((open-.24*h)*1.32,0.,1.));
        float phase=a+t*(.35+.75*h)+1.55*spread;
        float radius=(.31+2.12*sqrt(v))*spread;
        vec3 hub=vec3(radius*cos(phase),(.5-h)*1.54*spread,radius*sin(phase));
        vec3 p=position*vec3(.35,1.,.23)*(.014+.112*pow(s,4.))*spread;
        vec3 n=normal;
        float roll=t*(1.+h)+a;
        p.xy=spin(roll)*p.xy;n.xy=spin(roll)*n.xy;
        p.yz=spin(phase)*p.yz;n.yz=spin(phase)*n.yz;
        vec4 mv=modelViewMatrix*vec4(p+hub,1.);
        gl_Position=projectionMatrix*mv;
        float light=abs(dot(normalize(normalMatrix*n),normalize(vec3(-.45,.55,.74))));
        c=rose(.13+.68*light)*(.16+.48*light+.9*pow(light,12.))*spread*spread;
      }`,
      fragmentShader: `varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}`,
    }),
    340,
  );
  const grains = Float32Array.from({ length: mesh.count * 4 }, rand);
  shards.setAttribute("grain", new T.InstancedBufferAttribute(grains, 4));
  attach(mesh);
  // A small luminous diamond, four pointed diffraction spikes and a soft halo.
  attach(
    new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        ...common,
        vertexShader:
          shared +
          `
      varying vec2 q;
      void main(){
        q=position.xy;
        vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
        p.xy+=q*(1.35+.8*pulse);
        gl_Position=projectionMatrix*p;
      }`,
        fragmentShader:
          shared +
          `
      varying vec2 q;
      void main(){
        vec2 a=abs(q);
        float r=length(q);
        float gem=1.-smoothstep(.065,.073,a.x*1.52+a.y*.71);
        float halo=.62*exp(-6.3*r)+1.2*exp(-25.*r);
        float rays=exp(-100.*a.y-4.*a.x)+.76*exp(-154.*a.x-6.*a.y);
        vec2 d=abs(spin(.7854)*q);
        rays+=.28*exp(-112.*min(d.x,d.y)-7.*r);
        vec3 c=rose(.07)*halo+rose(.5)*rays+vec3(1.,.82,.95)*gem*2.;
        gl_FragColor=vec4(c*open*open*(.82+.63*pulse)*(1.-smoothstep(.7,1.,r)),1.);
      }`,
      }),
    ),
  );
  return (t, k) => {
    group.visible = k > 0;
    uniforms.open.value = k;
    uniforms.t.value = t;
    uniforms.pulse.value = Math.exp(-(((t - 9.6) / 0.28) ** 2));
    uniforms.px.value = Math.min(
      1.7,
      Math.max(0.85, (globalThis.innerHeight || 800) / 800),
    );
  };
}
