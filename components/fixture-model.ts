import * as THREE from "three";

type Marker = HTMLSpanElement | null;
const positions = [-3.45, -2.07, -0.69, 0.69, 2.07, 3.45];
const holeRadius = 0.43;
const plateTop = 0.33;
const mix = THREE.MathUtils.lerp;

function roundedPlate(width: number, depth: number, radius: number) {
  const x = width / 2;
  const y = depth / 2;
  const outline = new THREE.Shape();
  outline.moveTo(-x + radius, -y);
  outline.lineTo(x - radius, -y);
  outline.quadraticCurveTo(x, -y, x, -y + radius);
  outline.lineTo(x, y - radius);
  outline.quadraticCurveTo(x, y, x - radius, y);
  outline.lineTo(-x + radius, y);
  outline.quadraticCurveTo(-x, y, -x, y - radius);
  outline.lineTo(-x, -y + radius);
  outline.quadraticCurveTo(-x, -y, -x + radius, -y);
  return outline;
}

function plateGeometry(width: number, length: number, depth: number, holes = false) {
  const outline = roundedPlate(width, length, 0.22);
  if (holes) {
    for (const x of positions) {
      const bore = new THREE.Path();
      bore.absarc(x, 0, holeRadius, 0, Math.PI * 2, true);
      outline.holes.push(bore);
    }
  }
  const geometry = new THREE.ExtrudeGeometry(outline, {
    depth, bevelEnabled: true, bevelSegments: 3, bevelThickness: 0.055, bevelSize: 0.055, curveSegments: 20,
  });
  geometry.rotateX(-Math.PI / 2);
  const uv = geometry.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 8.8, uv.getY(i) / 2.2);
  return geometry;
}

function machinedTexture() {
  const width = 256;
  const data = new Uint8Array(width * width * 4);
  let seed = 104;
  function noise() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let y = 0; y < width; y++) {
    const grain = Math.floor(127 + (noise() - 0.5) * 74 + Math.sin(y * 0.31) * 13);
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      const shade = grain + (noise() - 0.5) * 12;
      data[index] = shade;
      data[index + 1] = shade;
      data[index + 2] = shade;
      data[index + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, width, width);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color("#444135");
  const rig = new THREE.PMREMGenerator(renderer);
  const panelGeometry = new THREE.PlaneGeometry(1, 1);
  const panels = [
    { center: [-4, 8, 1], size: [14, 4], color: "#fff1d0", power: 6 },
    { center: [0, 4, -6], size: [15, 2.3], color: "#e9eed9", power: 3.5 },
    { center: [0, 1.8, 8], size: [13, 1.8], color: "#fff4e6", power: 2.8 },
    { center: [6, 3, 2], size: [3, 7], color: "#dd9f5c", power: 4.8 },
    { center: [-8, 2, -2], size: [4, 6], color: "#f7ebdc", power: 4.0 },
  ];
  for (const { center, size, color, power } of panels) {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide });
    const panel = new THREE.Mesh(panelGeometry, material);
    panel.position.set(center[0], center[1], center[2]);
    panel.scale.set(size[0], size[1], 1);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  }
  const environment = rig.fromScene(room, 0.025);
  panelGeometry.dispose();
  for (const panel of room.children) (panel as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>).material.dispose();
  rig.dispose();
  return environment;
}

function bushGeometry() {
  const profile = [
    [0.29, -0.15], [0.33, -0.19], [0.37, -0.19], [0.40, -0.13], [0.40, 0.16],
    [0.46, 0.20], [0.47, 0.26], [0.44, 0.30], [0.34, 0.30], [0.29, 0.24], [0.29, -0.15],
  ];
  return new THREE.LatheGeometry(profile.map(([radius, y]) => new THREE.Vector2(radius, y)), 36);
}

function shadowMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { strength: { value: 0.88 } },
    vertexShader: `varying vec2 uvShadow;
      void main() { uvShadow = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 uvShadow; uniform float strength;
      void main() {
        vec2 q = (uvShadow - .5) * 2.;
        float s = exp(-dot(q * vec2(1.38, 1.72), q * vec2(1.38, 1.72)) * 2.7);
        float fade = (1. - smoothstep(.7, 1., abs(q.x))) * (1. - smoothstep(.68, 1., abs(q.y)));
        gl_FragColor = vec4(.025, .02, .013, s * fade * strength);
      }`,
  });
}

export function createFixture(canvas: HTMLCanvasElement, markers: Marker[], onLost: () => void) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 55);
  const environment = studioEnvironment(renderer);
  const grain = machinedTexture();
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.09;
  renderer.setClearColor(0x000000, 0);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.94;
  scene.add(new THREE.HemisphereLight("#ffecd0", "#333024", 1.3));

  const satin = new THREE.MeshStandardMaterial({ color: "#a19b8e", metalness: 0.83, roughness: 0.49, roughnessMap: grain, bumpMap: grain, bumpScale: 0.012 });
  const flank = new THREE.MeshStandardMaterial({ color: "#746d5f", metalness: 0.86, roughness: 0.34 });
  const base = new THREE.MeshStandardMaterial({ color: "#454539", metalness: 0.74, roughness: 0.36 });
  const polished = new THREE.MeshStandardMaterial({ color: "#c3b69b", metalness: 0.89, roughness: 0.22 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: "#373328", metalness: 0.5, roughness: 0.55 });
  const locator = new THREE.MeshStandardMaterial({ color: "#a96f37", metalness: 0.78, roughness: 0.27 });
  const amber = new THREE.MeshBasicMaterial({ color: "#ffc568", transparent: true, depthWrite: false, toneMapped: false });
  const coral = new THREE.MeshBasicMaterial({ color: "#f49874", transparent: true, depthWrite: false, toneMapped: false });
  const unmarked = new THREE.MeshBasicMaterial({ color: "#e1cfa2", transparent: true, depthWrite: false, opacity: 0.65, toneMapped: false });
  const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
    const part = new THREE.Mesh(geometry, material);
    part.position.set(x, y, z);
    parent.add(part);
    return part;
  };

  const fixture = new THREE.Group();
  scene.add(fixture);
  mesh(plateGeometry(8.93, 2.32, 0.12), base, fixture, 0, -0.44);
  mesh(plateGeometry(8.41, 1.8, 0.10), darkSteel, fixture, 0, -0.26);
  const upper = mesh(plateGeometry(8.45, 2.0, plateTop, true), [satin, flank], fixture);
  const shadow = shadowMaterial();
  mesh(new THREE.PlaneGeometry(12.4, 5.2).rotateX(-Math.PI / 2), shadow, fixture, 0, -0.54);
  const fastener = new THREE.CylinderGeometry(0.105, 0.12, 0.045, 12);
  const hex = new THREE.CylinderGeometry(0.047, 0.047, 0.005, 6);
  const dowel = new THREE.CylinderGeometry(0.091, 0.13, 0.49, 20);
  const bushing = bushGeometry();
  const boreFloor = new THREE.CylinderGeometry(0.305, 0.305, 0.055, 30);
  const ring = new THREE.TorusGeometry(0.352, 0.014, 6, 44).rotateX(-Math.PI / 2);
  const ringFine = new THREE.TorusGeometry(0.52, 0.012, 5, 52).rotateX(-Math.PI / 2);
  const gapRing = new THREE.TorusGeometry(0.50, 0.023, 8, 48, Math.PI * 0.35).rotateX(-Math.PI / 2);
  const ringGlow = new THREE.RingGeometry(0.363, 0.415, 44).rotateX(-Math.PI / 2);
  const reticle = new THREE.Group();
  fixture.add(reticle);
  const standoffs = new THREE.Group();
  fixture.add(standoffs);
  const bushings = new THREE.Group();
  fixture.add(bushings);

  for (const x of [-3.75, 3.75]) {
    for (const z of [-0.75, 0.75]) {
      mesh(dowel, locator, standoffs, x, -0.12, z);
      mesh(fastener, polished, upper, x, plateTop + 0.064, z);
      mesh(hex, darkSteel, upper, x, plateTop + 0.09, z);
    }
  }
  const score = new THREE.BoxGeometry(0.013, 0.003, 0.095);
  for (let i = 0; i <= 38; i++) {
    const mark = mesh(score, flank, upper, (i - 19) * 0.20, plateTop + 0.005, 0.793);
    mark.scale.z = i % 5 === 0 ? 2.3 : 1;
  }
  const sleeves = positions.map(x => mesh(bushing, polished, bushings, x, plateTop - 0.21));
  for (const x of positions) mesh(boreFloor, darkSteel, fixture, x, -0.13);
  for (const index of [0, 1, 2, 5]) mesh(ring, unmarked, reticle, positions[index], plateTop + 0.135);

  const merged = mesh(ringFine, amber, reticle, positions[3], plateTop + 0.14);
  const linked = [-0.19, 0.19].map(offset => mesh(ring, amber, fixture, positions[3] + offset, plateTop + 0.14));
  const linkMaterial = new THREE.LineDashedMaterial({ color: "#ffd186", dashSize: 0.075, gapSize: 0.063, transparent: true, depthWrite: false, toneMapped: false });
  const linkGuides = linked.map(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(9), 3));
    geometry.setAttribute("lineDistance", new THREE.BufferAttribute(new Float32Array(3), 1));
    const line = new THREE.Line(geometry, linkMaterial);
    line.frustumCulled = false;
    fixture.add(line);
    return line;
  });
  const glow = mesh(ringGlow, new THREE.MeshBasicMaterial({ color: "#ffc568", transparent: true, opacity: 0.11, depthWrite: false }), reticle, positions[3], plateTop + 0.137);
  for (let i = 0; i < 4; i++) {
    const segment = mesh(gapRing, coral, reticle, positions[4], plateTop + 0.14);
    segment.rotation.y = i * Math.PI / 2;
  }
  const projection = new THREE.Vector3();
  const target = new THREE.Vector3();
  const materials = new Set<THREE.Material>();
  const geometries = new Set<THREE.BufferGeometry>();
  scene.traverse(object => {
    if (!(object instanceof THREE.Mesh) && !(object instanceof THREE.Line)) return;
    geometries.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
  });
  let width = 0;
  let height = 0;
  let frame = 0;
  let progress = 0;
  let visible = true;
  function render() {
    frame = 0;
    const nextWidth = canvas.clientWidth;
    const nextHeight = canvas.clientHeight;
    if (!visible || !nextWidth || !nextHeight) return;
    if (width !== nextWidth || height !== nextHeight) {
      width = nextWidth;
      height = nextHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio, width < 560 ? 1.25 : 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    const lift = THREE.MathUtils.smoothstep(progress, 0, 0.49) * (1 - THREE.MathUtils.smoothstep(progress, 0.61, 0.94));
    const verdict = THREE.MathUtils.smoothstep(progress, 0.49, 0.98);
    const alignment = THREE.MathUtils.smoothstep(progress, 0.14, 0.48);
    upper.position.y = lift * 0.78;
    standoffs.position.y = lift * 0.18;
    sleeves.forEach((sleeve, i) => { sleeve.position.y = plateTop - 0.21 + lift * (1.14 + i * 0.026); });
    reticle.position.y = upper.position.y;
    reticle.visible = progress > 0.13;
    unmarked.opacity = alignment * 0.66;
    amber.opacity = alignment * 0.94;
    coral.opacity = verdict * 0.99;
    glow.visible = verdict > 0.65;
    merged.visible = verdict > 0.69;
    linkMaterial.opacity = alignment * (1 - verdict) * 0.72;
    for (const [i, record] of linked.entries()) {
      const direction = i * 2 - 1;
      record.visible = progress > 0.12;
      record.position.x = positions[3] + direction * (1 - verdict) * 0.44;
      record.position.y = plateTop + 0.136 + lift * (1.83 + i * 0.35) + (1 - verdict) * 0.35 + i * 0.04;
      record.position.z = direction * (1 - verdict) * 0.3;
      record.scale.setScalar(mix(1, i === 0 ? 0.91 : 1.14, verdict));

      const guide = linkGuides[i];
      guide.visible = linkMaterial.opacity > 0.04;
      if (guide.visible) {
        const points = guide.geometry.getAttribute("position");
        const distances = guide.geometry.getAttribute("lineDistance");
        const landing = sleeves[3].position.y + 0.32;
        const elbow = mix(record.position.y, landing, 0.63);
        points.setXYZ(0, record.position.x, record.position.y - 0.075, record.position.z);
        points.setXYZ(1, record.position.x, elbow, record.position.z);
        points.setXYZ(2, positions[3], landing, 0);
        const firstSegment = Math.abs(record.position.y - 0.075 - elbow);
        distances.setX(1, firstSegment);
        distances.setX(2, firstSegment + Math.hypot(record.position.x - positions[3], elbow - landing, record.position.z));
        points.needsUpdate = true;
        distances.needsUpdate = true;
      }
    }
    shadow.uniforms.strength.value = mix(0.88, 0.64, lift);

    const arrival = THREE.MathUtils.smoothstep(progress, 0, 0.52);
    const inspect = THREE.MathUtils.smoothstep(progress, 0.56, 1);
    const angle = mix(mix(-0.64, -0.37, arrival), 0.31, inspect);
    const pitch = mix(mix(0.44, 0.67, arrival), 0.91, inspect);
    const fit = Math.max(1, 1.50 / camera.aspect);
    const distance = mix(mix(11.35, 11.85, arrival), 10.75, inspect) * fit;
    target.set(inspect * 0.36, mix(mix(0.08, 0.78, arrival), 0.27, inspect), 0);
    camera.position.set(target.x + Math.sin(angle) * Math.cos(pitch) * distance, target.y + Math.sin(pitch) * distance, Math.cos(angle) * Math.cos(pitch) * distance);
    camera.lookAt(target);
    renderer.render(scene, camera);

    const projected = (label: Marker, x: number, y: number, z: number) => {
      if (!label) return;
      projection.set(x, y, z).project(camera);
      label.style.left = `${(projection.x + 1) * 50}%`;
      label.style.top = `${(1 - projection.y) * 50}%`;
    };
    positions.forEach((x, i) => projected(markers[i], x, plateTop + 0.025 + upper.position.y, 0.64));
    projected(markers[6], linked[0].position.x, linked[0].position.y, 0);
    projected(markers[7], linked[1].position.x, linked[1].position.y, -0.26);
    projected(markers[8], positions[4], plateTop + 0.38, -0.20);
  }
  const queue = () => { if (visible && !frame) frame = requestAnimationFrame(render); };
  const resize = new ResizeObserver(queue);
  resize.observe(canvas);
  function contextLost(event: Event) {
    event.preventDefault();
    onLost();
  }
  canvas.addEventListener("webglcontextlost", contextLost);
  return {
    set(progressValue: number) { progress = progressValue; queue(); },
    show(next: boolean) { visible = next; if (next) queue(); },
    dispose() {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", contextLost);
      resize.disconnect();
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      grain.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
