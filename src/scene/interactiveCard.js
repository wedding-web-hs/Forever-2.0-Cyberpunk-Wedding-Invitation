import * as THREE from 'three';
import gsap from 'gsap';

function makeRoundedShape(w, h, r) {
  const hw = w / 2;
  const hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function drawCardFace(isBack = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');

  // Deep Indigo to Midnight holographic foil base
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, '#0E0B1D');
  grad.addColorStop(0.5, '#201442');
  grad.addColorStop(1, '#0A0816');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Diagonal iridescent sheen
  const sheen = ctx.createLinearGradient(0, 200, canvas.width, canvas.height - 200);
  sheen.addColorStop(0, 'rgba(139, 92, 246, 0.0)');
  sheen.addColorStop(0.45, 'rgba(139, 92, 246, 0.18)');
  sheen.addColorStop(0.55, 'rgba(255, 79, 203, 0.16)');
  sheen.addColorStop(1, 'rgba(221, 226, 240, 0.0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Borders
  ctx.strokeStyle = 'rgba(221, 226, 240, 0.36)';
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, canvas.width - 88, canvas.height - 88);

  ctx.strokeStyle = 'rgba(255, 79, 203, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, 64, canvas.width - 128, canvas.height - 128);

  ctx.textAlign = 'center';

  if (!isBack) {
    ctx.fillStyle = '#8B5CF6';
    ctx.font = '600 22px "Space Mono", monospace';
    ctx.fillText('FOREVER 2.0  •  KEEPSAKE PASS', canvas.width / 2, 165);

    ctx.fillStyle = 'rgba(221, 226, 240, 0.85)';
    ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Together with their families', canvas.width / 2, 250);

    // Monogram ring
    ctx.beginPath();
    ctx.arc(canvas.width / 2, 465, 138, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(221, 226, 240, 0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(canvas.width / 2, 465, 124, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 79, 203, 0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 108px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('A   J', canvas.width / 2, 500);
    ctx.fillStyle = '#FF4FCB';
    ctx.font = '500 48px serif';
    ctx.fillText('♡', canvas.width / 2, 486);

    ctx.fillStyle = '#DDE2F0';
    ctx.font = '700 44px "Syne", sans-serif';
    ctx.fillText('ARIA  LIN', canvas.width / 2, 705);

    ctx.fillStyle = '#FF4FCB';
    ctx.font = 'italic 40px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('&', canvas.width / 2, 760);

    ctx.fillStyle = '#DDE2F0';
    ctx.font = '700 44px "Syne", sans-serif';
    ctx.fillText('JULIAN  VANCE', canvas.width / 2, 820);

    ctx.fillStyle = 'rgba(221, 226, 240, 0.78)';
    ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('invite you to celebrate their marriage', canvas.width / 2, 900);

    ctx.strokeStyle = 'rgba(139, 92, 246, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(230, 960);
    ctx.lineTo(canvas.width - 230, 960);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 28px "Space Mono", monospace';
    ctx.fillText('SATURDAY  •  JUNE 19, 2027', canvas.width / 2, 1035);

    ctx.fillStyle = '#FF4FCB';
    ctx.font = '500 24px "Space Mono", monospace';
    ctx.fillText('5:30 PM  IN THE EVENING', canvas.width / 2, 1085);

    ctx.fillStyle = 'rgba(221, 226, 240, 0.78)';
    ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('The Glass Pavilion • San Francisco', canvas.width / 2, 1158);
  } else {
    ctx.fillStyle = '#FF4FCB';
    ctx.font = '600 22px "Space Mono", monospace';
    ctx.fillText('CEREMONY CREDENTIALS  //  06.19.27', canvas.width / 2, 165);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 40px "Syne", sans-serif';
    ctx.fillText('SKYGARDEN PAVILION', canvas.width / 2, 260);

    ctx.fillStyle = 'rgba(221, 226, 240, 0.82)';
    ctx.font = '400 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('880 Horizon Boulevard', canvas.width / 2, 320);
    ctx.fillText('San Francisco, CA 94107', canvas.width / 2, 358);

    ctx.fillStyle = '#8B5CF6';
    ctx.font = '500 21px "Space Mono", monospace';
    ctx.fillText('37.7749° N   •   122.4194° W', canvas.width / 2, 425);

    const blocks = [
      ['ARRIVAL & WELCOME SPRITZ', '4:45 PM • Botanical Atrium'],
      ['VOW CEREMONY', '5:30 PM • Glass Pavilion'],
      ['DINNER & ELECTRIC AFTERPARTY', '7:45 PM • Prism Lounge'],
      ['ATTIRE', 'Cyberpunk Black Tie / Iridescent Formal'],
    ];

    let y = 550;
    blocks.forEach(([label, val]) => {
      ctx.fillStyle = '#FF4FCB';
      ctx.font = '600 18px "Space Mono", monospace';
      ctx.fillText(label, canvas.width / 2, y);
      ctx.fillStyle = '#DDE2F0';
      ctx.font = '500 25px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(val, canvas.width / 2, y + 38);
      y += 120;
    });

    // Holographic seal circle
    ctx.beginPath();
    ctx.arc(canvas.width / 2, 1110, 58, 0, Math.PI * 2);
    ctx.strokeStyle = '#8B5CF6';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#DDE2F0';
    ctx.font = 'italic 30px "Cormorant Garamond", serif';
    ctx.fillText('A ♡ J', canvas.width / 2, 1120);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export class InteractiveCardController {
  constructor(canvas, onFlipCallback) {
    this.canvas = canvas;
    this.onFlipCallback = onFlipCallback;
    this.isFlipped = false;
    this.isDragging = false;
    this.isVisible = true;
    this.dragPrev = { x: 0, y: 0 };
    this.targetRot = { x: 0.06, y: -0.18 };
    this.hoverOffset = { x: 0, y: 0 };
    this.baseFlipY = 0;

    this.scene = new THREE.Scene();
    const w = canvas.clientWidth || 420;
    const h = canvas.clientHeight || 520;

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 40);
    this.camera.position.set(0, 0, 5.4);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;

    this._buildEnv();
    this._buildLights();
    this._buildCard();
    this._bindEvents();
    this._observeVisibility();

    this.clock = new THREE.Clock();
    this._animate();
  }

  _buildEnv() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const env = new THREE.Scene();
    env.background = new THREE.Color(0x100b24);
    const p1 = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 8),
      new THREE.MeshBasicMaterial({ color: 0x8b5cf6, side: THREE.DoubleSide })
    );
    p1.position.set(-5, 3, 4);
    p1.lookAt(0, 0, 0);
    const p2 = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff4fcb, side: THREE.DoubleSide })
    );
    p2.position.set(5, -2, 4);
    p2.lookAt(0, 0, 0);
    env.add(p1, p2);
    this.scene.environment = pmrem.fromScene(env, 0.04).texture;
    pmrem.dispose();
  }

  _buildLights() {
    this.scene.add(new THREE.AmbientLight(0xdde2f0, 0.7));
    const l1 = new THREE.PointLight(0x8b5cf6, 18, 16);
    l1.position.set(-3, 2.5, 4);
    const l2 = new THREE.PointLight(0xff4fcb, 16, 16);
    l2.position.set(3, -2, 4);
    const l3 = new THREE.DirectionalLight(0xffffff, 1.2);
    l3.position.set(0, 4, 5);
    this.scene.add(l1, l2, l3);
  }

  _buildCard() {
    this.cardGroup = new THREE.Group();

    const shape = makeRoundedShape(2.4, 3.2, 0.14);
    const slabGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelSize: 0.025,
      bevelThickness: 0.025,
      bevelSegments: 5,
    });
    slabGeo.center();

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdde2f0,
      emissive: 0x201442,
      emissiveIntensity: 0.28,
      transmission: 0.82,
      transparent: true,
      opacity: 0.94,
      roughness: 0.07,
      ior: 1.5,
      thickness: 0.35,
      iridescence: 1.0,
      iridescenceIOR: 1.48,
      clearcoat: 1.0,
    });
    const slab = new THREE.Mesh(slabGeo, glassMat);

    const frontTex = drawCardFace(false);
    const backTex = drawCardFace(true);

    const faceGeo = new THREE.PlaneGeometry(2.28, 3.06);
    const frontMesh = new THREE.Mesh(
      faceGeo,
      new THREE.MeshBasicMaterial({ map: frontTex, transparent: true })
    );
    frontMesh.position.z = 0.068;

    const backMesh = new THREE.Mesh(
      faceGeo,
      new THREE.MeshBasicMaterial({ map: backTex, transparent: true })
    );
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = -0.068;

    // Orbiting mini neon halo ring behind the card
    const haloGeo = new THREE.TorusGeometry(1.92, 0.014, 14, 96);
    this.haloRing = new THREE.Mesh(
      haloGeo,
      new THREE.MeshBasicMaterial({ color: 0xff4fcb, transparent: true, opacity: 0.5 })
    );
    this.haloRing.rotation.set(0.45, 0.2, 0);

    const haloGeo2 = new THREE.TorusGeometry(2.15, 0.012, 14, 96);
    this.haloRing2 = new THREE.Mesh(
      haloGeo2,
      new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.45 })
    );
    this.haloRing2.rotation.set(-0.5, -0.3, 0.2);

    this.cardGroup.add(slab, frontMesh, backMesh);
    this.scene.add(this.cardGroup, this.haloRing, this.haloRing2);
  }

  flip() {
    this.isFlipped = !this.isFlipped;
    this.baseFlipY = this.isFlipped ? Math.PI : 0;
    gsap.to(this.targetRot, {
      y: this.baseFlipY - (this.isFlipped ? 0.14 : 0.18),
      x: 0.06,
      duration: 0.9,
      ease: 'power3.inOut',
    });
    if (typeof this.onFlipCallback === 'function') {
      this.onFlipCallback(this.isFlipped);
    }
  }

  resetView() {
    this.isFlipped = false;
    this.baseFlipY = 0;
    gsap.to(this.targetRot, { x: 0.06, y: -0.18, duration: 0.7, ease: 'power2.out' });
    if (typeof this.onFlipCallback === 'function') {
      this.onFlipCallback(false);
    }
  }

  _bindEvents() {
    this._onPointerDown = (e) => {
      this.isDragging = true;
      this.dragPrev = { x: e.clientX, y: e.clientY };
      this.canvas.setPointerCapture?.(e.pointerId);
    };

    this._onPointerMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      this.hoverOffset.x = ny * 0.16;
      this.hoverOffset.y = nx * 0.22;

      if (!this.isDragging) return;
      const dx = e.clientX - this.dragPrev.x;
      const dy = e.clientY - this.dragPrev.y;
      this.dragPrev = { x: e.clientX, y: e.clientY };
      this.targetRot.y += dx * 0.011;
      this.targetRot.x = Math.max(-0.65, Math.min(0.65, this.targetRot.x + dy * 0.009));
    };

    this._onPointerUp = () => {
      this.isDragging = false;
    };

    this._onPointerLeave = () => {
      this.isDragging = false;
      this.hoverOffset.x = 0;
      this.hoverOffset.y = 0;
    };

    this._onResize = () => {
      const w = this.canvas.clientWidth;
      const h = this.canvas.clientHeight;
      if (!w || !h) return;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
    };

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('pointerleave', this._onPointerLeave);
    window.addEventListener('resize', this._onResize);
  }

  _observeVisibility() {
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        (entries) => {
          this.isVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 }
      );
      this.observer.observe(this.canvas);
    }
  }

  _animate() {
    this.rafId = requestAnimationFrame(() => this._animate());
    if (!this.isVisible) return;

    const t = this.clock.getElapsedTime();
    const goalX = this.targetRot.x + this.hoverOffset.x;
    const goalY = this.targetRot.y + this.hoverOffset.y + Math.sin(t * 0.8) * 0.04;

    this.cardGroup.rotation.x = THREE.MathUtils.lerp(this.cardGroup.rotation.x, goalX, 0.09);
    this.cardGroup.rotation.y = THREE.MathUtils.lerp(this.cardGroup.rotation.y, goalY, 0.09);
    this.cardGroup.position.y = Math.sin(t * 1.3) * 0.06;

    this.haloRing.rotation.z = t * 0.25;
    this.haloRing2.rotation.z = -t * 0.18;

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this.rafId);
    this.observer?.disconnect();
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    this.canvas.removeEventListener('pointerleave', this._onPointerLeave);
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
