import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const VERTEX_SHADER = `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uHover;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle fabric drape oscillation
    float waveX = sin(pos.x * 1.45 + uTime * 0.55) * 0.085;
    float waveY = cos(pos.y * 1.65 - uTime * 0.42) * 0.07;

    // Interactive cursor tension ripple across woven mesh
    vec2 mouseWorld = (uMouse - 0.5) * vec2(12.0, 7.2);
    float dist = distance(pos.xy, mouseWorld);
    float ripple = exp(-dist * 0.65) * sin(dist * 3.8 - uTime * 3.4) * 0.24 * uHover;
    float lift = exp(-dist * 0.45) * 0.22 * uHover;

    float zOffset = waveX + waveY + ripple + lift;
    pos.z += zOffset;
    vElevation = zOffset;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform float uReducedMotion;

  varying vec2 vUv;
  varying float vElevation;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  // Returns reticle alpha + soft glow for a defect marker at center c
  float defectMarker(vec2 uv, vec2 c, float scanY, float aspect) {
    vec2 d = (uv - c) * vec2(aspect, 1.0);
    float dist = length(d);

    // Trigger pulse when horizontal cyan scan line sweeps over c.y
    float scanDist = abs(scanY - c.y);
    float trigger = smoothstep(0.22, 0.0, scanDist);

    // Reticle box + corner ticks
    vec2 ad = abs(d);
    float boxSize = 0.036;
    float inBox = step(ad.x, boxSize) * step(ad.y, boxSize);
    float borderX = smoothstep(0.0028, 0.0008, abs(ad.x - boxSize)) * step(ad.y, boxSize);
    float borderY = smoothstep(0.0028, 0.0008, abs(ad.y - boxSize)) * step(ad.x, boxSize);
    float cornerCut = step(0.018, ad.x) + step(0.018, ad.y);
    float corners = clamp((borderX + borderY) * step(0.5, cornerCut), 0.0, 1.0);

    float core = exp(-dist * 46.0) * 0.85;
    float fill = inBox * 0.14;

    return (corners * 1.15 + core + fill) * trigger;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Subtle warp/weft woven coordinate grid
    vec2 threadGrid = vUv * vec2(96.0 * aspect * 0.58, 96.0);
    vec2 cell = floor(threadGrid);
    vec2 f = fract(threadGrid);

    // Alternating over-under plain-weave parity
    float parity = mod(cell.x + cell.y, 2.0);

    // Individual thread cylindrical cross-section shading
    float warpProfile = smoothstep(0.08, 0.42, f.x) * smoothstep(0.92, 0.58, f.x);
    float weftProfile = smoothstep(0.08, 0.42, f.y) * smoothstep(0.92, 0.58, f.y);

    // Micro fiber twist modulation
    float warpShade = warpProfile * (0.72 + 0.28 * sin(f.y * 3.14159));
    float weftShade = weftProfile * (0.72 + 0.28 * sin(f.x * 3.14159));

    // Combine warp over weft depending on parity
    float weave = mix(
      max(warpShade * 0.55, weftShade),
      max(weftShade * 0.55, warpShade),
      parity
    );

    // Subtle organic thread variation
    float grain = hash(cell) * 0.12;

    // Deep textile ink palette
    vec3 inkBg = vec3(0.027, 0.035, 0.051);
    vec3 threadBase = vec3(0.095, 0.125, 0.175);
    vec3 threadHighlight = vec3(0.24, 0.30, 0.39);

    vec3 color = mix(inkBg, threadBase, weave * 0.85 + grain * 0.25);

    // Subtle elevation specular light
    float lightFactor = smoothstep(-0.18, 0.28, vElevation);
    color += threadHighlight * weave * lightFactor * 0.26;

    // Cursor proximity optical illumination
    vec2 mouseDiff = (vUv - uMouse) * vec2(aspect, 1.0);
    float mouseGlow = exp(-length(mouseDiff) * 3.8);
    vec3 cyan = vec3(0.133, 0.894, 1.0);
    color += cyan * weave * mouseGlow * 0.36;

    // Sweeping horizontal cyan laser scanner line
    float scanSpeed = mix(0.17, 0.0, uReducedMotion);
    float scanY = 1.0 - fract(uTime * scanSpeed + 0.18);
    float distToScan = abs(vUv.y - scanY);

    // Crisp laser beam + trailing optical wash
    float beamCore = exp(-distToScan * 220.0);
    float beamHalo = exp(-distToScan * 24.0) * 0.42;
    float trail = smoothstep(0.16, 0.0, vUv.y - scanY) * step(scanY, vUv.y) * 0.16;

    color += cyan * (beamCore * 1.15 + beamHalo * (0.45 + weave * 0.75) + trail * weave);

    // Brief signal-red defect markers illuminated as scanner sweeps past
    vec3 signalRed = vec3(1.0, 0.302, 0.369);
    float m1 = defectMarker(vUv, vec2(0.73, 0.64), scanY, aspect);
    float m2 = defectMarker(vUv, vec2(0.24, 0.34), scanY, aspect);
    float m3 = defectMarker(vUv, vec2(0.66, 0.26), scanY, aspect);
    float m4 = defectMarker(vUv, vec2(0.82, 0.45), scanY, aspect);
    float totalMarkers = clamp(m1 + m2 + m3 + m4, 0.0, 1.4);
    color += signalRed * totalMarkers * 0.92;

    // Vignette fade into #07090D for editorial headline legibility
    vec2 centered = (vUv - 0.5) * 2.0;
    float vignette = smoothstep(1.38, 0.28, length(centered * vec2(0.92, 1.08)));
    color = mix(inkBg, color, vignette);

    // Extra subtle dark scrim behind left-aligned hero typography
    float leftScrim = smoothstep(0.05, 0.62, vUv.x);
    color = mix(color * 0.58, color, leftScrim);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function HeroFabricCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Detect software WebGL per Three.js performance guidelines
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
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07090d);

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    camera.position.set(0, 0, 7.6);

    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.65, 0.5) },
      uHover: { value: 0.4 },
      uResolution: {
        value: new THREE.Vector2(container.clientWidth, container.clientHeight),
      },
      uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
    };

    const geometry = new THREE.PlaneGeometry(16, 10, 64, 44);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
    });

    const fabricMesh = new THREE.Mesh(geometry, material);
    scene.add(fabricMesh);

    const targetMouse = new THREE.Vector2(0.65, 0.5);
    let targetHover = 0.35;
    let isDisposed = false;
    let isInView = true;
    let frameId = 0;
    const clock = new THREE.Clock();

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetMouse.set(
        THREE.MathUtils.clamp((e.clientX - rect.left) / rect.width, 0, 1),
        THREE.MathUtils.clamp(1 - (e.clientY - rect.top) / rect.height, 0, 1)
      );
      targetHover = 1.0;
    };

    const onPointerLeave = () => {
      targetHover = 0.25;
    };

    const onResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      uniforms.uResolution.value.set(w, h);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    observer.observe(container);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (isDisposed) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      if (isInView) {
        if (!reducedMotion) {
          uniforms.uTime.value += dt;
        }
        uniforms.uMouse.value.x = THREE.MathUtils.damp(
          uniforms.uMouse.value.x,
          targetMouse.x,
          4.5,
          dt
        );
        uniforms.uMouse.value.y = THREE.MathUtils.damp(
          uniforms.uMouse.value.y,
          targetMouse.y,
          4.5,
          dt
        );
        uniforms.uHover.value = THREE.MathUtils.damp(
          uniforms.uHover.value,
          targetHover,
          3.2,
          dt
        );

        renderer.render(scene, camera);
      }

      if (reducedMotion) return;

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('resize', onResize);

    // Render initial frame immediately
    renderer.render(scene, camera);
    if (!reducedMotion) {
      tick();
    }

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full overflow-hidden"
    />
  );
}
