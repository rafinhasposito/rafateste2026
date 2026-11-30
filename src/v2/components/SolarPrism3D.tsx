import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export interface PrismFocusItem {
  id: string;
  label: string;
  short: string;
  score: number;
  isTop: boolean;
}

interface SolarPrism3DProps {
  items: PrismFocusItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  accent: string;
  accentDark: string;
  ticket: string;
  houseCode: string;
  city: string;
  autoReveal?: boolean;
}

const STEP_RAD = (Math.PI * 2) / 8;

function buildStudioEnv(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#22324A");

  const addPanel = (color: string, intensity: number, pos: [number, number, number], scale: [number, number, number]) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide })
    );
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  };

  addPanel("#FFFFFF", 2.8, [-6, 6, 8], [10, 10, 1]);
  addPanel("#FFF4D1", 2.2, [7, 4, 6], [8, 9, 1]);
  addPanel("#9CC8FF", 1.5, [0, -7, 5], [14, 6, 1]);
  addPanel("#FFE5A3", 1.8, [0, 8, -5], [12, 8, 1]);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt;
}

function paintFacetTexture(
  item: PrismFocusItem,
  accent: string,
  accentDark: string,
  ticket: string,
  houseCode: string,
  city: string
): THREE.CanvasTexture {
  const W = 512;
  const H = 640;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  if (ctx) {
    if (item.isTop) {
      // FACE #1 MAIS FORTE — OURO 24K METÁLICO BRILHANTE (DESTAQUE SOLAR IMEDIATO!)
      const goldGrad = ctx.createLinearGradient(0, 0, W, H);
      goldGrad.addColorStop(0, "#FFF2C2");
      goldGrad.addColorStop(0.28, "#F2C55C");
      goldGrad.addColorStop(0.55, "#FFE89E");
      goldGrad.addColorStop(0.82, "#D69B2B");
      goldGrad.addColorStop(1, "#9E6A12");
      ctx.fillStyle = goldGrad;
      ctx.fillRect(0, 0, W, H);

      // Faixa diagonal de reflexo metálico especular
      ctx.save();
      const sheen = ctx.createLinearGradient(0, 0, W, H * 0.75);
      sheen.addColorStop(0, "rgba(255, 255, 255, 0)");
      sheen.addColorStop(0.42, "rgba(255, 255, 255, 0.04)");
      sheen.addColorStop(0.5, "rgba(255, 255, 255, 0.58)");
      sheen.addColorStop(0.58, "rgba(255, 255, 255, 0.04)");
      sheen.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();

      // Brilho solar central suave
      const glow = ctx.createRadialGradient(W / 2, H * 0.4, 14, W / 2, H * 0.4, 240);
      glow.addColorStop(0, "rgba(255, 253, 242, 0.65)");
      glow.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Moldura dupla gravada na cor da Casa
      ctx.strokeStyle = `${accentDark}CC`;
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, W - 48, H - 48);

      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(36, 36, W - 72, H - 72);

      ctx.textAlign = "center";

      // Selo real na cor da Casa
      ctx.fillStyle = accentDark;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 152, 60, 304, 50, 25);
      ctx.fill();
      ctx.fillStyle = "#FFF4D1";
      ctx.font = "900 22px 'DM Sans', sans-serif";
      ctx.fillText(`★ MAIS INDICADO · C${houseCode}`, W / 2, 93);

      // Anel orbital delicado
      ctx.save();
      ctx.strokeStyle = `${accentDark}44`;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(W / 2, 290, 152, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // % gigante em contraste nobre escuro
      ctx.fillStyle = "#081428";
      ctx.font = "900 162px 'DM Sans', sans-serif";
      ctx.fillText(`${item.score}`, W / 2 - 18, 338);
      ctx.fillStyle = accentDark;
      ctx.font = "900 60px 'DM Sans', sans-serif";
      ctx.fillText("%", W / 2 + 128, 266);

      // Linha divisória
      ctx.strokeStyle = `${accentDark}44`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(96, 404);
      ctx.lineTo(W - 96, 404);
      ctx.stroke();

      // Nome do foco em serif nobre
      const name = item.short.toUpperCase();
      const fontSize = name.length > 9 ? 42 : 50;
      ctx.fillStyle = "#081428";
      ctx.font = `400 ${fontSize}px 'Marcellus', Georgia, serif`;
      ctx.fillText(name, W / 2, 474);

      ctx.fillStyle = accentDark;
      ctx.font = "900 22px 'DM Sans', sans-serif";
      ctx.fillText("SINTONIA MÁXIMA", W / 2, 536);

      ctx.fillStyle = accentDark;
      ctx.font = "400 26px 'Marcellus', Georgia, serif";
      ctx.fillText("✦", W / 2, 588);
    } else {
      // OUTRAS 7 FACES — LACA METÁLICA PROFUNDA NA COR DA CASA
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, accent);
      grad.addColorStop(0.55, accentDark);
      grad.addColorStop(1, "#050D1E");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      const glow = ctx.createRadialGradient(W / 2, H * 0.44, 18, W / 2, H * 0.44, 240);
      glow.addColorStop(0, "rgba(255, 255, 255, 0.14)");
      glow.addColorStop(1, "rgba(245, 217, 147, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = "rgba(245, 231, 195, 0.32)";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(24, 24, W - 48, H - 48);

      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(36, 36, W - 72, H - 72);

      ctx.textAlign = "center";

      ctx.fillStyle = "rgba(245, 231, 195, 0.78)";
      ctx.font = "800 22px 'DM Sans', sans-serif";
      ctx.fillText(`✦ CASA ${houseCode} · ${city.toUpperCase()}`, W / 2, 92);

      ctx.save();
      ctx.strokeStyle = "rgba(245, 231, 195, 0.25)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(W / 2, 290, 152, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 156px 'DM Sans', sans-serif";
      ctx.fillText(`${item.score}`, W / 2 - 16, 336);
      ctx.fillStyle = ticket;
      ctx.font = "800 58px 'DM Sans', sans-serif";
      ctx.fillText("%", W / 2 + 126, 266);

      ctx.strokeStyle = "rgba(245, 231, 195, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(96, 404);
      ctx.lineTo(W - 96, 404);
      ctx.stroke();

      const name = item.short.toUpperCase();
      const fontSize = name.length > 9 ? 42 : 50;
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `400 ${fontSize}px 'Marcellus', Georgia, serif`;
      ctx.fillText(name, W / 2, 474);

      ctx.fillStyle = ticket;
      ctx.font = "800 22px 'DM Sans', sans-serif";
      ctx.fillText("SINTONIA DA CASA", W / 2, 536);

      ctx.fillStyle = "#F5D993";
      ctx.font = "400 26px 'Marcellus', Georgia, serif";
      ctx.fillText("✦", W / 2, 588);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export default function SolarPrism3D({
  items,
  selectedId,
  onSelect,
  accent,
  accentDark,
  ticket,
  houseCode,
  city,
  autoReveal = true
}: SolarPrism3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef(items);
  const onSelectRef = useRef(onSelect);
  itemsRef.current = items;
  onSelectRef.current = onSelect;

  // Controle externo do ângulo alvo quando clica nos pontos abaixo
  const targetAngleRef = useRef<number>(0);
  const lastEmittedIdxRef = useRef<number>(0);
  const cancelRevealRef = useRef<() => void>(() => {});
  const selectedIndex = Math.max(0, items.findIndex((it) => it.id === selectedId));

  useEffect(() => {
    // Atualiza target quando muda via clique nos dots externos
    lastEmittedIdxRef.current = selectedIndex;
    const desired = -selectedIndex * STEP_RAD;
    const cur = targetAngleRef.current;
    // Caminho angular mais curto em 360°
    let diff = desired - cur;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    targetAngleRef.current = cur + diff;
  }, [selectedIndex]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.touchAction = "pan-y";
    canvas.style.cursor = "grab";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const envRT = buildStudioEnv(renderer);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0.25, 7.6);
    camera.lookAt(0, -0.02, 0);

    // Iluminação de joalheria
    const keyLight = new THREE.DirectionalLight("#FFFFFF", 1.8);
    keyLight.position.set(-3, 5, 6);
    scene.add(keyLight);

    const goldRim = new THREE.DirectionalLight("#FFE4A3", 1.4);
    goldRim.position.set(4, 2, 4);
    scene.add(goldRim);

    const fillLight = new THREE.AmbientLight("#D8E8FF", 0.55);
    scene.add(fillLight);

    // Grupo principal do Prisma Octogonal 3D
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const drumGroup = new THREE.Group();
    rootGroup.add(drumGroup);

    // Materiais metálicos 18K Gold + Core escuro
    const goldMat = new THREE.MeshStandardMaterial({
      color: "#E7BD67",
      metalness: 0.92,
      roughness: 0.2,
      envMapIntensity: 1.4
    });

    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: accentDark,
      metalness: 0.65,
      roughness: 0.35
    });

    // Corpo interno octogonal sólido
    const R = 1.62;
    const H = 2.08;
    const coreGeom = new THREE.CylinderGeometry(R * 0.99, R * 0.99, H, 8, 1);
    coreGeom.rotateY(Math.PI / 8); // Alinha face 0 exatamente para a câmera (+Z)!
    const coreMesh = new THREE.Mesh(coreGeom, darkMetalMat);
    drumGroup.add(coreMesh);

    // Aros dourados chanfrados no topo e na base (estilo relógio suíço!)
    const bezelGeom = new THREE.TorusGeometry(R * 1.01, 0.068, 20, 64);
    const topBezel = new THREE.Mesh(bezelGeom, goldMat);
    topBezel.rotation.x = Math.PI / 2;
    topBezel.position.y = H / 2 + 0.01;
    drumGroup.add(topBezel);

    const botBezel = new THREE.Mesh(bezelGeom, goldMat);
    botBezel.rotation.x = Math.PI / 2;
    botBezel.position.y = -H / 2 - 0.01;
    drumGroup.add(botBezel);

    // Tampas metálicas topo/base
    const capGeom = new THREE.CylinderGeometry(R * 1.0, R * 1.0, 0.06, 32);
    const topCap = new THREE.Mesh(capGeom, darkMetalMat);
    topCap.position.y = H / 2;
    drumGroup.add(topCap);
    const botCap = new THREE.Mesh(capGeom, darkMetalMat);
    botCap.position.y = -H / 2;
    drumGroup.add(botCap);

    // 32 micro-dentes dourados no aro superior (pegada tátil de cronômetro!)
    const notchGeom = new THREE.BoxGeometry(0.032, 0.085, 0.05);
    for (let n = 0; n < 32; n++) {
      const a = (n / 32) * Math.PI * 2;
      const notch = new THREE.Mesh(notchGeom, goldMat);
      notch.position.set(Math.sin(a) * (R * 1.04), H / 2 + 0.02, Math.cos(a) * (R * 1.04));
      notch.rotation.y = a;
      drumGroup.add(notch);
    }

    // Órbita dourada inclinada flutuando suavemente ao redor do prisma
    const orbitGeom = new THREE.TorusGeometry(R * 1.38, 0.016, 12, 96);
    const orbitMesh = new THREE.Mesh(orbitGeom, goldMat);
    orbitMesh.rotation.set(Math.PI / 2.35, 0.2, 0.16);
    rootGroup.add(orbitMesh);

    // As 8 Faces Gravadas em Alta Resolução (cada face = 1 Foco!)
    const faceWidth = 2 * R * Math.tan(Math.PI / 8) * 0.94; // ~1.26
    const faceHeight = H * 0.91; // ~1.89
    const faceDist = R * Math.cos(Math.PI / 8) + 0.018;
    const faceGeom = new THREE.PlaneGeometry(faceWidth, faceHeight);
    const textures: THREE.CanvasTexture[] = [];
    const faceMats: THREE.MeshPhysicalMaterial[] = [];

    // Luz de brilho especular móvel para o card #1 Ouro 24K cintilar ao vivo!
    const shimmerLight = new THREE.PointLight("#FFF6D1", 3.4, 9);
    shimmerLight.position.set(1.6, 1.2, 3.6);
    scene.add(shimmerLight);

    items.slice(0, 8).forEach((item, idx) => {
      const tex = paintFacetTexture(item, accent, accentDark, ticket, houseCode, city);
      textures.push(tex);
      const mat = new THREE.MeshPhysicalMaterial(
        item.isTop
          ? {
              map: tex,
              roughness: 0.14,
              metalness: 0.68,
              clearcoat: 1,
              clearcoatRoughness: 0.05,
              reflectivity: 1,
              envMapIntensity: 1.75,
              emissive: new THREE.Color("#F5B041"),
              emissiveIntensity: 0.1
            }
          : {
              map: tex,
              roughness: 0.24,
              metalness: 0.16,
              clearcoat: 1,
              clearcoatRoughness: 0.08,
              reflectivity: 0.9
            }
      );
      faceMats.push(mat);
      const plane = new THREE.Mesh(faceGeom, mat);
      const angle = idx * STEP_RAD;
      plane.position.set(Math.sin(angle) * faceDist, 0, Math.cos(angle) * faceDist);
      plane.rotation.y = angle;
      drumGroup.add(plane);
    });

    // Estado de física 1:1 com o dedo + giro automático inicial até a face #1 Dourada!
    const reduceMotion =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shouldReveal = autoReveal && !reduceMotion;
    const revealStartAngle = -selectedIndex * STEP_RAD - Math.PI * 2.5; // 1.25 voltas completas
    const revealEndAngle = -selectedIndex * STEP_RAD;

    let currentAngle = shouldReveal ? revealStartAngle : revealEndAngle;
    targetAngleRef.current = revealEndAngle;
    let velocity = 0;
    let dragging = false;
    let lastX = 0;
    let lastT = 0;
    let activePointerId = -1;
    let lastEmittedIdx = selectedIndex;
    let visible = false;
    let hasRevealed = !shouldReveal;
    let revealActive = false;
    let revealStartTime = 0;
    const REVEAL_DURATION = 1850; // 1.85s suave desacelerando até travar no Ouro!
    let alive = true;
    let raf = 0;
    cancelRevealRef.current = () => {
      revealActive = false;
      hasRevealed = true;
    };

    const emitNearest = (ang: number) => {
      const raw = Math.round(-ang / STEP_RAD);
      const norm = ((raw % 8) + 8) % 8;
      if (norm !== lastEmittedIdxRef.current && itemsRef.current[norm]) {
        lastEmittedIdxRef.current = norm;
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          try {
            navigator.vibrate(6);
          } catch {
            // noop
          }
        }
        onSelectRef.current(itemsRef.current[norm].id);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      // Interrompe imediatamente o giro automático se a pessoa tocar! (apple-design §3)
      revealActive = false;
      hasRevealed = true;
      dragging = true;
      activePointerId = e.pointerId;
      lastX = e.clientX;
      lastT = performance.now();
      velocity = 0;
      canvas.setPointerCapture?.(e.pointerId);
      canvas.style.cursor = "grabbing";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      const dt = Math.max(4, now - lastT) / 1000;
      const dAng = dx * 0.0095;
      currentAngle += dAng;
      targetAngleRef.current = currentAngle;
      velocity = velocity * 0.35 + (dAng / dt) * 0.65;
      lastX = e.clientX;
      lastT = now;
      emitNearest(currentAngle);
    };

    const finishDrag = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      dragging = false;
      canvas.style.cursor = "grab";
      try {
        canvas.releasePointerCapture?.(e.pointerId);
      } catch {
        // noop
      }
      // Projeção de momento Apple WWDC 2018 -> snap para a face mais próxima
      const projected = currentAngle + velocity * 0.24;
      const snappedIdx = Math.round(-projected / STEP_RAD);
      targetAngleRef.current = -snappedIdx * STEP_RAD;
      emitNearest(targetAngleRef.current);
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", finishDrag);
    canvas.addEventListener("pointercancel", finishDrag);

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !hasRevealed) {
          hasRevealed = true;
          revealActive = true;
          revealStartTime = performance.now();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(container);
    resize();

    let prevTime = performance.now();
    const tick = (now: number) => {
      if (!alive) return;
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const dt = Math.min(0.04, (now - prevTime) / 1000);
      prevTime = now;

      if (revealActive && !dragging) {
        const p = Math.min(1, (now - revealStartTime) / REVEAL_DURATION);
        // Desaceleração exponencial elegante (estilo roleta de alta relojoaria)
        const eased = 1 - Math.pow(1 - p, 3.6);
        currentAngle = revealStartAngle + (revealEndAngle - revealStartAngle) * eased;
        if (p >= 1) {
          revealActive = false;
          currentAngle = revealEndAngle;
          targetAngleRef.current = revealEndAngle;
          velocity = 0;
          emitNearest(currentAngle);
        }
      } else if (!dragging) {
        // Mola criticamente amortecida rumo à face alvo (sem interromper cliques externos!)
        const diff = targetAngleRef.current - currentAngle;
        const stiffness = 86;
        const damping = 15.5;
        velocity += (diff * stiffness - velocity * damping) * dt;
        currentAngle += velocity * dt;
      }

      // Respiração sutil 3D (flutuação física orgânica + brilho especular vivo no Ouro 24K!)
      const tSec = now * 0.001;
      drumGroup.rotation.y = currentAngle;
      rootGroup.position.y = Math.sin(tSec * 1.45) * 0.045;
      rootGroup.rotation.x = 0.04 + Math.sin(tSec * 0.9) * 0.025;
      orbitMesh.rotation.z = 0.16 + tSec * 0.22;
      shimmerLight.position.x = Math.sin(tSec * 1.65) * 2.5;
      shimmerLight.position.y = Math.cos(tSec * 1.1) * 1.35;

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", finishDrag);
      canvas.removeEventListener("pointercancel", finishDrag);
      coreGeom.dispose();
      bezelGeom.dispose();
      capGeom.dispose();
      notchGeom.dispose();
      orbitGeom.dispose();
      faceGeom.dispose();
      goldMat.dispose();
      darkMetalMat.dispose();
      faceMats.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envRT.dispose();
      renderer.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, [accent, accentDark, ticket, houseCode, city, items, autoReveal]);

  return (
    <div className="w-full flex flex-col items-center select-none">
      <div ref={mountRef} className="w-full h-[310px] relative" />
      {/* Equalizador / Barras de sinal solar substituindo as bolinhas */}
      <div className="flex items-end justify-center gap-2 h-8 -mt-1 z-20" role="tablist" aria-label="Áreas de sintonia">
        {items.map((item, idx) => {
          const isOn = idx === selectedIndex;
          const barHeight = Math.max(10, Math.round(((item.score - 55) / 45) * 22));
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isOn}
              aria-label={`${item.label} ${item.score}%`}
              onClick={() => {
                cancelRevealRef.current();
                onSelect(item.id);
              }}
              className="group flex flex-col items-center justify-end px-1 py-1 cursor-pointer active:scale-95 transition-transform"
            >
              <span
                className="w-[6px] rounded-full transition-all duration-300"
                style={{
                  height: isOn ? Math.max(barHeight + 4, 22) : barHeight,
                  backgroundColor: isOn
                    ? item.isTop
                      ? "#D69B2B"
                      : accent
                    : item.isTop
                      ? "rgba(214, 155, 43, 0.45)"
                      : "rgba(11, 26, 51, 0.18)",
                  boxShadow: isOn ? `0 0 12px ${item.isTop ? "rgba(214,155,43,0.55)" : accent + "55"}` : "none"
                }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
