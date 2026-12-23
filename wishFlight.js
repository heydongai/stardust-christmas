// A reflected spark breaks the water, then climbs two turns to the crown.
// Pure functions of the playhead keep the wake intact on pause and seek.
export function wishFlight(T, scene) {
  const group = new T.Group(),
    clock = { value: 0 };
  group.name = "wish-flight";
  scene.add(group);
  const shader = (vertexShader, fragmentShader) =>
    new T.ShaderMaterial({
      uniforms: { clock },
      vertexShader,
      fragmentShader,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
    });
  const path = `
    uniform float clock;
    vec3 flight(float t){
      float u=clamp((t-16.)/3.9,0.,1.);
      float k=u*(1.+u-u*u);
      float a=12.56637*k;
      float r=(1.33+.89*smoothstep(0.,.115,u))*pow(max(0.,1.-k),.88);
      float y=-.22+5.67*k+.52*sin(3.14159265*u)*exp(-4.*u);
      return vec3(sin(a)*r,y,cos(a)*r);
    }
    float fade(){return smoothstep(12.,13.8,clock)*(1.-smoothstep(19.9,20.34,clock));}
  `;
  const star = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    shader(
      path +
        `
    varying vec2 q; varying float power;
    void main(){
      float rise=smoothstep(15.95,16.21,clock);
      float pulse=exp(-pow(abs(clock-16.)*5.,2.))+exp(-pow(abs(clock-19.9)*6.,2.));
      float size=(.93+.06*sin(clock*5.)+.45*pulse)*(.68+.32*rise);
      vec4 p=modelViewMatrix*vec4(flight(clock),1.);
      p.xy+=position.xy*size*vec2(1.,mix(.58,1.13,rise));
      float a=.16*sin(clock*3.)+.12*rise;
      q=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*2.;
      q.x+=(1.-rise)*.044*sin(51.*q.y+clock*8.);
      power=fade()*(.56+.44*rise+.65*pulse);
      gl_Position=projectionMatrix*p;
    }`,
      `
    varying vec2 q; varying float power;
    void main(){
      vec2 p=abs(q); float r=length(q);
      float d=max(p.x,p.y)+3.9*min(p.x,p.y);
      float facet=(1.-smoothstep(.38,.42,d))*(.96+.45*sign(q.x*q.y)*sign(p.y-p.x));
      float rays=exp(-65.*min(p.x,p.y)-4.*r);
      float core=exp(-115.*r*r);
      vec3 light=vec3(1.,.56,.15)*(.73*exp(-9.*r*r)+.91*rays)
        +vec3(1.,.83,.61)*facet+vec3(2.8,2.3,2.5)*core;
      gl_FragColor=vec4(light,power*(1.-smoothstep(.8,1.,r)));
    }`,
    ),
  );
  star.frustumCulled = false;
  star.renderOrder = 11;
  group.add(star);
  // Three interwoven filaments, suspended dust and gravity-driven splash.
  const count = 3600,
    data = new Float32Array(count * 3);
  let seed = 1928;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let j = 0; j < count; j++) data.set([j, random(), random()], j * 3);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(data, 3));
  const glints = new T.Points(
    geo,
    shader(
      path +
        `
    varying vec3 color;
    void main(){
      float id=position.x, h=position.y, k=position.z;
      float a=6.283185*h, age=clock-16.;
      float gain=0.,size=.015+.04*k*k;
      vec3 p=flight(16.);
      if(id<2050.){
        bool spine=id<900.;
        float f=spine?floor(id/3.)/300.:h;
        float t=clock-f*(spine?.72:1.04);
        p=flight(t);
        float theta=spine?2.0944*mod(id,3.)+f*8.+clock*3.:k*56.;
        float w=spine?.046*f:.21*f*fract(k*321.);
        p+=vec3(cos(theta)*w,sin(theta)*w-(spine?0.:.22*f*f),w*sin(theta*2.));
        gain=smoothstep(16.,16.16,t)*pow(1.-f,1.32)*(spine?.55:.8*k);
        gain*=1.-smoothstep(19.82,19.96,t);
        if(spine)size=.031;
      }else if(id<2650.){
        float s=age-.13*fract(97.*k);
        float r=s*(.27+1.15*h);
        p+=vec3(cos(41.*a)*r,s*(.45+2.5*k-3.55*s),sin(41.*a)*r);
        gain=step(0.,s)*smoothstep(-.22,-.14,p.y)*(.25+.88*k);
      }else{
        float s=clock-(id<2990.?12.62:id<3300.?15.99:16.22);
        float r=.04+1.04*s+.035*k;
        p+=vec3(cos(a)*r,.006+.008*k,sin(a)*r);
        gain=smoothstep(0.,.16,s)*(1.-smoothstep(.2,1.54,s))*(.16+.47*k);
        size*=.83;
      }
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      if(gain<.001)gl_Position=vec4(2.,2.,2.,1.);
      gl_PointSize=clamp(size*1230./max(.1,-mv.z),1.3,12.);
      color=mix(vec3(1.,.51,.06),vec3(1.,.87,.74),k)*gain;
    }`,
      `
    varying vec3 color;
    void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(color,exp(-16.*dot(p,p)));}
  `,
    ),
  );
  glints.frustumCulled = false;
  glints.renderOrder = 10;
  group.add(glints);
  return (t) => {
    clock.value = t;
    group.visible = t >= 12 && t < 21;
  };
}
