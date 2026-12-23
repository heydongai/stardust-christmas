import * as T from "three";

function printPhoto(img) {
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 576;
  const ctx = canvas.getContext("2d"),
    s = Math.min(694 / img.width, 550 / img.height);
  ctx.fillStyle = "#ffebce";
  ctx.fillRect(0, 0, 720, 576);
  ctx.save();
  ctx.beginPath();
  ctx.rect(9, 9, 702, 558);
  ctx.clip();
  const cover = Math.max(720 / img.width, 576 / img.height) * 1.2;
  ctx.filter = "blur(22px) brightness(.56)";
  ctx.drawImage(
    img,
    (720 - img.width * cover) / 2,
    (576 - img.height * cover) / 2,
    img.width * cover,
    img.height * cover,
  );
  ctx.restore();
  ctx.drawImage(
    img,
    (720 - img.width * s) / 2,
    (576 - img.height * s) / 2,
    img.width * s,
    img.height * s,
  );
  return canvas;
}
function selected(x, y, cards, camera, T) {
  if (!Array.isArray(cards) || !camera || !T) return -1;
  const raycaster = new T.Raycaster();
  raycaster.setFromCamera(new T.Vector2(x, y), camera);
  const hits = raycaster.intersectObjects(cards, false);
  for (const hit of hits) {
    const idx = cards.indexOf(hit.object);
    if (idx < 0) continue;
    if (hit.object.visible && hit.object.material.opacity > 0.25) return idx;
  }
  return -1;
}
async function loadAlbum(files) {
  const out = [];
  const MAX = 1280;

  for (const file of Array.from(files || []).slice(0, 12)) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const i = new Image();
        i.onload = () =>
          i.naturalWidth ? resolve(i) : reject(new Error("empty image"));
        i.onerror = reject;
        i.src = url;
      });
      const scale = Math.min(
        1,
        MAX / Math.max(img.naturalWidth, img.naturalHeight),
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      out.push(canvas);
    } catch {
      /* 解码失败，跳过 */
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  return out;
}

export function album(scene, camera) {
  const cards = [],
    geo = new T.PlaneGeometry(1.36, 1.09);
  let enabled = true,
    images = [],
    seq = 0;
  // The fir uses additive blending. Fade the far side within its silhouette.
  const smooth = T.MathUtils.smoothstep,
    tau = Math.PI * 2;
  const orbit = new T.Group();
  scene.add(orbit);
  function place(p, a, rx) {
    return p.set(
      rx * Math.sin(a),
      2.52 - 0.96 * Math.cos(a) + 0.48 * Math.sin(a),
      2.48 * Math.cos(a),
    );
  }
  const trailGeo = new T.BufferGeometry(),
    coords = new Float32Array(480 * 3);
  trailGeo.setAttribute("position", new T.BufferAttribute(coords, 3));
  const thread = new T.Points(
    trailGeo,
    new T.PointsMaterial({
      color: 0xffcca2,
      size: 0.021,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  thread.frustumCulled = false;
  orbit.add(thread);
  let previousRadius = 0;
  const field = new T.BufferGeometry(),
    points = [];
  for (let i = 0; i < 1900; i++)
    points.push(Math.random() - 0.5, Math.random() - 0.5, Math.random());
  field.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  function flecks(card, tex) {
    const progress = { value: 0 };
    const mat = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { progress, tex: { value: tex } },
      vertexShader: `
   uniform float progress; varying vec2 coord;varying float v;
   void main(){coord=position.xy+.5;float p=progress;
   vec2 a=position.xy;float k=position.z;
   v=sin(3.14159*p)*(.028+.08*k)+.018*pow(k,4.)*p;
   a+=vec2(.29*cos(80.*k),.41*k)*pow(1.-p,1.3);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(a*vec2(1.36,1.09),.012+k*k*(.024+.36*(1.-p)),1.);
   gl_PointSize=.8+k*.75;}`,
      fragmentShader: `uniform sampler2D tex;varying vec2 coord;varying float v;void main(){gl_FragColor=vec4(texture2D(tex,coord).rgb+.35*vec3(1.,.68,.29),v);}`,
    });
    card.add(new T.Points(field, mat));
    card.material.onBeforeCompile = (s) => {
      s.uniforms.progress = progress;
      s.fragmentShader =
        "uniform float progress;\n" +
        s.fragmentShader.replace(
          "#include <map_fragment>",
          `
     #include <map_fragment>
     vec2 q=abs(vMapUv-.5)-vec2(.45,.43);
     float edge=.05-length(max(q,0.))-min(0.,max(q.x,q.y));
     float hash=fract(sin(dot(floor(vMapUv*150.),vec2(12.98,43.13)))*43758.);
     diffuseColor.a*=smoothstep(0.,.063,edge+.012*hash)*smoothstep(.0,.18,progress-hash*.44-.36*vMapUv.y);
     diffuseColor.rgb+=vec3(.155,.083,.036)*exp(-abs(edge-.024)*128.);
    `,
        );
    };
  }
  function set(list) {
    seq++;
    images = list;
    enabled = true;
    for (const c of cards) {
      c.removeFromParent();
      c.children[0].material.dispose();
      c.material.map.dispose();
      c.material.dispose();
    }
    cards.length = 0;
    for (const img of list) {
      const map = new T.CanvasTexture(printPhoto(img));
      map.colorSpace = T.SRGBColorSpace;
      const c = new T.Mesh(
        geo,
        new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
      );
      flecks(c, map);
      orbit.add(c);
      cards.push(c);
    }
  }
  return {
    set,
    async load(files) {
      const id = ++seq;
      const list = await loadAlbum(files);
      if (!list.length || id !== seq) return false;
      set(list);
      return true;
    },
    toggle() {
      return (enabled = !enabled);
    },
    active: () =>
      enabled && cards.some((c) => c.visible && c.material.opacity > 0.25),
    pick: (x, y) =>
      selected(
        (2 * x) / innerWidth - 1,
        1 - (2 * y) / innerHeight,
        cards,
        camera,
        T,
      ),
    photo: (
      i = cards.findIndex((c) => c.visible && c.material.opacity > 0.25),
    ) => images[i],
    tick(t, yaw = 0) {
      const show = smooth(t, 5.25, 6.18) * (1 - smooth(t, 15.05, 16.05));
      orbit.visible = !!(enabled && cards.length && show);
      if (!orbit.visible) {
        for (const card of cards) card.visible = false;
        return;
      }
      const rx = Math.min(3.22, Math.max(1.78, camera.aspect * 3.49 - 0.6));
      if (rx !== previousRadius) {
        const p = new T.Vector3();
        for (let i = 0; i < 480; i++)
          place(p, tau * ((i / 480) * 0.82 - 0.41), rx).toArray(coords, i * 3);
        trailGeo.attributes.position.needsUpdate = true;
        previousRadius = rx;
      }
      thread.material.opacity = show * 0.37;
      const phase = ((t - 14) * tau) / 8.6 + yaw;
      cards.forEach((c, i) => {
        const a = phase + (i * tau) / cards.length,
          front = Math.cos(a);
        const reveal = show * smooth(front, -0.80, -0.56);
        const alpha = reveal * (0.62 + 0.38 * smooth(front, -0.48, 0.65));
        c.visible = alpha > 0.003;
        c.material.opacity = alpha;
        c.children[0].material.uniforms.progress.value = reveal;
        place(c.position, a, rx);
        c.quaternion.copy(camera.quaternion);
        c.rotateY(-0.36 * Math.sin(a));
        c.rotateZ(-0.105 * Math.sin(a) + 0.037 * Math.sin(2 * a + t));
        const size = Math.min(1.08, rx * 0.365, (rx * 3.22) / cards.length);
        c.scale.setScalar(
          size *
            (0.75 + 0.25 * smooth(front, -0.15, 1)) *
            (0.83 + 0.17 * reveal),
        );
        c.renderOrder = front > 0 ? 40 : -2;
        c.updateMatrixWorld();
      });
    },
  };
}
