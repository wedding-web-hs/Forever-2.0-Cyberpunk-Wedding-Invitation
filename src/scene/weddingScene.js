import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import gsap from 'gsap';

const COLORS = {
  midnight: 0x08080f,
  indigo: 0x201442,
  violet: 0x8b5cf6,
  pink: 0xff4fcb,
  silver: 0xdde2f0,
};

function createHeartShape(scale = 1) {
  const s = new THREE.Shape();
  s.moveTo(0, 0.35 * scale);
  s.bezierCurveTo(0, 0.35 * scale, -0.1 * scale, 0.92 * scale, -0.68 * scale, 0.92 * scale);
  s.bezierCurveTo(-1.35 * scale, 0.92 * scale, -1.35 * scale, 0.1 * scale, -1.35 * scale, 0.1 * scale);
  s.bezierCurveTo(-1.35 * scale, -0.45 * scale, -0.82 * scale, -0.92 * scale, 0, -1.42 * scale);
  s.bezierCurveTo(0.82 * scale, -0.92 * scale, 1.35 * scale, -0.45 * scale, 1.35 * scale, 0.1 * scale);
  s.bezierCurveTo(1.35 * scale, 0.1 * scale, 1.35 * scale, 0.92 * scale, 0.68 * scale, 0.92 * scale);
  s.bezierCurveTo(0.1 * scale, 0.92 * scale, 0, 0.35 * scale, 0, 0.35 * scale);
  return s;
}

function createRoundedCardShape(w, h, r) {
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

function buildHologramRevealTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1360;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle holographic interior sheen
  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, 'rgba(32, 20, 66, 0.62)');
  bg.addColorStop(0.5, 'rgba(139, 92, 246, 0.16)');
  bg.addColorStop(1, 'rgba(255, 79, 203, 0.18)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Delicate holographic double frame
  ctx.strokeStyle = 'rgba(221, 226, 240, 0.42)';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

  ctx.strokeStyle = 'rgba(255, 79, 203, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(68, 68, canvas.width - 136, canvas.height - 136);

  // Corner tech ornaments
  const corners = [
    [48, 48, 1, 1],
    [canvas.width - 48, 48, -1, 1],
    [48, canvas.height - 48, 1, -1],
    [canvas.width - 48, canvas.height - 48, -1, -1],
  ];
  ctx.strokeStyle = '#FF4FCB';
  ctx.lineWidth = 4;
  corners.forEach(([x, y, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * 42);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * 42, y);
    ctx.stroke();
  });

  // Top label
  ctx.textAlign = 'center';
  ctx.fillStyle = '#DDE2F0';
  ctx.font = '600 24px "Space Mono", monospace';
  ctx.fillText('FOREVER 2.0  //  WEDDING TRANSMISSION', canvas.width / 2, 185);

  // Soft glowing halo behind monogram
  const halo = ctx.createRadialGradient(
    canvas.width / 2,
    560,
    20,
    canvas.width / 2,
    560,
    300
  );
  halo.addColorStop(0, 'rgba(255, 79, 203, 0.42)');
  halo.addColorStop(0.5, 'rgba(139, 92, 246, 0.24)');
  halo.addColorStop(1, 'rgba(8, 8, 15, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(100, 260, canvas.width - 200, 600);

  // Monogram ring
  ctx.beginPath();
  ctx.arc(canvas.width / 2, 560, 225, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(221, 226, 240, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(canvas.width / 2, 560, 205, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(139, 92, 246, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Couple initials A ♡ J
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = '#FF4FCB';
  ctx.shadowBlur = 28;
  ctx.font = '600 170px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('A   J', canvas.width / 2, 614);

  // Center holographic heart emblem
  ctx.fillStyle = '#FF4FCB';
  ctx.shadowColor = '#8B5CF6';
  ctx.shadowBlur = 20;
  ctx.font = '500 72px serif';
  ctx.fillText('♡', canvas.width / 2, 594);

  ctx.shadowBlur = 0;

  // Couple names
  ctx.fillStyle = '#DDE2F0';
  ctx.font = '600 44px "Syne", sans-serif';
  ctx.fillText('ARIA  &  JULIAN', canvas.width / 2, 915);

  ctx.fillStyle = 'rgba(221, 226, 240, 0.78)';
  ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Cordially Invite You to Celebrate Forever', canvas.width / 2, 985);

  // Divider
  const lineGrad = ctx.createLinearGradient(220, 0, canvas.width - 220, 0);
  lineGrad.addColorStop(0, 'rgba(139, 92, 246, 0)');
  lineGrad.addColorStop(0.5, '#FF4FCB');
  lineGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(220, 1055);
  ctx.lineTo(canvas.width - 220, 1055);
  ctx.stroke();

  ctx.fillStyle = '#DDE2F0';
  ctx.font = '500 28px "Space Mono", monospace';
  ctx.fillText('JUNE 19, 2027  •  5:30 PM', canvas.width / 2, 1135);

  ctx.fillStyle = 'rgba(221, 226, 240, 0.72)';
  ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('The Glass Pavilion  •  San Francisco', canvas.width / 2, 1195);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export class WeddingSceneController {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(COLORS.midnight);
    this.scene.fog = new THREE.FogExp2(0x0b0818, 0.042);

    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(46, this.width / this.height, 0.1, 120);
    this.camera.position.set(0, 0.35, 9.2);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.width, this.height),
      0.62,
      0.52,
      0.24
    );
    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.bloomPass);

    this.pointer = new THREE.Vector2(0, 0);
    this.smoothPointer = new THREE.Vector2(0, 0);
    this.scrollProgress = 0;
    this.mode = 'opening'; // 'opening' | 'main'
    this.clock = new THREE.Clock();
    this.rafId = null;
    this.openingTimeline = null;
    this.confettiBursts = [];

    this._buildEnvironmentReflections();
    this._buildLighting();
    this._buildNeonGridFloor();
    this._buildParticles();
    this._buildGlassPrismRings();
    this._build3DHeart();
    this._buildTwinLightTrails();
    this._buildOpeningHoloCard();

    this._bindEvents();
    this._animate();
  }

  _buildEnvironmentReflections() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0c081a);

    const panelGeom = new THREE.PlaneGeometry(10, 6);
    const p1 = new THREE.Mesh(
      panelGeom,
      new THREE.MeshBasicMaterial({ color: COLORS.violet, side: THREE.DoubleSide })
    );
    p1.position.set(-7, 4, -4);
    p1.lookAt(0, 0, 0);

    const p2 = new THREE.Mesh(
      panelGeom,
      new THREE.MeshBasicMaterial({ color: COLORS.pink, side: THREE.DoubleSide })
    );
    p2.position.set(7, 2, -4);
    p2.lookAt(0, 0, 0);

    const p3 = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 4),
      new THREE.MeshBasicMaterial({ color: COLORS.silver, side: THREE.DoubleSide })
    );
    p3.position.set(0, 8, 3);
    p3.lookAt(0, 0, 0);

    envScene.add(p1, p2, p3);
    this.scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();
  }

  _buildLighting() {
    const ambient = new THREE.AmbientLight(COLORS.silver, 0.45);
    this.scene.add(ambient);

    this.violetLight = new THREE.PointLight(COLORS.violet, 16, 26);
    this.violetLight.position.set(-4.5, 2.5, 4);
    this.scene.add(this.violetLight);

    this.pinkLight = new THREE.PointLight(COLORS.pink, 14, 26);
    this.pinkLight.position.set(4.5, -1.5, 4);
    this.scene.add(this.pinkLight);

    const rimLight = new THREE.DirectionalLight(COLORS.silver, 1.35);
    rimLight.position.set(0, 5, -6);
    this.scene.add(rimLight);
  }

  _buildNeonGridFloor() {
    const gridGeo = new THREE.PlaneGeometry(54, 54, 48, 48);
    this.gridUniforms = {
      uTime: { value: 0 },
      uViolet: { value: new THREE.Color(COLORS.violet) },
      uPink: { value: new THREE.Color(COLORS.pink) },
      uIndigo: { value: new THREE.Color(COLORS.indigo) },
    };

    const gridMat = new THREE.ShaderMaterial({
      uniforms: this.gridUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying float vDist;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float wave = sin(pos.x * 0.35 + uTime * 0.6) * cos(pos.y * 0.35 + uTime * 0.4) * 0.18;
          pos.z += wave;
          vDist = length(pos.xy);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uViolet;
        uniform vec3 uPink;
        uniform vec3 uIndigo;
        varying vec2 vUv;
        varying float vDist;
        void main() {
          vec2 grid = abs(fract(vUv * 36.0 - 0.5) - 0.5) / fwidth(vUv * 36.0);
          float line = min(grid.x, grid.y);
          float mask = 1.0 - min(line, 1.0);
          float radial = smoothstep(26.0, 2.5, vDist);
          float pulse = 0.5 + 0.5 * sin(vDist * 0.45 - uTime * 1.4);
          vec3 col = mix(uViolet, uPink, pulse);
          float alpha = mask * radial * 0.28 + radial * 0.03;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    this.gridMesh = new THREE.Mesh(gridGeo, gridMat);
    this.gridMesh.rotation.x = -Math.PI * 0.5;
    this.gridMesh.position.set(0, -3.4, -2);
    this.scene.add(this.gridMesh);
  }

  _buildParticles() {
    const count = 1350;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const colorMix = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 3;
      scales[i] = 0.6 + Math.random() * 2.2;
      phases[i] = Math.random() * Math.PI * 2;
      colorMix[i] = Math.random();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));

    this.particleUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: this.particleUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        uniform float uTime;
        uniform float uPixelRatio;
        uniform vec2 uMouse;
        uniform float uScroll;
        attribute float aScale;
        attribute float aPhase;
        attribute float aColorMix;
        varying float vColorMix;
        varying float vAlpha;
        void main() {
          vColorMix = aColorMix;
          vec3 pos = position;
          pos.y += mod(uTime * 0.24 + aPhase, 16.0) - 8.0;
          pos.y = mod(pos.y + 8.0, 16.0) - 8.0;
          pos.x += sin(uTime * 0.45 + aPhase) * 0.35 + uMouse.x * (0.4 * aScale);
          pos.y += uMouse.y * (0.25 * aScale);
          pos.z += sin(uScroll * 6.2831 + aPhase) * 0.7;

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPos;
          gl_PointSize = aScale * 24.0 * uPixelRatio * (1.0 / -mvPos.z);
          vAlpha = smoothstep(-22.0, -3.5, mvPos.z) * (0.48 + 0.52 * sin(uTime * 1.4 + aPhase));
        }
      `,
      fragmentShader: `
        varying float vColorMix;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float glow = pow(1.0 - d * 2.0, 2.2);
          vec3 c1 = vec3(0.545, 0.361, 0.965); // #8B5CF6
          vec3 c2 = vec3(1.000, 0.310, 0.796); // #FF4FCB
          vec3 c3 = vec3(0.867, 0.886, 0.941); // #DDE2F0
          vec3 col = mix(c1, c2, smoothstep(0.0, 0.75, vColorMix));
          col = mix(col, c3, smoothstep(0.72, 1.0, vColorMix));
          gl_FragColor = vec4(col, glow * vAlpha * 0.85);
        }
      `,
    });

    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  _buildGlassPrismRings() {
    this.ringsGroup = new THREE.Group();
    const ringGlassMat = new THREE.MeshPhysicalMaterial({
      color: COLORS.silver,
      transmission: 0.88,
      opacity: 1,
      transparent: true,
      roughness: 0.08,
      ior: 1.45,
      thickness: 0.4,
      iridescence: 1.0,
      iridescenceIOR: 1.4,
      clearcoat: 1.0,
    });

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.032, 24, 120), ringGlassMat);
    ring1.rotation.set(0.55, 0.25, 0.12);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(4.3, 0.02, 20, 120),
      new THREE.MeshBasicMaterial({
        color: COLORS.violet,
        transparent: true,
        opacity: 0.38,
      })
    );
    ring2.rotation.set(-0.4, 0.65, 0.3);

    const ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.016, 16, 100),
      new THREE.MeshBasicMaterial({
        color: COLORS.pink,
        transparent: true,
        opacity: 0.45,
      })
    );
    ring3.rotation.set(0.9, -0.35, 0.0);

    this.ringsGroup.add(ring1, ring2, ring3);
    this.ringsGroup.position.set(0, 0.15, -1.6);
    this.scene.add(this.ringsGroup);
  }

  _build3DHeart() {
    this.heartGroup = new THREE.Group();
    this.heartGroup.position.set(0, 0.45, -0.3);

    const heartShape = createHeartShape(0.86);
    const extrudeGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 2,
      bevelSize: 0.12,
      bevelThickness: 0.14,
      curveSegments: 36,
    });
    extrudeGeo.center();

    this.heartGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4e8ff,
      emissive: 0x3a1068,
      emissiveIntensity: 0.55,
      transmission: 0.85,
      transparent: true,
      opacity: 0,
      roughness: 0.06,
      ior: 1.5,
      thickness: 0.9,
      iridescence: 1.0,
      iridescenceIOR: 1.48,
      clearcoat: 1.0,
    });
    this.heartOuter = new THREE.Mesh(extrudeGeo, this.heartGlassMat);

    // Inner glowing crystal wireframe core
    this.heartCoreMat = new THREE.MeshBasicMaterial({
      color: COLORS.pink,
      wireframe: true,
      transparent: true,
      opacity: 0,
    });
    this.heartCore = new THREE.Mesh(extrudeGeo, this.heartCoreMat);
    this.heartCore.scale.setScalar(0.76);

    // Fusion wave ring
    const waveGeo = new THREE.RingGeometry(0.9, 1.06, 64);
    this.fusionRingMat = new THREE.MeshBasicMaterial({
      color: COLORS.pink,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    this.fusionRing = new THREE.Mesh(waveGeo, this.fusionRingMat);
    this.fusionRing.position.z = 0.2;

    this.heartGroup.add(this.heartOuter, this.heartCore, this.fusionRing);
    this.scene.add(this.heartGroup);
  }

  _buildTwinLightTrails() {
    this.trailsGroup = new THREE.Group();

    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-8.5, -2.1, -2.8),
      new THREE.Vector3(-5.0, 1.4, -0.4),
      new THREE.Vector3(-2.4, -0.7, 1.4),
      new THREE.Vector3(-0.7, 0.9, 0.6),
      new THREE.Vector3(0, 0.45, -0.25),
    ]);

    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(8.5, 2.0, -2.8),
      new THREE.Vector3(5.0, -1.2, -0.4),
      new THREE.Vector3(2.4, 0.8, 1.4),
      new THREE.Vector3(0.7, 0.1, 0.6),
      new THREE.Vector3(0, 0.45, -0.25),
    ]);

    this.leftCurve = leftCurve;
    this.rightCurve = rightCurve;

    const segs = 140;
    const radSegs = 10;

    this.leftTubeGeo = new THREE.TubeGeometry(leftCurve, segs, 0.038, radSegs, false);
    this.rightTubeGeo = new THREE.TubeGeometry(rightCurve, segs, 0.038, radSegs, false);

    this.leftTotalIndices = this.leftTubeGeo.index.count;
    this.rightTotalIndices = this.rightTubeGeo.index.count;
    this.leftTubeGeo.setDrawRange(0, 0);
    this.rightTubeGeo.setDrawRange(0, 0);

    this.leftTrailMat = new THREE.MeshBasicMaterial({
      color: COLORS.violet,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
    });
    this.rightTrailMat = new THREE.MeshBasicMaterial({
      color: COLORS.pink,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
    });

    this.leftTrailMesh = new THREE.Mesh(this.leftTubeGeo, this.leftTrailMat);
    this.rightTrailMesh = new THREE.Mesh(this.rightTubeGeo, this.rightTrailMat);

    // Luminous comet heads riding the trails
    const headGeo = new THREE.SphereGeometry(0.11, 16, 16);
    this.leftHead = new THREE.Mesh(
      headGeo,
      new THREE.MeshBasicMaterial({ color: COLORS.silver, transparent: true, opacity: 0 })
    );
    this.rightHead = new THREE.Mesh(
      headGeo,
      new THREE.MeshBasicMaterial({ color: COLORS.silver, transparent: true, opacity: 0 })
    );

    this.trailsGroup.add(this.leftTrailMesh, this.rightTrailMesh, this.leftHead, this.rightHead);
    this.scene.add(this.trailsGroup);
  }

  _buildOpeningHoloCard() {
    this.openingCardGroup = new THREE.Group();
    this.openingCardGroup.position.set(0, 0.38, 2.3);
    this.openingCardGroup.rotation.set(0.08, -Math.PI * 0.72, 0.04);
    this.openingCardGroup.scale.setScalar(0.68);
    this.openingCardGroup.visible = false;

    const cardShape = createRoundedCardShape(2.45, 3.25, 0.14);
    const slabGeo = new THREE.ExtrudeGeometry(cardShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 4,
    });
    slabGeo.center();

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdde2f0,
      emissive: 0x201442,
      emissiveIntensity: 0.35,
      transmission: 0.86,
      transparent: true,
      opacity: 0.92,
      roughness: 0.07,
      ior: 1.48,
      thickness: 0.25,
      iridescence: 1.0,
      iridescenceIOR: 1.42,
      clearcoat: 1.0,
    });
    this.openingSlab = new THREE.Mesh(slabGeo, glassMat);

    // Holographic reveal face with custom laser-scan mask shader
    const holoTex = buildHologramRevealTexture();
    this.holoCardUniforms = {
      uMap: { value: holoTex },
      uRevealY: { value: 1.25 },
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    };

    const faceGeo = new THREE.PlaneGeometry(2.34, 3.12);
    const faceMat = new THREE.ShaderMaterial({
      uniforms: this.holoCardUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uRevealY;
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          // Reveal from top (vUv.y = 1.0) down to uRevealY
          float revealed = smoothstep(uRevealY - 0.04, uRevealY + 0.04, vUv.y);
          // Subtle holographic scanlines
          float scan = 0.92 + 0.08 * sin(vUv.y * 220.0 + uTime * 8.0);
          // Chromatic laser edge shimmer right at the scanline
          float laserBand = exp(-pow((vUv.y - uRevealY) * 28.0, 2.0));
          vec4 tex = texture2D(uMap, vUv);
          vec3 col = tex.rgb * scan + vec3(1.0, 0.31, 0.80) * laserBand * 0.85;
          float alpha = tex.a * revealed * uOpacity + laserBand * 0.38 * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    this.openingFace = new THREE.Mesh(faceGeo, faceMat);
    this.openingFace.position.z = 0.052;

    // Glowing horizontal 3D laser beam bar
    const laserGeo = new THREE.PlaneGeometry(2.75, 0.036);
    this.laserMat = new THREE.MeshBasicMaterial({
      color: COLORS.pink,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    this.laserBar = new THREE.Mesh(laserGeo, this.laserMat);
    this.laserBar.position.set(0, 1.56, 0.08);

    // Subtle neon edge wireframe
    const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.48, 3.28, 0.07));
    this.edgeMat = new THREE.LineBasicMaterial({
      color: COLORS.violet,
      transparent: true,
      opacity: 0.75,
    });
    this.openingEdge = new THREE.LineSegments(edgeGeo, this.edgeMat);

    this.openingCardGroup.add(
      this.openingSlab,
      this.openingFace,
      this.laserBar,
      this.openingEdge
    );
    this.scene.add(this.openingCardGroup);
  }

  playOpeningSequence() {
    this.mode = 'opening';
    if (this.openingTimeline) this.openingTimeline.kill();

    // Reset all opening objects cleanly
    this.camera.position.set(0, 0.35, 9.2);
    this.heartGlassMat.opacity = 0;
    this.heartCoreMat.opacity = 0;
    this.heartGroup.scale.setScalar(0.55);
    this.heartGroup.position.set(0, 0.45, -0.3);

    this.fusionRing.scale.setScalar(0.4);
    this.fusionRingMat.opacity = 0;

    this.leftTubeGeo.setDrawRange(0, 0);
    this.rightTubeGeo.setDrawRange(0, 0);
    this.leftTrailMat.opacity = 0.92;
    this.rightTrailMat.opacity = 0.92;
    this.leftHead.material.opacity = 1;
    this.rightHead.material.opacity = 1;

    this.openingCardGroup.visible = true;
    this.openingCardGroup.position.set(0, 0.38, 2.3);
    this.openingCardGroup.rotation.set(0.08, -Math.PI * 0.72, 0.04);
    this.openingCardGroup.scale.setScalar(0.68);
    this.holoCardUniforms.uRevealY.value = 1.15;
    this.holoCardUniforms.uOpacity.value = 0;
    this.laserBar.position.y = 1.56;
    this.laserMat.opacity = 0;

    const trailProgress = { t: 0 };
    const tl = gsap.timeline();
    this.openingTimeline = tl;

    // 1. Illuminated 3D heart emerges from dark futuristic void
    tl.to(
      this.heartGlassMat,
      { opacity: 0.95, duration: 1.3, ease: 'power2.out' },
      0.15
    );
    tl.to(
      this.heartCoreMat,
      { opacity: 0.65, duration: 1.2, ease: 'power2.out' },
      0.25
    );
    tl.to(
      this.heartGroup.scale,
      { x: 1, y: 1, z: 1, duration: 1.6, ease: 'elastic.out(1, 0.65)' },
      0.2
    );

    // 2. Two digital light trails approach and combine into the heart
    tl.to(
      trailProgress,
      {
        t: 1,
        duration: 2.0,
        ease: 'power2.inOut',
        onUpdate: () => {
          const leftCount = Math.floor(trailProgress.t * this.leftTotalIndices);
          const rightCount = Math.floor(trailProgress.t * this.rightTotalIndices);
          this.leftTubeGeo.setDrawRange(0, leftCount);
          this.rightTubeGeo.setDrawRange(0, rightCount);

          const lp = this.leftCurve.getPointAt(Math.min(1, trailProgress.t));
          const rp = this.rightCurve.getPointAt(Math.min(1, trailProgress.t));
          this.leftHead.position.copy(lp);
          this.rightHead.position.copy(rp);
        },
      },
      0.45
    );

    // Fusion shockwave when the trails combine at t=2.4
    tl.to(
      this.fusionRingMat,
      { opacity: 0.85, duration: 0.18, ease: 'power1.out' },
      2.35
    );
    tl.to(
      this.fusionRing.scale,
      { x: 4.5, y: 4.5, z: 1, duration: 1.2, ease: 'power3.out' },
      2.35
    );
    tl.to(
      this.fusionRingMat,
      { opacity: 0, duration: 1.0, ease: 'power2.out' },
      2.55
    );
    tl.to(
      [this.leftHead.material, this.rightHead.material],
      { opacity: 0, duration: 0.45 },
      2.38
    );

    // 3. Holographic wedding invitation rotates into view
    tl.to(
      this.openingCardGroup.rotation,
      { x: 0.02, y: 0.0, z: 0.0, duration: 1.5, ease: 'power3.out' },
      2.45
    );
    tl.to(
      this.openingCardGroup.scale,
      { x: 1.02, y: 1.02, z: 1.02, duration: 1.4, ease: 'back.out(1.25)' },
      2.45
    );
    tl.to(
      this.holoCardUniforms.uOpacity,
      { value: 1, duration: 0.4, ease: 'power2.out' },
      2.5
    );

    // 4. Laser scan reveals couple's initials & details top-to-bottom
    tl.to(
      this.laserMat,
      { opacity: 0.95, duration: 0.18 },
      3.15
    );
    tl.to(
      this.laserBar.position,
      { y: -1.58, duration: 1.45, ease: 'power1.inOut' },
      3.2
    );
    tl.to(
      this.holoCardUniforms.uRevealY,
      { value: -0.05, duration: 1.45, ease: 'power1.inOut' },
      3.2
    );
    tl.to(
      this.laserMat,
      { opacity: 0, duration: 0.35 },
      4.55
    );

    // 5. Notify UI to unveil wedding date + ENTER INVITATION button
    tl.call(
      () => {
        if (typeof this.callbacks.onOpeningReady === 'function') {
          this.callbacks.onOpeningReady();
        }
      },
      null,
      4.25
    );
  }

  enterInvitation(onComplete) {
    if (this.openingTimeline) this.openingTimeline.kill();
    this.mode = 'main';

    const tl = gsap.timeline({
      onComplete: () => {
        this.openingCardGroup.visible = false;
        if (typeof onComplete === 'function') onComplete();
      },
    });

    // Camera glides smoothly past the holographic card into the persistent romantic world
    tl.to(
      this.openingCardGroup.position,
      { z: 7.5, y: 0.7, duration: 1.05, ease: 'power3.in' },
      0
    );
    tl.to(
      this.holoCardUniforms.uOpacity,
      { value: 0, duration: 0.65, ease: 'power2.in' },
      0.1
    );
    tl.to(
      this.openingSlab.material,
      { opacity: 0, duration: 0.75, ease: 'power2.in' },
      0.15
    );
    tl.to(
      this.edgeMat,
      { opacity: 0, duration: 0.5 },
      0.15
    );
    tl.to(
      this.camera.position,
      { z: 8.6, y: 0.25, duration: 1.25, ease: 'power3.out' },
      0.15
    );
    tl.to(
      this.heartGroup.position,
      { x: 0, y: 0.3, z: -2.4, duration: 1.2, ease: 'power2.out' },
      0.15
    );
    tl.to(
      this.heartGlassMat,
      { opacity: 0.52, duration: 1.0 },
      0.2
    );
    tl.to(
      this.heartCoreMat,
      { opacity: 0.28, duration: 1.0 },
      0.2
    );
    // Keep twin trails softly illuminated as ambient background ribbons
    tl.call(() => {
      this.leftTubeGeo.setDrawRange(0, this.leftTotalIndices);
      this.rightTubeGeo.setDrawRange(0, this.rightTotalIndices);
    });
    tl.to(
      [this.leftTrailMat, this.rightTrailMat],
      { opacity: 0.42, duration: 1.1 },
      0.2
    );
  }

  skipToMain() {
    if (this.openingTimeline) this.openingTimeline.kill();
    this.mode = 'main';
    this.openingCardGroup.visible = false;
    this.camera.position.set(0, 0.25, 8.6);
    this.heartGroup.position.set(0, 0.3, -2.4);
    this.heartGroup.scale.setScalar(1);
    this.heartGlassMat.opacity = 0.52;
    this.heartCoreMat.opacity = 0.28;
    this.leftTubeGeo.setDrawRange(0, this.leftTotalIndices);
    this.rightTubeGeo.setDrawRange(0, this.rightTotalIndices);
    this.leftTrailMat.opacity = 0.42;
    this.rightTrailMat.opacity = 0.42;
  }

  setScrollProgress(progress) {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
    this.particleUniforms.uScroll.value = this.scrollProgress;
  }

  triggerCelebrationBurst() {
    const count = 240;
    const positions = new Float32Array(count * 3);
    const velocities = [];
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(COLORS.violet),
      new THREE.Color(COLORS.pink),
      new THREE.Color(COLORS.silver),
    ];

    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = -0.5;
      positions[i * 3 + 2] = 2.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.7;
      const speed = 0.05 + Math.random() * 0.14;
      velocities.push(
        new THREE.Vector3(
          Math.cos(theta) * Math.sin(phi) * speed,
          Math.cos(phi) * speed + 0.04,
          (Math.random() - 0.5) * 0.08
        )
      );
      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.14,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const pts = new THREE.Points(geo, mat);
    this.scene.add(pts);
    this.confettiBursts.push({ pts, velocities, life: 0, maxLife: 2.8 });
  }

  _bindEvents() {
    this._onPointerMove = (e) => {
      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    this._onResize = () => {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(this.width, this.height);
      this.composer.setSize(this.width, this.height);
      this.bloomPass.setSize(this.width, this.height);
      this.particleUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    };

    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('resize', this._onResize);
  }

  _animate() {
    this.rafId = requestAnimationFrame(() => this._animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    this.smoothPointer.lerp(this.pointer, 0.06);
    this.gridUniforms.uTime.value = elapsed;
    this.particleUniforms.uTime.value = elapsed;
    this.particleUniforms.uMouse.value.copy(this.smoothPointer);
    this.holoCardUniforms.uTime.value = elapsed;

    // Gentle orbital motion on prism glass rings
    this.ringsGroup.rotation.z = elapsed * 0.08 + this.scrollProgress * 2.2;
    this.ringsGroup.rotation.y = Math.sin(elapsed * 0.25) * 0.25 + this.smoothPointer.x * 0.16;
    this.ringsGroup.rotation.x = this.smoothPointer.y * 0.12;

    // Gentle heartbeat pulse on the 3D Heart
    const beat = 1 + Math.sin(elapsed * 2.4) * 0.032 + Math.sin(elapsed * 4.8) * 0.014;
    if (this.mode === 'main') {
      this.heartGroup.scale.setScalar(beat * (0.85 + Math.max(0, this.scrollProgress - 0.72) * 1.4));
      this.heartGroup.rotation.y = Math.sin(elapsed * 0.45) * 0.35 + this.scrollProgress * Math.PI * 2;

      // Bring the 3D heart & twin trails gently back to center stage at the Closing Digital Love Scene
      const closingBlend = Math.max(0, (this.scrollProgress - 0.78) / 0.22);
      const targetZ = THREE.MathUtils.lerp(-2.4, 0.4, closingBlend);
      const targetY = THREE.MathUtils.lerp(0.3, 0.2, closingBlend);
      this.heartGroup.position.z = THREE.MathUtils.lerp(this.heartGroup.position.z, targetZ, 0.06);
      this.heartGroup.position.y = THREE.MathUtils.lerp(this.heartGroup.position.y, targetY, 0.06);
      this.heartGlassMat.opacity = THREE.MathUtils.lerp(0.42, 0.92, closingBlend);
      this.heartCoreMat.opacity = THREE.MathUtils.lerp(0.22, 0.65, closingBlend);

      this.trailsGroup.rotation.y = elapsed * 0.08 + this.scrollProgress * 1.8;
      this.trailsGroup.position.y = Math.sin(elapsed * 0.4) * 0.2;
      this.leftTrailMat.opacity = THREE.MathUtils.lerp(0.35, 0.85, closingBlend);
      this.rightTrailMat.opacity = THREE.MathUtils.lerp(0.35, 0.85, closingBlend);

      // Mouse-responsive camera perspective + subtle scroll depth drift
      const camTargetX = this.smoothPointer.x * 0.65;
      const camTargetY = 0.25 + this.smoothPointer.y * 0.42 - Math.sin(this.scrollProgress * Math.PI) * 0.35;
      const camTargetZ = 8.6 - Math.sin(this.scrollProgress * Math.PI) * 1.35;
      this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, camTargetX, 0.05);
      this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, camTargetY, 0.05);
      this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, camTargetZ, 0.05);
      this.camera.lookAt(0, 0.15, 0);
    } else {
      this.heartGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.22;
      this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, this.smoothPointer.x * 0.45, 0.06);
      this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, 0.35 + this.smoothPointer.y * 0.3, 0.06);
      this.camera.lookAt(0, 0.35, 0);

      if (this.openingCardGroup.visible) {
        this.openingCardGroup.position.y = 0.38 + Math.sin(elapsed * 1.4) * 0.045;
      }
    }

    // Update celebration confetti bursts
    for (let i = this.confettiBursts.length - 1; i >= 0; i -= 1) {
      const b = this.confettiBursts[i];
      b.life += dt;
      const posAttr = b.pts.geometry.getAttribute('position');
      for (let j = 0; j < posAttr.count; j += 1) {
        const v = b.velocities[j];
        v.y -= 0.0022;
        posAttr.setXYZ(
          j,
          posAttr.getX(j) + v.x,
          posAttr.getY(j) + v.y,
          posAttr.getZ(j) + v.z
        );
      }
      posAttr.needsUpdate = true;
      b.pts.material.opacity = Math.max(0, 1 - b.life / b.maxLife);
      if (b.life >= b.maxLife) {
        this.scene.remove(b.pts);
        b.pts.geometry.dispose();
        b.pts.material.dispose();
        this.confettiBursts.splice(i, 1);
      }
    }

    this.composer.render();
  }

  dispose() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
