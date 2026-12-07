import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type { AccentTheme, Lang } from '../../data/novawebData';

export interface LogoJourneyPose {
  xVw: number;
  yVh: number;
  scaleFactor: number;
  rotDeg: number;
}

interface StudioMonolithStageProps {
  variant?: 'hero' | 'closing';
  progressRef: React.RefObject<number>;
  hubProgressRef?: React.RefObject<number>;
  journeyPoseRef?: React.RefObject<LogoJourneyPose>;
  closingProgressRef?: React.RefObject<number>;
  isDark: boolean;
  accent: AccentTheme;
  lang?: Lang;
  isStageActive?: boolean;
  isClosingActive?: boolean;
  onMetricsUpdate?: (metrics: { lidWidthPx: number; lidCenterY: number; wordOpacity: number }) => void;
}

const ACCENT_HEX: Record<AccentTheme, { day: number; night: number; baseDay: number; baseNight: number }> = {
  jade: { day: 0x0e9f72, night: 0x52e5ab, baseDay: 0xffffff, baseNight: 0x070a09 },
  sky: { day: 0x2a72ea, night: 0x5c9dff, baseDay: 0xffffff, baseNight: 0x070a09 },
  ember: { day: 0xe2591b, night: 0xff8a4c, baseDay: 0xffffff, baseNight: 0x070a09 },
  rose: { day: 0xe23a6e, night: 0xff6f9c, baseDay: 0xffffff, baseNight: 0x070a09 },
};

const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _screenPos = new THREE.Vector3();
const _screenNormal = new THREE.Vector3();
const _targetBg = new THREE.Color();
const _targetAccent = new THREE.Color();
const _dummy = new THREE.Object3D();

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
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

/**
 * Helper to create an extruded 3D parallelogram ribbon from 4 SVG coordinates mapped to 3D emblem space.
 */
function buildFacetExtrude(
  pts: [number, number][],
  depth: number,
  material: THREE.Material,
  scale = 0.022,
): THREE.Mesh {
  const shape = new THREE.Shape();
  pts.forEach(([sx, sy], i) => {
    const x = (sx - 16) * scale;
    const y = (16 - sy) * scale;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  return new THREE.Mesh(geo, material);
}

/**
 * Builds the 3D Novaweb 5-facet folded ribbon logo mark for the closed laptop lid,
 * fusing N and W simultaneously into a freestanding sculpted architectural emblem.
 */
function createNovaweb3DEmblem(
  metalMat: THREE.Material,
  accentGlowMat: THREE.Material,
): THREE.Group {
  const emblemGroup = new THREE.Group();

  // Recessed glowing accent down-bridges (N diagonal & W valleys)
  const bridge1 = buildFacetExtrude(
    [
      [6, 7.5],
      [9.2, 7.5],
      [16, 24.5],
      [12.8, 24.5],
    ],
    0.015,
    accentGlowMat,
  );
  const bridge2 = buildFacetExtrude(
    [
      [16, 7.5],
      [19.2, 7.5],
      [26, 24.5],
      [22.8, 24.5],
    ],
    0.015,
    accentGlowMat,
  );
  emblemGroup.add(bridge1, bridge2);

  // Raised machined metal upward pillars (completing both N and W)
  const pillar1 = buildFacetExtrude(
    [
      [2.8, 24.5],
      [6, 7.5],
      [9.2, 7.5],
      [6, 24.5],
    ],
    0.021,
    metalMat,
  );
  const pillar2 = buildFacetExtrude(
    [
      [12.8, 24.5],
      [16, 7.5],
      [19.2, 7.5],
      [16, 24.5],
    ],
    0.021,
    metalMat,
  );
  const pillar3 = buildFacetExtrude(
    [
      [22.8, 24.5],
      [26, 7.5],
      [29.2, 7.5],
      [26, 24.5],
    ],
    0.021,
    metalMat,
  );
  emblemGroup.add(pillar1, pillar2, pillar3);

  return emblemGroup;
}

function fillFacetCentered(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  centerX: number,
  centerY: number,
  svgMidX: number,
  scaleFactor: number,
) {
  ctx.beginPath();
  pts.forEach(([sx, sy], i) => {
    const x = centerX + (sx - svgMidX) * scaleFactor;
    const y = centerY + (sy - 16) * scaleFactor;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
}

function getFullZoomDistance(aspect: number): number {
  const safeAspect = Math.max(aspect, 0.35);
  // Keep vertical visible half-height strictly inside screen plane (halfH = 0.95) so bezels never show on portrait mobile
  return Math.min(2.48, 1.3 / (0.32492 * safeAspect));
}

function paintLogoMorphScreenCanvas(
  canvas: HTMLCanvasElement,
  accentHex: string,
  isDark: boolean,
  _lang: Lang,
  morphT: number,
  hubShrinkT: number,
  logoScaleTarget: number,
  shiftCanvasX: number,
  shiftCanvasY: number,
  rotRad: number,
  hideDomainTagT: number,
  visibleCanvasW: number,
) {
  const ctx = canvas.getContext('2d')!;
  const W = canvas.width;
  const H = canvas.height;
  const cx = W / 2;
  const cy = H / 2;
  const resScale = W / 1536;
  const fitWordMult = Math.min(1, Math.max(0.42, (visibleCanvasW * 0.84) / (820 * resScale)));

  // White screen background in Day mode, deep obsidian black in Night mode
  ctx.fillStyle = isDark ? '#070a09' : '#ffffff';
  ctx.fillRect(0, 0, W, H);

  const logoCx = cx + shiftCanvasX;
  const logoCy = cy + shiftCanvasY;

  // Subtle ambient emerald glow tracking seamlessly with the Logo wherever it travels
  const glowRadius = THREE.MathUtils.lerp(170 + morphT * 430, 175, hubShrinkT) * resScale;
  const radial = ctx.createRadialGradient(logoCx, logoCy, 10 * resScale, logoCx, logoCy, glowRadius);
  if (isDark) {
    radial.addColorStop(0, `${accentHex}${hubShrinkT > 0.2 ? '2a' : morphT > 0.45 ? '36' : '16'}`);
    radial.addColorStop(1, 'rgba(7,10,9,0)');
  } else {
    radial.addColorStop(0, `${accentHex}${hubShrinkT > 0.2 ? '1c' : morphT > 0.45 ? '22' : '10'}`);
    radial.addColorStop(1, 'rgba(255,255,255,0)');
  }
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, W, H);

  // Minimal screen border hairline (fades out cleanly before fullscreen zoom)
  const borderFade = 1 - THREE.MathUtils.smoothstep(morphT, 0.58, 0.88);
  if (borderFade > 0.02) {
    ctx.strokeStyle = isDark
      ? `rgba(255,255,255,${(0.07 * borderFade).toFixed(3)})`
      : `rgba(11,12,12,${(0.07 * borderFade).toFixed(3)})`;
    ctx.lineWidth = 2 * resScale;
    drawRoundedRect(ctx, 48 * resScale, 42 * resScale, W - 96 * resScale, H - 84 * resScale, 24 * resScale);
    ctx.stroke();
  }

  const othersAlpha = Math.max(0, 1 - Math.max(0, (morphT - 0.14) / 0.28));
  const mergeT = Math.min(1, Math.max(0, (morphT - 0.42) / 0.44));
  const easeMerge = mergeT * mergeT * (3 - 2 * mergeT);

  const letters = ['N', 'O', 'V', 'A', 'W', 'E', 'B'];
  ctx.font = `700 ${Math.round(116 * resScale * fitWordMult)}px "Plus Jakarta Sans", sans-serif`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';

  const hMetrics = ctx.measureText('H');
  const capHeight =
    hMetrics.actualBoundingBoxAscent > 14 * resScale
      ? hMetrics.actualBoundingBoxAscent
      : 84 * resScale * fitWordMult;
  const scaleWord = capHeight / 17.0;
  const scaleLogo = Math.min(12.6 * resScale, (visibleCanvasW * 0.42) / 26.4);

  const letterGap = 16 * resScale * fitWordMult;
  const widths = letters.map((ch) => {
    if (ch === 'N') return 16.4 * scaleWord;
    if (ch === 'W') return 23.2 * scaleWord;
    return ctx.measureText(ch).width;
  });
  const totalW = widths.reduce((sum, w) => sum + w, 0) + letterGap * (letters.length - 1);
  let cursorX = cx - totalW / 2;

  const letterPositions = letters.map((ch, idx) => {
    const x = cursorX + widths[idx] / 2;
    cursorX += widths[idx] + letterGap;
    return { ch, x };
  });

  const wordCenterY = cy - 10 * resScale;
  const baselineY = wordCenterY + capHeight / 2;
  const primaryInk = isDark ? '#ffffff' : '#0b0c0c';

  // 1. Draw "O V A E B" fading away smoothly
  if (othersAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = othersAlpha;
    ctx.fillStyle = primaryInk;
    const driftY = (1 - othersAlpha) * 28 * resScale;
    letterPositions.forEach(({ ch, x }) => {
      if (ch === 'N' || ch === 'W') return;
      ctx.fillText(ch, x, baselineY + driftY);
    });
    ctx.restore();
  }

  // 2. Glide & scale stylized N and W -> Logo shrinks & glides continuously across sections
  const mergedScale = THREE.MathUtils.lerp(scaleWord, scaleLogo, easeMerge);
  const curScale = THREE.MathUtils.lerp(mergedScale, logoScaleTarget, hubShrinkT);
  const curY = THREE.MathUtils.lerp(wordCenterY, logoCy, easeMerge);

  const nStartX = letterPositions[0].x;
  const wStartX = letterPositions[4].x;
  const nTargetX = logoCx + (11.0 - 16) * curScale;
  const wTargetX = logoCx + (17.6 - 16) * curScale;

  const nCenterX = THREE.MathUtils.lerp(nStartX, nTargetX, easeMerge);
  const wCenterX = THREE.MathUtils.lerp(wStartX, wTargetX, easeMerge);

  ctx.save();
  if (Math.abs(rotRad) > 0.0005 && easeMerge > 0.95) {
    ctx.translate(logoCx, logoCy);
    ctx.rotate(rotRad);
    ctx.translate(-logoCx, -logoCy);
  }

  // Draw accent down-bridges first (so white upward pillars layer cleanly on top)
  ctx.fillStyle = accentHex;
  // N diagonal bridge
  fillFacetCentered(
    ctx,
    [
      [6, 7.5],
      [9.2, 7.5],
      [16, 24.5],
      [12.8, 24.5],
    ],
    nCenterX,
    curY,
    11.0,
    curScale,
  );
  // W left & right bridges (left bridge aligns onto N's bridge as easeMerge -> 1)
  fillFacetCentered(
    ctx,
    [
      [6, 7.5],
      [9.2, 7.5],
      [16, 24.5],
      [12.8, 24.5],
    ],
    wCenterX,
    curY,
    17.6,
    curScale,
  );
  fillFacetCentered(
    ctx,
    [
      [16, 7.5],
      [19.2, 7.5],
      [26, 24.5],
      [22.8, 24.5],
    ],
    wCenterX,
    curY,
    17.6,
    curScale,
  );

  // Draw crisp foreground upward pillars on top (white in Night, deep ink in Day)
  ctx.fillStyle = primaryInk;
  // N left & right pillars
  fillFacetCentered(
    ctx,
    [
      [2.8, 24.5],
      [6, 7.5],
      [9.2, 7.5],
      [6, 24.5],
    ],
    nCenterX,
    curY,
    11.0,
    curScale,
  );
  fillFacetCentered(
    ctx,
    [
      [12.8, 24.5],
      [16, 7.5],
      [19.2, 7.5],
      [16, 24.5],
    ],
    nCenterX,
    curY,
    11.0,
    curScale,
  );
  // W middle & right pillars (middle pillar locks onto N's right pillar as easeMerge -> 1)
  fillFacetCentered(
    ctx,
    [
      [12.8, 24.5],
      [16, 7.5],
      [19.2, 7.5],
      [16, 24.5],
    ],
    wCenterX,
    curY,
    17.6,
    curScale,
  );
  fillFacetCentered(
    ctx,
    [
      [22.8, 24.5],
      [26, 7.5],
      [29.2, 7.5],
      [26, 24.5],
    ],
    wCenterX,
    curY,
    17.6,
    curScale,
  );

  // Subtle Novaweb domain tag appears beneath completed logo then fades out cleanly as Hub forms
  const tagIn = Math.min(1, Math.max(0, (morphT - 0.7) / 0.16));
  const tagOut = 1 - THREE.MathUtils.smoothstep(hideDomainTagT, 0.02, 0.18);
  const tagAlpha = tagIn * tagOut;
  if (tagAlpha > 0.04) {
    ctx.save();
    ctx.globalAlpha = tagAlpha * 0.85;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.75)' : 'rgba(11,12,12,0.62)';
    const tagSize = Math.round(22 * resScale * Math.max(0.75, fitWordMult));
    ctx.font = `500 ${tagSize}px monospace`;
    const tagOffsetY = (115 + 80 * fitWordMult + (1 - tagIn) * 14) * resScale;
    ctx.fillText('novawebdv.com', logoCx, logoCy + tagOffsetY);
    ctx.restore();
  }
  ctx.restore();
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.48)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.16)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function StudioMonolithStage({
  variant = 'hero',
  progressRef,
  hubProgressRef,
  journeyPoseRef,
  closingProgressRef,
  isDark,
  accent,
  lang = 'ar',
  isStageActive = true,
  isClosingActive = false,
  onMetricsUpdate,
}: StudioMonolithStageProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [contextLost, setContextLost] = useState(false);

  const stateRef = useRef({
    isDark,
    accent,
    lang,
    isStageActive,
    isClosingActive,
    hubProgressRef,
    journeyPoseRef,
    closingProgressRef,
    onMetricsUpdate,
  });
  stateRef.current = {
    isDark,
    accent,
    lang,
    isStageActive,
    isClosingActive,
    hubProgressRef,
    journeyPoseRef,
    closingProgressRef,
    onMetricsUpdate,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const initialColors = ACCENT_HEX[stateRef.current.accent];
    const initialBgHex = stateRef.current.isDark ? initialColors.baseNight : initialColors.baseDay;
    scene.background = new THREE.Color(initialBgHex);
    scene.fog = new THREE.FogExp2(initialBgHex, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 2.25, 6.2);
    camera.lookAt(0, -0.2, 0);

    const keyLight = new THREE.DirectionalLight(0xfff5ea, 2.1);
    keyLight.position.set(4.2, 6.5, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -4.2;
      keyLight.shadow.camera.right = 4.2;
      keyLight.shadow.camera.top = 4.2;
      keyLight.shadow.camera.bottom = -4.2;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xe4effc, 0x262d2a, 1.15);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(initialColors.night, 2.3);
    rimLight.position.set(-4.0, 3.0, -4.5);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const rectSoftbox = new THREE.RectAreaLight(0xffffff, 1.8, 5.0, 2.2);
      rectSoftbox.position.set(0, 4.4, 2.8);
      rectSoftbox.lookAt(0, 0.3, 0);
      scene.add(rectSoftbox);
    }

    const shadowTex = createRadialShadowTexture();
    const contactShadowGeo = new THREE.PlaneGeometry(5.2, 3.8);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: stateRef.current.isDark ? 0.62 : 0.34,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -0.56;
    scene.add(contactShadow);

    const monolithGroup = new THREE.Group();
    monolithGroup.position.set(0, -0.45, 0);
    scene.add(monolithGroup);

    // High-DPI 2K Offscreen Canvas for kinetic text -> Novaweb logo morph inside 3D screen
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 2048;
    screenCanvas.height = 1280;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const screenTexture = new THREE.CanvasTexture(screenCanvas);
    screenTexture.colorSpace = THREE.SRGBColorSpace;
    screenTexture.anisotropy = maxAniso;

    const computeScreenMetrics = () => {
      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      const aspect = cw / Math.max(ch, 1);
      const dFull = getFullZoomDistance(aspect);
      const worldHeightVisible = 2 * dFull * Math.tan(THREE.MathUtils.degToRad(18));
      const cssPxPerWorldUnit = ch / Math.max(worldHeightVisible, 0.1);
      const canvasPxPerWorldUnit = screenCanvas.height / 1.9;
      const baseHubWidthPx = cw < 768 ? 46 : 58;
      const pxToCanvasRatio = canvasPxPerWorldUnit / Math.max(cssPxPerWorldUnit, 0.01);
      const baseHubCanvasScale = (baseHubWidthPx * pxToCanvasRatio) / 26.4;
      const vwToCanvas = (cw / 100) * pxToCanvasRatio;
      const vhToCanvas = (ch / 100) * pxToCanvasRatio;
      const visibleCanvasW = cw * pxToCanvasRatio;
      return { baseHubCanvasScale, vwToCanvas, vhToCanvas, visibleCanvasW };
    };

    let currentMorphT = variant === 'hero' ? 0 : 1;
    let currentShrinkT = 0;
    let currentScaleMult = 1;
    let currentShiftX = 0;
    let currentShiftY = 0;
    let currentRotRad = 0;
    let currentHideTagT = 0;

    let lastPaintedMorph = -1;
    let lastPaintedShrink = -1;
    let lastPaintedScale = -1;
    let lastPaintedX = -9999;
    let lastPaintedY = -9999;
    let lastPaintedRot = -9999;
    let lastMetrics = computeScreenMetrics();

    const repaintScreen = (
      morphVal: number,
      shrinkVal: number,
      scaleMult: number,
      xVw: number,
      yVh: number,
      rotDeg: number,
      hideTagVal: number,
    ) => {
      const dark = stateRef.current.isDark;
      const palette = ACCENT_HEX[stateRef.current.accent];
      const accentStr = '#' + (dark ? palette.night : palette.day).toString(16).padStart(6, '0');
      lastMetrics = computeScreenMetrics();
      const targetCanvasScale = lastMetrics.baseHubCanvasScale * scaleMult;
      const shiftCanvasX = xVw * lastMetrics.vwToCanvas;
      const shiftCanvasY = yVh * lastMetrics.vhToCanvas;
      const rotRad = (rotDeg * Math.PI) / 180;

      paintLogoMorphScreenCanvas(
        screenCanvas,
        accentStr,
        dark,
        stateRef.current.lang,
        morphVal,
        shrinkVal,
        targetCanvasScale,
        shiftCanvasX,
        shiftCanvasY,
        rotRad,
        hideTagVal,
        lastMetrics.visibleCanvasW,
      );
      screenTexture.needsUpdate = true;
      lastPaintedMorph = morphVal;
      lastPaintedShrink = shrinkVal;
      lastPaintedScale = scaleMult;
      lastPaintedX = xVw;
      lastPaintedY = yVh;
      lastPaintedRot = rotDeg;
    };

    repaintScreen(currentMorphT, currentShrinkT, currentScaleMult, 0, 0, 0, 0);

    const aluminumMat = new THREE.MeshPhysicalMaterial({
      color: stateRef.current.isDark ? 0x2d3230 : 0xd7dad7,
      metalness: 0.92,
      roughness: 0.22,
      anisotropy: 0.85,
      anisotropyRotation: 0.15,
      clearcoat: 0.22,
      clearcoatRoughness: 0.18,
    });

    const darkAnodizedMat = new THREE.MeshStandardMaterial({
      color: 0x151817,
      metalness: 0.48,
      roughness: 0.58,
    });

    const emblemMetalMat = new THREE.MeshPhysicalMaterial({
      color: stateRef.current.isDark ? 0xffffff : 0x1c211f,
      metalness: 0.86,
      roughness: 0.15,
      clearcoat: 0.85,
    });

    const glassTrackpadMat = new THREE.MeshPhysicalMaterial({
      color: stateRef.current.isDark ? 0x1b201e : 0xc0c5c1,
      metalness: 0.12,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });

    const initialAccentHex = stateRef.current.isDark ? initialColors.night : initialColors.day;
    const accentGlowMat = new THREE.MeshStandardMaterial({
      color: initialAccentHex,
      emissive: initialAccentHex,
      emissiveIntensity: stateRef.current.isDark ? 1.7 : 0.75,
      roughness: 0.2,
      metalness: 0.2,
    });

    const screenMat = new THREE.MeshBasicMaterial({
      map: screenTexture,
      toneMapped: false,
      fog: false,
    });

    // 1. Base Unibody Deck
    const baseW = 3.16;
    const baseD = 2.12;
    const baseShape = createRoundedRectShape(baseW, baseD, 0.14);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 4,
    });
    baseGeo.rotateX(Math.PI / 2);
    baseGeo.computeTangents();
    const baseMesh = new THREE.Mesh(baseGeo, aluminumMat);
    baseMesh.castShadow = !isSoftwareGl;
    baseMesh.receiveShadow = !isSoftwareGl;
    monolithGroup.add(baseMesh);

    // 2. Recessed Keyboard Well
    const wellShape = createRoundedRectShape(2.62, 0.94, 0.05);
    const wellGeo = new THREE.ShapeGeometry(wellShape);
    wellGeo.rotateX(-Math.PI / 2);
    const wellMesh = new THREE.Mesh(wellGeo, darkAnodizedMat);
    wellMesh.position.set(0, 0.022, -0.34);
    wellMesh.receiveShadow = !isSoftwareGl;
    monolithGroup.add(wellMesh);

    // 3. InstancedMesh Keyboard Keys
    const keyGeo = new THREE.BoxGeometry(0.17, 0.018, 0.135);
    const keysInstanced = new THREE.InstancedMesh(keyGeo, darkAnodizedMat, 60);
    let kIdx = 0;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 12; c++) {
        _dummy.position.set(-1.1 + c * 0.2, 0.028, -0.68 + r * 0.165);
        _dummy.updateMatrix();
        keysInstanced.setMatrixAt(kIdx++, _dummy.matrix);
      }
    }
    keysInstanced.instanceMatrix.needsUpdate = true;
    keysInstanced.computeBoundingSphere();
    monolithGroup.add(keysInstanced);

    // 4. Glass Trackpad
    const padShape = createRoundedRectShape(1.14, 0.66, 0.05);
    const padGeo = new THREE.ShapeGeometry(padShape);
    padGeo.rotateX(-Math.PI / 2);
    const padMesh = new THREE.Mesh(padGeo, glassTrackpadMat);
    padMesh.position.set(0, 0.022, 0.55);
    monolithGroup.add(padMesh);

    // 5. Front Lip Accent Light Bar
    const lipGeo = new THREE.BoxGeometry(0.84, 0.012, 0.024);
    const lipMesh = new THREE.Mesh(lipGeo, accentGlowMat);
    lipMesh.position.set(0, -0.022, baseD / 2 + 0.012);
    monolithGroup.add(lipMesh);

    // 6. Hinge Assembly
    const hingeGroup = new THREE.Group();
    hingeGroup.position.set(0, 0.036, -baseD / 2 + 0.03);
    monolithGroup.add(hingeGroup);

    const hingeBarrelGeo = new THREE.CylinderGeometry(0.034, 0.034, 2.26, 24);
    hingeBarrelGeo.rotateZ(Math.PI / 2);
    const hingeBarrel = new THREE.Mesh(hingeBarrelGeo, darkAnodizedMat);
    hingeGroup.add(hingeBarrel);

    const bearingGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.12, 20);
    bearingGeo.rotateZ(Math.PI / 2);
    const leftBearing = new THREE.Mesh(bearingGeo, aluminumMat);
    leftBearing.position.x = -1.17;
    const rightBearing = new THREE.Mesh(bearingGeo, aluminumMat);
    rightBearing.position.x = 1.17;
    hingeGroup.add(leftBearing, rightBearing);

    // 7. Hinged Upper Lid Group (+Math.PI/2 - 0.01 = CLOSED flat; -0.15 = OPEN)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.018, 0);
    lidPivot.rotation.x = variant === 'hero' ? Math.PI / 2 - 0.01 : -0.16;
    hingeGroup.add(lidPivot);

    const lidShape = createRoundedRectShape(baseW, baseD, 0.14);
    const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 4,
    });
    lidGeo.translate(0, baseD / 2, -0.02);
    lidGeo.computeTangents();
    const lidMesh = new THREE.Mesh(lidGeo, aluminumMat);
    lidMesh.castShadow = !isSoftwareGl;
    lidPivot.add(lidMesh);

    // 8. Bespoke 3D Novaweb Logo Emblem centered on the back of the closed laptop lid
    const lidEmblem = createNovaweb3DEmblem(emblemMetalMat, accentGlowMat);
    lidEmblem.position.set(0, baseD / 2, -0.037);
    lidEmblem.rotation.y = Math.PI; // Facing outward (-Z in upright local space -> +Y when closed!)
    // Flip X after Y-180 rotation so N reads upright when viewing the closed laptop from the front
    lidEmblem.rotation.z = Math.PI;
    lidPivot.add(lidEmblem);

    // 9. Inner Glass Bezel
    const bezelShape = createRoundedRectShape(baseW - 0.14, baseD - 0.14, 0.09);
    const bezelGeo = new THREE.ShapeGeometry(bezelShape);
    const bezelMesh = new THREE.Mesh(bezelGeo, darkAnodizedMat);
    bezelMesh.position.set(0, baseD / 2, 0.035);
    lidPivot.add(bezelMesh);

    // 10. High-DPI Display Screen
    const screenGeo = new THREE.PlaneGeometry(baseW - 0.22, baseD - 0.22);
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, baseD / 2 + 0.01, 0.038);
    lidPivot.add(screenMesh);

    // 11. Precision Top-Bezel Optical Camera Housing
    const camLensGeo = new THREE.CircleGeometry(0.018, 20);
    const camLensMesh = new THREE.Mesh(camLensGeo, glassTrackpadMat);
    camLensMesh.position.set(0, baseD - 0.042, 0.037);
    lidPivot.add(camLensMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      pointerY = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      repaintScreen(
        currentMorphT,
        currentShrinkT,
        currentScaleMult,
        currentShiftX,
        currentShiftY,
        currentRotRad,
        currentHideTagT,
      );
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let lastDark = stateRef.current.isDark;
    let lastAccent = stateRef.current.accent;
    let lastLang = stateRef.current.lang;
    let smoothProgress = progressRef.current ?? 0;
    let smoothHub = hubProgressRef?.current ?? 0;
    let smoothClose = closingProgressRef?.current ?? 0;
    let smoothXVw = 0;
    let smoothYVh = 0;
    let smoothScaleMult = 1;
    let smoothRotDeg = 0;
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function refreshAppearance(dark: boolean, acc: AccentTheme) {
      const palette = ACCENT_HEX[acc];
      const accentColor = dark ? palette.night : palette.day;
      const bgColor = dark ? palette.baseNight : palette.baseDay;

      _targetBg.setHex(bgColor);
      _targetAccent.setHex(accentColor);

      scene.background = _targetBg.clone();
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_targetBg);
      }

      aluminumMat.color.setHex(dark ? 0x2d3230 : 0xd7dad7);
      emblemMetalMat.color.setHex(dark ? 0xffffff : 0x1c211f);
      glassTrackpadMat.color.setHex(dark ? 0x1b201e : 0xc0c5c1);
      accentGlowMat.color.copy(_targetAccent);
      accentGlowMat.emissive.copy(_targetAccent);
      accentGlowMat.emissiveIntensity = dark ? 1.7 : 0.75;
      rimLight.color.copy(_targetAccent);
      contactShadowMat.opacity = dark ? 0.62 : 0.28;
      repaintScreen(
        currentMorphT,
        currentShrinkT,
        currentScaleMult,
        currentShiftX,
        currentShiftY,
        currentRotRad,
        currentHideTagT,
      );
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const {
        isDark: curDark,
        accent: curAccent,
        lang: curLang,
        isStageActive: stageActive,
        isClosingActive: closingActive,
        hubProgressRef: curHubRef,
        journeyPoseRef: curJourneyRef,
        closingProgressRef: curClosingRef,
        onMetricsUpdate: reportMetrics,
      } = stateRef.current;

      if (!stageActive) {
        smoothProgress = THREE.MathUtils.clamp(progressRef.current ?? 0, 0, 1);
        smoothHub = THREE.MathUtils.clamp(curHubRef?.current ?? 0, 0, 1);
        smoothClose = THREE.MathUtils.clamp(curClosingRef?.current ?? 0, 0, 1);
        if (isSoftwareGl) {
          frameId = window.setTimeout(tick, 120);
        } else {
          frameId = requestAnimationFrame(tick);
        }
        return;
      }

      const rawProg = THREE.MathUtils.clamp(progressRef.current ?? 0, 0, 1);
      const rawHub = THREE.MathUtils.clamp(curHubRef?.current ?? 0, 0, 1);
      const rawClose = THREE.MathUtils.clamp(curClosingRef?.current ?? 0, 0, 1);
      const pose = curJourneyRef?.current;

      smoothProgress = THREE.MathUtils.damp(smoothProgress, rawProg, 7.5, delta);
      smoothHub = THREE.MathUtils.damp(smoothHub, rawHub, 14, delta);
      smoothClose = THREE.MathUtils.damp(smoothClose, rawClose, 7.5, delta);

      const targetXVw = closingActive ? 0 : pose?.xVw ?? 0;
      const targetYVh = closingActive ? 0 : pose?.yVh ?? 0;
      const targetScale = closingActive ? 1 : pose?.scaleFactor ?? 1;
      const targetRot = closingActive ? 0 : pose?.rotDeg ?? 0;

      smoothXVw = THREE.MathUtils.damp(smoothXVw, targetXVw, 12, delta);
      smoothYVh = THREE.MathUtils.damp(smoothYVh, targetYVh, 12, delta);
      smoothScaleMult = THREE.MathUtils.damp(smoothScaleMult, targetScale, 12, delta);
      smoothRotDeg = THREE.MathUtils.damp(smoothRotDeg, targetRot, 12, delta);

      const heroOpenT = THREE.MathUtils.smoothstep(smoothProgress, 0.02, 0.48);
      const heroZoomT = THREE.MathUtils.smoothstep(smoothProgress, 0.48, 0.96);

      // Closing phase: zoom out from the fullscreen logo, reveal laptop on matching Day/Night backdrop, then close lid
      const unzoomT = THREE.MathUtils.smoothstep(smoothClose, 0.04, 0.5);
      const closeLidT = THREE.MathUtils.smoothstep(smoothClose, 0.4, 0.78);

      const effectiveDark = curDark;
      if (effectiveDark !== lastDark || curAccent !== lastAccent || curLang !== lastLang) {
        lastDark = effectiveDark;
        lastAccent = curAccent;
        lastLang = curLang;
        refreshAppearance(effectiveDark, curAccent);
      }

      if (variant === 'hero') {
        const openT = heroOpenT * (1 - closeLidT);
        const zoomT = heroZoomT * (1 - unzoomT);

        lidPivot.rotation.x = THREE.MathUtils.lerp(Math.PI / 2 - 0.01, -0.15, openT);

        // Smoothly drive the single WebGL Logo: Hero morph -> Hub shrink -> Continuous journey -> Closing return
        currentMorphT = THREE.MathUtils.smoothstep(smoothProgress, 0.28, 0.88);
        const hubShrink = THREE.MathUtils.smoothstep(smoothHub, 0.0, 0.28);
        const closeExpand = 1 - THREE.MathUtils.smoothstep(smoothClose, 0.0, 0.16);
        const pastHeroHub =
          smoothHub > 0.01 ||
          Math.abs(smoothXVw) > 0.1 ||
          Math.abs(smoothYVh) > 0.1 ||
          Math.abs(smoothScaleMult - 1) > 0.01;
        currentShrinkT = pastHeroHub ? Math.max(hubShrink, Math.min(1, smoothHub * 4)) * closeExpand : 0;

        currentScaleMult = THREE.MathUtils.lerp(1, smoothScaleMult, currentShrinkT);
        currentShiftX = smoothXVw;
        currentShiftY = smoothYVh;
        currentRotRad = smoothRotDeg;
        currentHideTagT = Math.max(hubShrink, currentShrinkT);

        if (
          Math.abs(currentMorphT - lastPaintedMorph) > 0.004 ||
          Math.abs(currentShrinkT - lastPaintedShrink) > 0.003 ||
          Math.abs(currentScaleMult - lastPaintedScale) > 0.005 ||
          Math.abs(currentShiftX - lastPaintedX) > 0.05 ||
          Math.abs(currentShiftY - lastPaintedY) > 0.05 ||
          Math.abs(currentRotRad - lastPaintedRot) > 0.1
        ) {
          repaintScreen(
            currentMorphT,
            currentShrinkT,
            currentScaleMult,
            currentShiftX,
            currentShiftY,
            currentRotRad,
            currentHideTagT,
          );
        }

        const parallaxWeight = 1 - zoomT;
        monolithGroup.position.y = THREE.MathUtils.lerp(-0.62, -0.34, openT);
        monolithGroup.rotation.y = (pointerX * 0.12 + Math.sin(elapsed * 0.45) * 0.025) * parallaxWeight;
        monolithGroup.rotation.x = THREE.MathUtils.lerp(0.1, 0.0, zoomT) + pointerY * 0.04 * parallaxWeight;

        monolithGroup.updateMatrixWorld(true);
        screenMesh.getWorldPosition(_screenPos);
        screenMesh.getWorldDirection(_screenNormal);

        const aspect = camera.aspect || 1.6;
        const portraitPull = aspect < 0.95 ? Math.min(1.88, 0.95 / Math.max(aspect, 0.45)) : 1;
        const dFull = getFullZoomDistance(aspect);

        const fullCamX = _screenPos.x + _screenNormal.x * dFull;
        const fullCamY = _screenPos.y + _screenNormal.y * dFull;
        const fullCamZ = _screenPos.z + _screenNormal.z * dFull;

        const camZOpen = THREE.MathUtils.lerp(5.8 * portraitPull, 4.9 * portraitPull, openT);
        const camYOpen = THREE.MathUtils.lerp(
          2.05 * (1 + (portraitPull - 1) * 0.58),
          1.38 * (1 + (portraitPull - 1) * 0.52),
          openT,
        );
        const lookYOpen = THREE.MathUtils.lerp(-0.22, 0.36, openT);

        camera.position.set(
          THREE.MathUtils.lerp(0, fullCamX, zoomT),
          THREE.MathUtils.lerp(camYOpen, fullCamY, zoomT),
          THREE.MathUtils.lerp(camZOpen, fullCamZ, zoomT),
        );
        _lookTarget.set(
          THREE.MathUtils.lerp(0, _screenPos.x, zoomT),
          THREE.MathUtils.lerp(lookYOpen, _screenPos.y, zoomT),
          THREE.MathUtils.lerp(0.0, _screenPos.z, zoomT),
        );
        camera.lookAt(_lookTarget);

        if (reportMetrics) {
          _vecA.set(-baseW / 2, baseD * 0.74, 0).applyMatrix4(lidPivot.matrixWorld).project(camera);
          _vecB.set(baseW / 2, baseD * 0.74, 0).applyMatrix4(lidPivot.matrixWorld).project(camera);
          const cw = container?.clientWidth || window.innerWidth;
          const ch = container?.clientHeight || window.innerHeight;
          const lidWidthPx = Math.abs(_vecB.x - _vecA.x) * 0.5 * cw;
          const lidCenterY = (1 - (_vecA.y + _vecB.y) * 0.25) * 0.5 * ch;
          const hideForClosing = 1 - THREE.MathUtils.smoothstep(smoothClose, 0.0, 0.04);
          const wordOpacity = openT * (1 - zoomT * 0.85) * hideForClosing;
          reportMetrics({ lidWidthPx, lidCenterY, wordOpacity });
        }
      } else {
        const closeT = THREE.MathUtils.smoothstep(smoothProgress, 0.05, 0.68);
        lidPivot.rotation.x = THREE.MathUtils.lerp(-0.15, Math.PI / 2 - 0.01, closeT);
        monolithGroup.position.y = THREE.MathUtils.lerp(-0.36, -0.58, closeT);
        monolithGroup.rotation.y = pointerX * 0.08 + Math.sin(elapsed * 0.4) * 0.025;
        monolithGroup.rotation.x = 0.08;

        camera.position.set(0, THREE.MathUtils.lerp(1.45, 2.0, closeT), THREE.MathUtils.lerp(5.1, 6.0, closeT));
        _lookTarget.set(0, THREE.MathUtils.lerp(0.32, -0.12, closeT), 0);
        camera.lookAt(_lookTarget);
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      baseGeo.dispose();
      wellGeo.dispose();
      keyGeo.dispose();
      padGeo.dispose();
      lipGeo.dispose();
      hingeBarrelGeo.dispose();
      bearingGeo.dispose();
      lidGeo.dispose();
      bezelGeo.dispose();
      screenGeo.dispose();
      camLensGeo.dispose();
      contactShadowGeo.dispose();
      lidEmblem.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry.dispose();
      });

      aluminumMat.dispose();
      emblemMetalMat.dispose();
      darkAnodizedMat.dispose();
      glassTrackpadMat.dispose();
      accentGlowMat.dispose();
      screenMat.dispose();
      contactShadowMat.dispose();

      screenTexture.dispose();
      shadowTex.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant, progressRef]);

  if (contextLost) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-stage-base">
        <div className="rounded-3xl border border-foreground/15 bg-card p-8 text-center">
          <p className="text-lg font-medium text-foreground">Novaweb</p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="absolute inset-0" />;
}
