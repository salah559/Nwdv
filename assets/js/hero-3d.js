/**
 * NovaWeb Interactive 3D Digital Studio (Three.js WebGL)
 * Seamless daylight architectural showcase featuring:
 * - Anodized aluminum & glass 3D Ultrabook with instanced keycaps & live CanvasTexture display
 * - Synchronized companion 3D Smartphone with responsive UI screen
 * - 2 spatial translucent glass UI depth widgets + refractive accent spheres
 * - Real-time mode switching (Web Studio / Business Systems / E-Commerce) + 3D Depth Explode
 * - Transparent canvas blended into the light editorial page with soft contact shadow
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

(function initNovaWebHero3D() {
  const mount = document.getElementById('hero-3d-canvas');
  const fallback = document.getElementById('hero-3d-fallback');
  const container = document.getElementById('hero-3d-stage');
  const controlsBar = document.getElementById('hero-3d-controls');
  if (!mount || !container) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Software WebGL detection (SwiftShader / llvmpipe / WARP)
  const isSoftwareGl = (() => {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      const loseExt = gl.getExtension('WEBGL_lose_context');
      if (loseExt) loseExt.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch (e) {
      return true;
    }
  })();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    if (fallback) fallback.style.display = 'flex';
    if (controlsBar) controlsBar.style.display = 'none';
    return;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  mount.innerHTML = '';
  mount.appendChild(renderer.domElement);
  if (fallback) fallback.style.display = 'none';
  if (controlsBar) controlsBar.style.display = 'flex';

  const scene = new THREE.Scene();
  scene.background = null; // Seamless editorial transparency over light page

  // Crisp studio reflections
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  const width = Math.max(mount.clientWidth || 640, 320);
  const height = Math.max(mount.clientHeight || 480, 300);
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
  const DEFAULT_CAM_POS = new THREE.Vector3(3.15, 2.05, 5.15);
  const DEFAULT_TARGET = new THREE.Vector3(0.08, 0.36, 0.05);
  camera.position.copy(DEFAULT_CAM_POS);
  renderer.setSize(width, height, false);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.enableZoom = false; // Prevent hijacking page vertical wheel scroll
  controls.minPolarAngle = Math.PI * 0.22;
  controls.maxPolarAngle = Math.PI * 0.52;
  controls.minAzimuthAngle = -Math.PI * 0.45;
  controls.maxAzimuthAngle = Math.PI * 0.48;
  controls.target.copy(DEFAULT_TARGET);
  controls.update();

  // Bright Daylight Architectural Lighting Rig
  const hemiLight = new THREE.HemisphereLight(0xf6fbff, 0xc3d9ec, 1.35);
  hemiLight.position.set(0, 10, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff9f0, 2.15);
  keyLight.position.set(5.0, 7.5, 5.5);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -4;
  keyLight.shadow.camera.right = 4;
  keyLight.shadow.camera.top = 4;
  keyLight.shadow.camera.bottom = -4;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x82cafa, 1.45);
  rimLight.position.set(-5.5, 3.2, -3.5);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xffffff, 0.75);
  fillLight.position.set(-3.0, 1.5, 4.5);
  scene.add(fillLight);

  // Track disposables
  const geometries = [];
  const materials = [];
  const textures = [];

  // Helper: Rounded extruded plate geometry
  function createRoundedBoxGeo(w, d, h, r, bevel = 0.018) {
    const hw = w / 2 - r;
    const hd = d / 2 - r;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, -d / 2);
    shape.lineTo(hw, -d / 2);
    shape.quadraticCurveTo(w / 2, -d / 2, w / 2, -hd);
    shape.lineTo(w / 2, hd);
    shape.quadraticCurveTo(w / 2, d / 2, hw, d / 2);
    shape.lineTo(-hw, d / 2);
    shape.quadraticCurveTo(-w / 2, d / 2, -w / 2, hd);
    shape.lineTo(-w / 2, -hd);
    shape.quadraticCurveTo(-w / 2, -d / 2, -hw, -d / 2);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: bevel,
      bevelThickness: bevel
    });
    geo.rotateX(-Math.PI / 2);
    geo.center();
    geo.computeVertexNormals();
    return geo;
  }

  // Helper: Rounded screen corner geometry (flat plane with rounded shape)
  function createRoundedPlaneGeo(w, h, r) {
    const hw = w / 2 - r;
    const hh = h / 2 - r;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, -h / 2);
    shape.lineTo(hw, -h / 2);
    shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -hh);
    shape.lineTo(w / 2, hh);
    shape.quadraticCurveTo(w / 2, h / 2, hw, h / 2);
    shape.lineTo(-hw, h / 2);
    shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, hh);
    shape.lineTo(-w / 2, -hh);
    shape.quadraticCurveTo(-w / 2, -h / 2, -hw, -h / 2);

    const geo = new THREE.ShapeGeometry(shape, 12);
    // Normalize UVs cleanly to [0, 1]
    const pos = geo.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = (pos.getX(i) + w / 2) / w;
      uvs[i * 2 + 1] = (pos.getY(i) + h / 2) / h;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    return geo;
  }

  // Procedural Soft Contact Shadow
  function createShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 240);
    grad.addColorStop(0, 'rgba(26, 42, 58, 0.22)');
    grad.addColorStop(0.45, 'rgba(26, 42, 58, 0.09)');
    grad.addColorStop(1, 'rgba(26, 42, 58, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Dynamic Live Screen Canvas (3 Switchable Showcase Modes!)
  const laptopCanvas = document.createElement('canvas');
  laptopCanvas.width = 1280;
  laptopCanvas.height = 800;
  const laptopCtx = laptopCanvas.getContext('2d');
  const laptopTex = new THREE.CanvasTexture(laptopCanvas);
  laptopTex.colorSpace = THREE.SRGBColorSpace;
  laptopTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const phoneCanvas = document.createElement('canvas');
  phoneCanvas.width = 540;
  phoneCanvas.height = 1080;
  const phoneCtx = phoneCanvas.getContext('2d');
  const phoneTex = new THREE.CanvasTexture(phoneCanvas);
  phoneTex.colorSpace = THREE.SRGBColorSpace;
  phoneTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  textures.push(laptopTex, phoneTex);

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function renderDisplayMode(mode) {
    // 1. Render Laptop Screen (1280x800)
    const ctx = laptopCtx;
    ctx.clearRect(0, 0, 1280, 800);

    // Browser shell background (clean editorial white/warm)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 1280, 800);

    // Top browser chrome
    ctx.fillStyle = '#F5FAFE';
    ctx.fillRect(0, 0, 1280, 68);
    ctx.strokeStyle = '#D9EAF5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 68);
    ctx.lineTo(1280, 68);
    ctx.stroke();

    ['#D0DCE6', '#D0DCE6', '#D0DCE6'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(38 + i * 24, 34, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // URL pill
    drawRoundedRect(ctx, 410, 15, 460, 38, 19);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#D9EAF5';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const urls = {
      studio: 'novawebdv.com — Digital Studio',
      systems: 'clinicflow.app — Operations ERP',
      commerce: 'gluesta.store — Commerce Engine'
    };
    ctx.fillStyle = '#5A6A7A';
    ctx.font = '600 17px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(urls[mode] || urls.studio, 640, 40);
    ctx.textAlign = 'left';

    function drawNWMark(c2d, x, y, targetH, darkHex) {
      const s = targetH / 440;
      const poly = (pts, fill) => {
        c2d.fillStyle = fill;
        c2d.beginPath();
        c2d.moveTo(x + (pts[0][0] - 164) * s, y + (pts[0][1] - 280) * s);
        for (let i = 1; i < pts.length; i++) {
          c2d.lineTo(x + (pts[i][0] - 164) * s, y + (pts[i][1] - 280) * s);
        }
        c2d.closePath();
        c2d.fill();
      };
      const foldGrad = c2d.createLinearGradient(x, y, x + 672 * s, y + targetH);
      foldGrad.addColorStop(0, '#82CAFA');
      foldGrad.addColorStop(1, '#2E96E3');
      poly([[244, 280], [328, 280], [502, 720], [418, 720]], foldGrad);
      poly([[498, 280], [582, 280], [756, 720], [672, 720]], foldGrad);
      poly([[244, 280], [328, 280], [248, 720], [164, 720]], darkHex);
      poly([[498, 280], [582, 280], [502, 720], [418, 720]], darkHex);
      poly([[752, 280], [836, 280], [756, 720], [672, 720]], darkHex);
    }

    if (mode === 'studio') {
      // Unified NW Emblem + NovaWeb Wordmark Lockup
      drawNWMark(ctx, 72, 108, 28, '#1A2A3A');
      ctx.font = '700 26px "DM Sans", sans-serif';
      ctx.fillStyle = '#1A2A3A';
      ctx.fillText('Nova', 124, 131);
      const novaW = ctx.measureText('Nova').width;
      ctx.fillStyle = '#1D7AC9';
      ctx.fillText('Web', 124 + novaW, 131);
      const webW = ctx.measureText('Web').width;
      ctx.fillStyle = '#82CAFA';
      ctx.beginPath();
      ctx.arc(124 + novaW + webW + 8, 127, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#82CAFA';
      ctx.fillRect(72, 180, 44, 3);
      ctx.fillStyle = '#5A6A7A';
      ctx.font = '600 16px "DM Sans", sans-serif';
      ctx.fillText('WEB · SOFTWARE · BUSINESS SYSTEMS', 132, 187);

      ctx.fillStyle = '#1A2A3A';
      ctx.font = '400 56px Georgia, serif';
      ctx.fillText('Digital products built', 72, 266);
      ctx.font = 'italic 56px Georgia, serif';
      ctx.fillStyle = '#1D7AC9';
      ctx.fillText('for real business progress.', 72, 334);

      // Visual showcase card on right
      drawRoundedRect(ctx, 730, 148, 478, 300, 14);
      const cardGrad = ctx.createLinearGradient(730, 148, 1208, 448);
      cardGrad.addColorStop(0, '#1A2A3A');
      cardGrad.addColorStop(1, '#102233');
      ctx.fillStyle = cardGrad;
      ctx.fill();

      ctx.fillStyle = '#82CAFA';
      ctx.font = '600 16px "DM Sans", sans-serif';
      ctx.fillText('LIVE ARCHITECTURE', 766, 198);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 34px "DM Sans", sans-serif';
      ctx.fillText('99.4% Uptime', 766, 250);

      // Wave graph
      ctx.strokeStyle = '#82CAFA';
      ctx.lineWidth = 4;
      ctx.beginPath();
      const pts = [395, 360, 375, 325, 340, 290, 302, 265];
      pts.forEach((py, idx) => {
        const px = 766 + idx * 58;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // CTA button
      drawRoundedRect(ctx, 72, 384, 210, 56, 4);
      ctx.fillStyle = '#82CAFA';
      ctx.fill();
      ctx.fillStyle = '#1A2A3A';
      ctx.font = '700 18px "DM Sans", sans-serif';
      ctx.fillText('Start a project  →', 102, 419);

      // 3 clean bottom service columns
      const cols = [
        { num: '01', title: 'Web Platforms', sub: 'Fast, responsive, SEO ready' },
        { num: '02', title: 'Business Systems', sub: 'CRM, clinics & workflows' },
        { num: '03', title: 'Automation & APIs', sub: 'Connected daily tools' }
      ];
      cols.forEach((item, idx) => {
        const x = 72 + idx * 388;
        drawRoundedRect(ctx, x, 514, 360, 212, 10);
        ctx.fillStyle = '#F5FAFE';
        ctx.fill();
        ctx.strokeStyle = '#D9EAF5';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#1D7AC9';
        ctx.font = '700 18px "DM Sans", sans-serif';
        ctx.fillText(item.num, x + 28, 562);
        ctx.fillStyle = '#1A2A3A';
        ctx.font = '700 24px "DM Sans", sans-serif';
        ctx.fillText(item.title, x + 28, 610);
        ctx.fillStyle = '#5A6A7A';
        ctx.font = '400 18px "DM Sans", sans-serif';
        ctx.fillText(item.sub, x + 28, 650);
      });
    } else if (mode === 'systems') {
      // ClinicFlow / Operations Dashboard UI
      // Left Sidebar
      ctx.fillStyle = '#1A2A3A';
      ctx.fillRect(0, 68, 250, 732);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 24px "DM Sans", sans-serif';
      ctx.fillText('ClinicFlow', 34, 130);

      const navItems = ['Overview', 'Appointments', 'Patients', 'Billing', 'Analytics'];
      navItems.forEach((n, idx) => {
        if (idx === 0) {
          drawRoundedRect(ctx, 20, 168, 210, 46, 8);
          ctx.fillStyle = 'rgba(130, 202, 250, 0.2)';
          ctx.fill();
        }
        ctx.fillStyle = idx === 0 ? '#82CAFA' : '#9EB4C8';
        ctx.font = '600 18px "DM Sans", sans-serif';
        ctx.fillText(n, 38, 198 + idx * 56);
      });

      // Top KPI Cards
      const kpis = [
        { lbl: 'Today Visits', val: '48', tag: '+14%' },
        { lbl: 'Active Rooms', val: '6 / 6', tag: 'Synced' },
        { lbl: 'Invoices Settled', val: '192,000 DZD', tag: 'Today' }
      ];
      kpis.forEach((k, idx) => {
        const kx = 290 + idx * 316;
        drawRoundedRect(ctx, kx, 108, 294, 146, 10);
        ctx.fillStyle = '#F5FAFE';
        ctx.fill();
        ctx.strokeStyle = '#D9EAF5';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#5A6A7A';
        ctx.font = '600 16px "DM Sans", sans-serif';
        ctx.fillText(k.lbl, kx + 24, 148);
        ctx.fillStyle = '#1A2A3A';
        ctx.font = '700 32px "DM Sans", sans-serif';
        ctx.fillText(k.val, kx + 24, 202);
        ctx.fillStyle = '#1D7AC9';
        ctx.font = '600 15px "DM Sans", sans-serif';
        ctx.fillText(k.tag, kx + 24, 232);
      });

      // Schedule Table Block
      drawRoundedRect(ctx, 290, 286, 926, 456, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#D9EAF5';
      ctx.stroke();

      ctx.fillStyle = '#1A2A3A';
      ctx.font = '700 22px "DM Sans", sans-serif';
      ctx.fillText('Live Patient Queue & Room Schedule', 324, 338);

      const rows = [
        ['09:00', 'Dr. Benali · Room A1', 'Confirmed', '#1D7AC9'],
        ['09:30', 'Dr. Mansouri · Room B2', 'In Consultation', '#1A2A3A'],
        ['10:15', 'Dr. Khelifi · Lab 03', 'Ready', '#5BB8F5'],
        ['11:00', 'Dr. Benali · Room A1', 'Checked In', '#1D7AC9'],
        ['11:45', 'Dr. Amrani · Room C1', 'Scheduled', '#5A6A7A']
      ];
      rows.forEach((r, idx) => {
        const ry = 382 + idx * 66;
        ctx.fillStyle = idx % 2 === 0 ? '#F5FAFE' : '#FFFFFF';
        ctx.fillRect(320, ry, 866, 52);
        ctx.fillStyle = '#1A2A3A';
        ctx.font = '700 18px "DM Sans", sans-serif';
        ctx.fillText(r[0], 342, ry + 33);
        ctx.font = '500 18px "DM Sans", sans-serif';
        ctx.fillText(r[1], 456, ry + 33);

        drawRoundedRect(ctx, 976, ry + 10, 184, 32, 6);
        ctx.fillStyle = r[3];
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 14px "DM Sans", sans-serif';
        ctx.fillText(r[2], 998, ry + 31);
      });
    } else {
      // Commerce Engine UI
      ctx.fillStyle = '#F5FAFE';
      ctx.fillRect(0, 68, 1280, 290);

      ctx.fillStyle = '#1A2A3A';
      ctx.font = '700 44px Georgia, serif';
      ctx.fillText('Gluesta Home Collection', 74, 174);
      ctx.fillStyle = '#5A6A7A';
      ctx.font = '400 22px "DM Sans", sans-serif';
      ctx.fillText('Fast catalog filtering, instant COD checkout & stock sync.', 74, 224);

      drawRoundedRect(ctx, 74, 260, 224, 52, 6);
      ctx.fillStyle = '#1A2A3A';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 18px "DM Sans", sans-serif';
      ctx.fillText('Browse Catalog →', 104, 293);

      // Right highlight badge
      drawRoundedRect(ctx, 810, 120, 398, 200, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#82CAFA';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#1D7AC9';
      ctx.font = '700 16px "DM Sans", sans-serif';
      ctx.fillText('CONVERSION LIFT', 844, 168);
      ctx.fillStyle = '#1A2A3A';
      ctx.font = '700 48px "DM Sans", sans-serif';
      ctx.fillText('+38% Orders', 844, 232);
      ctx.fillStyle = '#5A6A7A';
      ctx.font = '400 18px "DM Sans", sans-serif';
      ctx.fillText('58 Wilayas Delivery Matrix', 844, 274);

      // Product Grid Cards
      const prods = [
        { name: 'Minimalist Ceramic Lamp', price: '8,400 DZD' },
        { name: 'Nordic Oak Desk Tray', price: '6,200 DZD' },
        { name: 'Studio Acoustic Panel', price: '14,500 DZD' }
      ];
      prods.forEach((p, idx) => {
        const px = 74 + idx * 388;
        drawRoundedRect(ctx, px, 404, 360, 340, 10);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = '#D9EAF5';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Product thumb placeholder
        drawRoundedRect(ctx, px + 20, 424, 320, 180, 8);
        ctx.fillStyle = idx === 1 ? '#EBF6FD' : '#F1F6FA';
        ctx.fill();
        ctx.fillStyle = '#82CAFA';
        ctx.beginPath();
        ctx.arc(px + 180, 514, 42, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1A2A3A';
        ctx.font = '700 20px "DM Sans", sans-serif';
        ctx.fillText(p.name, px + 22, 650);
        ctx.fillStyle = '#1D7AC9';
        ctx.font = '700 22px "DM Sans", sans-serif';
        ctx.fillText(p.price, px + 22, 692);
      });
    }
    laptopTex.needsUpdate = true;

    // 2. Render Synchronized Companion Mobile Screen (540x1080)
    const pctx = phoneCtx;
    pctx.fillStyle = '#FFFFFF';
    pctx.fillRect(0, 0, 540, 1080);

    // Top notch status bar
    pctx.fillStyle = '#F5FAFE';
    pctx.fillRect(0, 0, 540, 128);
    if (mode === 'studio') {
      drawNWMark(pctx, 38, 60, 26, '#1A2A3A');
      pctx.fillStyle = '#1A2A3A';
      pctx.font = '700 28px "DM Sans", sans-serif';
      pctx.fillText('Nova', 88, 84);
      const nw = pctx.measureText('Nova').width;
      pctx.fillStyle = '#1D7AC9';
      pctx.fillText('Web', 88 + nw, 84);
    } else {
      pctx.fillStyle = '#1A2A3A';
      pctx.font = '700 28px "DM Sans", sans-serif';
      pctx.fillText(mode === 'systems' ? 'ClinicFlow' : 'Gluesta', 38, 84);
    }
    pctx.fillStyle = '#1D7AC9';
    pctx.font = '600 22px "DM Sans", sans-serif';
    pctx.fillText('LIVE', 442, 84);

    // Primary hero mobile card
    drawRoundedRect(pctx, 34, 164, 472, 280, 22);
    pctx.fillStyle = '#1A2A3A';
    pctx.fill();

    pctx.fillStyle = '#82CAFA';
    pctx.font = '600 22px "DM Sans", sans-serif';
    pctx.fillText(
      mode === 'studio' ? 'WEB & SOFTWARE' : mode === 'systems' ? 'SYNCED OPS' : 'MOBILE CHECKOUT',
      68,
      230
    );
    pctx.fillStyle = '#FFFFFF';
    pctx.font = '700 40px "DM Sans", sans-serif';
    pctx.fillText(
      mode === 'studio' ? 'Built for clarity' : mode === 'systems' ? '48 Active Today' : '+38% Growth',
      68,
      298
    );

    drawRoundedRect(pctx, 68, 344, 190, 56, 12);
    pctx.fillStyle = '#82CAFA';
    pctx.fill();
    pctx.fillStyle = '#1A2A3A';
    pctx.font = '700 22px "DM Sans", sans-serif';
    pctx.fillText('Explore →', 98, 380);

    // 3 crisp mobile list cards
    for (let i = 0; i < 3; i++) {
      const cy = 486 + i * 176;
      drawRoundedRect(pctx, 34, cy, 472, 146, 18);
      pctx.fillStyle = '#F5FAFE';
      pctx.fill();
      pctx.strokeStyle = '#D9EAF5';
      pctx.lineWidth = 3;
      pctx.stroke();

      drawRoundedRect(pctx, 64, cy + 36, 74, 74, 14);
      pctx.fillStyle = i === 0 ? '#1D7AC9' : '#82CAFA';
      pctx.fill();

      pctx.fillStyle = '#1A2A3A';
      pctx.font = '700 26px "DM Sans", sans-serif';
      pctx.fillText(['Fast Architecture', 'Clean Responsive UI', 'Reliable Delivery'][i], 164, cy + 68);
      pctx.fillStyle = '#5A6A7A';
      pctx.font = '400 21px "DM Sans", sans-serif';
      pctx.fillText(['< 1.2s load time', 'EN / FR / AR ready', 'Post-launch support'][i], 164, cy + 106);
    }
    phoneTex.needsUpdate = true;
  }

  // Floating 3D Translucent Glass UI Widget Texture
  function createWidgetTexture(label, title, metric, accentHex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 512, 256);

    // Left accent bar
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 12, 256);

    ctx.fillStyle = '#5A6A7A';
    ctx.font = '600 22px "DM Sans", sans-serif';
    ctx.fillText(label.toUpperCase(), 42, 68);

    ctx.fillStyle = '#1A2A3A';
    ctx.font = '700 44px "DM Sans", sans-serif';
    ctx.fillText(title, 42, 140);

    ctx.fillStyle = '#1D7AC9';
    ctx.font = '600 28px "DM Sans", sans-serif';
    ctx.fillText(metric, 42, 200);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    textures.push(tex);
    return tex;
  }

  // Materials (Machined Titanium, Obsidian Glass, Frosted Glass, Sky Accent)
  const aluminumMat = new THREE.MeshPhysicalMaterial({
    color: 0xe3ecf4,
    roughness: 0.24,
    metalness: 0.86,
    clearcoat: 0.35
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1a2a3a,
    roughness: 0.44,
    metalness: 0.65
  });
  const keycapMat = new THREE.MeshStandardMaterial({
    color: 0x203142,
    roughness: 0.56,
    metalness: 0.15
  });
  const glassTrackpadMat = new THREE.MeshPhysicalMaterial({
    color: 0xd0e2f0,
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 1.0
  });
  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f1b26,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0
  });
  const laptopScreenMat = new THREE.MeshStandardMaterial({
    map: laptopTex,
    emissive: 0xffffff,
    emissiveMap: laptopTex,
    emissiveIntensity: 0.24,
    roughness: 0.14,
    metalness: 0.05
  });
  const phoneScreenMat = new THREE.MeshStandardMaterial({
    map: phoneTex,
    emissive: 0xffffff,
    emissiveMap: phoneTex,
    emissiveIntensity: 0.24,
    roughness: 0.12,
    metalness: 0.05
  });
  const skyGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x82cafa,
    roughness: 0.08,
    metalness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.72,
    transparent: true,
    opacity: isSoftwareGl ? 0.65 : 0.94,
    ior: 1.48,
    thickness: 0.4,
    clearcoat: 1.0
  });
  const skyRimMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d7ac9,
    roughness: 0.2,
    metalness: 0.72,
    clearcoat: 0.6
  });

  const shadowTex = createShadowTexture();
  textures.push(shadowTex);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.82
  });

  const widgetTexA = createWidgetTexture('Performance', 'Fast & Smooth', '99 / 100 Lighthouse', '#82CAFA');
  const widgetTexB = createWidgetTexture('Architecture', 'EN · FR · AR', 'Built to scale', '#1D7AC9');

  const widgetMatA = new THREE.MeshStandardMaterial({
    map: widgetTexA,
    roughness: 0.25,
    metalness: 0.05
  });
  const widgetMatB = new THREE.MeshStandardMaterial({
    map: widgetTexB,
    roughness: 0.25,
    metalness: 0.05
  });

  materials.push(
    aluminumMat,
    darkMetalMat,
    keycapMat,
    glassTrackpadMat,
    bezelMat,
    laptopScreenMat,
    phoneScreenMat,
    skyGlassMat,
    skyRimMat,
    shadowMat,
    widgetMatA,
    widgetMatB
  );

  // Build Scene Hierarchy
  const rootGroup = new THREE.Group();
  rootGroup.position.set(0, -0.1, 0);
  scene.add(rootGroup);

  // 1. Contact Shadow Plane (seated on floor plane)
  const shadowGeo = new THREE.PlaneGeometry(6.8, 5.2);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0.1, -0.95, 0.1);
  rootGroup.add(shadowMesh);

  // Interactive Tilt Container
  const showcaseGroup = new THREE.Group();
  rootGroup.add(showcaseGroup);

  // 2. Machined Aluminum Laptop Workstation
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.22, -0.35, 0.05);
  laptopGroup.rotation.y = 0.22;
  showcaseGroup.add(laptopGroup);

  // Base chassis
  const baseGroup = new THREE.Group();
  laptopGroup.add(baseGroup);

  const deckGeo = createRoundedBoxGeo(2.86, 1.98, 0.075, 0.12, 0.015);
  const wellGeo = createRoundedBoxGeo(2.42, 0.88, 0.018, 0.05, 0.005);
  const trackpadGeo = createRoundedBoxGeo(0.98, 0.62, 0.012, 0.05, 0.004);
  const hingeGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.24, 24);
  geometries.push(deckGeo, wellGeo, trackpadGeo, hingeGeo);

  const deckMesh = new THREE.Mesh(deckGeo, aluminumMat);
  deckMesh.castShadow = !isSoftwareGl;
  deckMesh.receiveShadow = !isSoftwareGl;
  baseGroup.add(deckMesh);

  const wellMesh = new THREE.Mesh(wellGeo, darkMetalMat);
  wellMesh.position.set(0, 0.046, -0.32);
  baseGroup.add(wellMesh);

  const trackpadMesh = new THREE.Mesh(trackpadGeo, glassTrackpadMat);
  trackpadMesh.position.set(0, 0.048, 0.54);
  baseGroup.add(trackpadMesh);

  const hingeMesh = new THREE.Mesh(hingeGeo, darkMetalMat);
  hingeMesh.rotation.z = Math.PI / 2;
  hingeMesh.position.set(0, 0.052, -0.94);
  baseGroup.add(hingeMesh);

  // Instanced Keycaps (5 rows × 14 cols)
  const keyGeo = new THREE.BoxGeometry(0.135, 0.022, 0.13);
  geometries.push(keyGeo);
  const keyCount = 5 * 14;
  const keysMesh = new THREE.InstancedMesh(keyGeo, keycapMat, keyCount);
  const _kDummy = new THREE.Object3D();
  let kIdx = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 14; c++) {
      _kDummy.position.set(-1.05 + c * 0.161, 0.062, -0.64 + r * 0.158);
      _kDummy.updateMatrix();
      keysMesh.setMatrixAt(kIdx++, _kDummy.matrix);
    }
  }
  keysMesh.instanceMatrix.needsUpdate = true;
  baseGroup.add(keysMesh);

  // Hinged Screen Lid Assembly (pivots from back hinge)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.055, -0.94);
  lidPivot.rotation.x = -0.24; // Opened ergonomic 104° screen angle
  laptopGroup.add(lidPivot);

  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.96, 0);
  lidPivot.add(lidGroup);

  const lidShellGeo = createRoundedBoxGeo(2.86, 1.92, 0.045, 0.11, 0.014);
  lidShellGeo.rotateX(Math.PI / 2);
  const bezelGeo = createRoundedPlaneGeo(2.74, 1.80, 0.07);
  const screenPlaneGeo = createRoundedPlaneGeo(2.60, 1.62, 0.04);
  geometries.push(lidShellGeo, bezelGeo, screenPlaneGeo);

  const lidShell = new THREE.Mesh(lidShellGeo, aluminumMat);
  lidShell.castShadow = !isSoftwareGl;
  lidGroup.add(lidShell);

  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.z = 0.038;
  lidGroup.add(bezelMesh);

  const laptopScreenMesh = new THREE.Mesh(screenPlaneGeo, laptopScreenMat);
  laptopScreenMesh.position.z = 0.042;
  laptopScreenMesh.userData = { interactive: true };
  lidGroup.add(laptopScreenMesh);

  // Back-shell engraved NW ribbon emblem
  const backLogoGroup = new THREE.Group();
  backLogoGroup.position.set(0, 0.04, -0.041);
  backLogoGroup.rotation.y = Math.PI;
  const makeRibbonBar = (pts, mat, zOff) => {
    const s = new THREE.Shape();
    const scale = 0.00072;
    s.moveTo((pts[0][0] - 500) * scale, (500 - pts[0][1]) * scale);
    for (let i = 1; i < pts.length; i++) {
      s.lineTo((pts[i][0] - 500) * scale, (500 - pts[i][1]) * scale);
    }
    s.closePath();
    const g = new THREE.ShapeGeometry(s);
    geometries.push(g);
    const m = new THREE.Mesh(g, mat);
    m.position.z = zOff;
    return m;
  };
  backLogoGroup.add(makeRibbonBar([[244, 280], [328, 280], [502, 720], [418, 720]], skyRimMat, 0));
  backLogoGroup.add(makeRibbonBar([[498, 280], [582, 280], [756, 720], [672, 720]], skyRimMat, 0));
  backLogoGroup.add(makeRibbonBar([[244, 280], [328, 280], [248, 720], [164, 720]], darkMetalMat, 0.002));
  backLogoGroup.add(makeRibbonBar([[498, 280], [582, 280], [502, 720], [418, 720]], darkMetalMat, 0.002));
  backLogoGroup.add(makeRibbonBar([[752, 280], [836, 280], [756, 720], [672, 720]], darkMetalMat, 0.002));
  lidGroup.add(backLogoGroup);

  // 3. Synchronized Companion 3D Smartphone
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(1.52, -0.04, 0.72);
  phoneGroup.rotation.set(-0.18, -0.38, -0.06);
  showcaseGroup.add(phoneGroup);

  const phoneBodyGeo = createRoundedBoxGeo(0.74, 1.48, 0.055, 0.10, 0.014);
  phoneBodyGeo.rotateX(Math.PI / 2);
  const phoneBezelGeo = createRoundedPlaneGeo(0.68, 1.40, 0.08);
  const phoneScreenGeo = createRoundedPlaneGeo(0.63, 1.32, 0.06);
  geometries.push(phoneBodyGeo, phoneBezelGeo, phoneScreenGeo);

  const phoneBody = new THREE.Mesh(phoneBodyGeo, aluminumMat);
  phoneBody.castShadow = !isSoftwareGl;
  phoneGroup.add(phoneBody);

  const phoneBezel = new THREE.Mesh(phoneBezelGeo, bezelMat);
  phoneBezel.position.z = 0.044;
  phoneGroup.add(phoneBezel);

  const phoneScreenMesh = new THREE.Mesh(phoneScreenGeo, phoneScreenMat);
  phoneScreenMesh.position.z = 0.048;
  phoneScreenMesh.userData = { interactive: true };
  phoneGroup.add(phoneScreenMesh);

  // 4. Spatial Translucent Glass UI Widgets (Depth Parallax Cards)
  function createSpatialWidget(mat, pos, rot) {
    const grp = new THREE.Group();
    grp.position.copy(pos);
    grp.rotation.copy(rot);

    const frameGeo = createRoundedBoxGeo(1.18, 0.60, 0.025, 0.05, 0.008);
    frameGeo.rotateX(Math.PI / 2);
    const faceGeo = createRoundedPlaneGeo(1.10, 0.52, 0.03);
    geometries.push(frameGeo, faceGeo);

    const frame = new THREE.Mesh(frameGeo, aluminumMat);
    frame.castShadow = !isSoftwareGl;
    grp.add(frame);

    const face = new THREE.Mesh(faceGeo, mat);
    face.position.z = 0.024;
    grp.add(face);

    return grp;
  }

  const widgetA = createSpatialWidget(
    widgetMatA,
    new THREE.Vector3(1.55, 1.15, -0.35),
    new THREE.Euler(0.05, -0.22, 0)
  );
  const widgetB = createSpatialWidget(
    widgetMatB,
    new THREE.Vector3(-1.55, 0.22, 0.65),
    new THREE.Euler(-0.04, 0.28, 0)
  );
  showcaseGroup.add(widgetA, widgetB);

  // 5. Minimal Architectural Glass Spheres & Delicate Orbital Ring
  const orbGeo1 = new THREE.SphereGeometry(0.18, 32, 32);
  const orbGeo2 = new THREE.SphereGeometry(0.11, 24, 24);
  const accentRingGeo = new THREE.TorusGeometry(2.15, 0.012, 12, 96);
  geometries.push(orbGeo1, orbGeo2, accentRingGeo);

  const orb1 = new THREE.Mesh(orbGeo1, skyGlassMat);
  orb1.position.set(-1.72, 1.25, -0.45);
  const orb2 = new THREE.Mesh(orbGeo2, skyRimMat);
  orb2.position.set(1.88, 0.45, -0.78);
  const accentRing = new THREE.Mesh(accentRingGeo, skyGlassMat);
  accentRing.rotation.set(Math.PI * 0.48, 0.14, 0);
  accentRing.position.set(0, -0.58, 0);
  showcaseGroup.add(orb1, orb2, accentRing);

  // Mode management
  const MODES = ['studio', 'systems', 'commerce'];
  let activeMode = 'studio';
  let isExploded = false;
  let explodeAmount = 0;

  renderDisplayMode(activeMode);

  // Bind crisp external controls
  const modeButtons = document.querySelectorAll('[data-3d-mode]');
  const btnExplode = document.getElementById('ctrl-3d-explode');
  const btnReset = document.getElementById('ctrl-3d-reset');

  function syncButtons() {
    modeButtons.forEach((btn) => {
      const active = btn.getAttribute('data-3d-mode') === activeMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (btnExplode) {
      btnExplode.classList.toggle('active', isExploded);
      btnExplode.setAttribute('aria-pressed', String(isExploded));
    }
  }

  function applyActiveMode(m) {
    if (!m || MODES.indexOf(m) === -1 || m === activeMode) return;
    activeMode = m;
    renderDisplayMode(activeMode);
    syncButtons();
  }

  function emitModeChange() {
    if (typeof window.CustomEvent === 'function') {
      window.dispatchEvent(new window.CustomEvent('novaweb:3dmode', { detail: { mode: activeMode } }));
    }
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.getAttribute('data-3d-mode');
      if (m && m !== activeMode) {
        applyActiveMode(m);
        emitModeChange();
      }
    });
  });

  window.addEventListener('novaweb:set3dmode', (ev) => {
    if (ev && ev.detail && ev.detail.mode) {
      applyActiveMode(ev.detail.mode);
    }
  });

  if (btnExplode) {
    btnExplode.addEventListener('click', () => {
      isExploded = !isExploded;
      syncButtons();
    });
  }

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      isExploded = false;
      camera.position.copy(DEFAULT_CAM_POS);
      controls.target.copy(DEFAULT_TARGET);
      controls.update();
      syncButtons();
    });
  }
  syncButtons();

  // Interactive Raycast (Click laptop or phone screen to cycle showcase modes)
  const interactiveMeshes = [laptopScreenMesh, phoneScreenMesh];
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(-99, -99);
  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let hoveredInteractive = false;
  let lastCast = 0;

  renderer.domElement.addEventListener('pointermove', (ev) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    pointerNdc.set(nx, ny);
    pointerTargetX = THREE.MathUtils.clamp(nx * 0.11, -0.11, 0.11);
    pointerTargetY = THREE.MathUtils.clamp(ny * 0.06, -0.06, 0.06);

    const now = performance.now();
    if (now - lastCast > 70) {
      lastCast = now;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      hoveredInteractive = hits.length > 0;
      renderer.domElement.style.cursor = hoveredInteractive ? 'pointer' : 'grab';
    }
  });

  renderer.domElement.addEventListener('pointerleave', () => {
    pointerTargetX = 0;
    pointerTargetY = 0;
    hoveredInteractive = false;
    renderer.domElement.style.cursor = 'grab';
  });

  let downTime = 0;
  renderer.domElement.addEventListener('pointerdown', () => {
    downTime = performance.now();
  });
  renderer.domElement.addEventListener('click', () => {
    if (performance.now() - downTime < 260 && hoveredInteractive) {
      const nextIdx = (MODES.indexOf(activeMode) + 1) % MODES.length;
      applyActiveMode(MODES[nextIdx]);
      emitModeChange();
    }
  });

  controls.addEventListener('start', () => {
    renderer.domElement.style.cursor = 'grabbing';
  });
  controls.addEventListener('end', () => {
    renderer.domElement.style.cursor = hoveredInteractive ? 'pointer' : 'grab';
  });

  // Resize Handling
  const resizeObserver = new ResizeObserver(() => {
    const w = Math.max(mount.clientWidth || 640, 300);
    const h = Math.max(mount.clientHeight || 480, 280);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  });
  resizeObserver.observe(mount);

  // Off-screen Visibility Guard
  let isVisible = true;
  let frameId = 0;
  let contextLost = false;
  if ('IntersectionObserver' in window) {
    const visObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextVisible = Boolean(entry && entry.isIntersecting);
        if (nextVisible && !isVisible) {
          isVisible = true;
          lastTime = performance.now();
          scheduleNext();
        } else {
          isVisible = nextVisible;
        }
      },
      { threshold: 0.05 }
    );
    visObserver.observe(container);
  }

  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
    if (frameId) {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    }
    if (fallback) fallback.style.display = 'flex';
    if (controlsBar) controlsBar.style.display = 'none';
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    if (fallback) fallback.style.display = 'none';
    if (controlsBar) controlsBar.style.display = 'flex';
    lastTime = performance.now();
    scheduleNext();
  });

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  function afterDraw(cb) {
    try {
      const gl = renderer.getContext();
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
        return;
      }
    } catch (e) {}
    frameId = window.setTimeout(cb, 80);
  }

  let elapsed = 0;
  let lastTime = performance.now();

  function updateScene(dt) {
    elapsed += dt;
    explodeAmount = THREE.MathUtils.damp(explodeAmount, isExploded ? 1 : 0, 6.5, dt);

    const floatY = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.055;
    const microBob = prefersReducedMotion ? 0 : Math.cos(elapsed * 1.45) * 0.045;

    // Gentle floating workstation
    laptopGroup.position.y = -0.35 + floatY;
    lidPivot.position.z = -0.94 - explodeAmount * 0.34;
    lidPivot.position.y = 0.055 + explodeAmount * 0.28;
    keysMesh.position.y = explodeAmount * 0.14;

    // Companion phone depth separation
    phoneGroup.position.set(
      1.52 + explodeAmount * 0.36,
      -0.04 + microBob + explodeAmount * 0.12,
      0.72 + explodeAmount * 0.28
    );

    // Floating depth widgets
    widgetA.position.set(
      1.55 + explodeAmount * 0.38,
      1.15 + floatY * 1.2 + explodeAmount * 0.25,
      -0.35 - explodeAmount * 0.25
    );
    widgetB.position.set(
      -1.55 - explodeAmount * 0.38,
      0.22 - microBob * 1.1 + explodeAmount * 0.18,
      0.65 + explodeAmount * 0.32
    );

    // Subtle glass orb drift
    orb1.position.y = 1.25 + Math.sin(elapsed * 0.9) * 0.1;
    orb2.position.y = 0.45 + Math.cos(elapsed * 1.1) * 0.09;
    if (!prefersReducedMotion) {
      accentRing.rotation.z += dt * 0.14;
    }

    // Subtle cursor magnetic parallax
    showcaseGroup.rotation.y = THREE.MathUtils.damp(
      showcaseGroup.rotation.y,
      pointerTargetX,
      5,
      dt
    );
    showcaseGroup.rotation.x = THREE.MathUtils.damp(
      showcaseGroup.rotation.x,
      -pointerTargetY,
      5,
      dt
    );
  }

  function scheduleNext() {
    if (!isVisible || contextLost) return;
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  function tick() {
    if (!isVisible || contextLost) return;
    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    updateScene(dt);
    controls.update();
    renderer.render(scene, camera);
    scheduleNext();
  }

  updateScene(0.016);
  renderer.render(scene, camera);
  scheduleNext();

  window.addEventListener('pagehide', () => {
    if (frameId) {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    }
    resizeObserver.disconnect();
    controls.dispose();
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
    envRT.dispose();
    renderer.dispose();
  });
})();
