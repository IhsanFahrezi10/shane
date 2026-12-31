import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function drawLabelCanvas(canvas, text, isDarkMode) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Light mode => section bg is black; Dark mode => section bg is yellow (#FACC15)
  ctx.fillStyle = isDarkMode ? "#09090b" : "rgba(24, 24, 27, 0.96)";
  ctx.beginPath();
  ctx.roundRect(10, 14, 300, 68, 34);
  ctx.fill();

  ctx.strokeStyle = isDarkMode ? "rgba(255, 255, 255, 0.25)" : "#FACC15";
  ctx.lineWidth = isDarkMode ? 3 : 4;
  ctx.beginPath();
  ctx.roundRect(12, 16, 296, 64, 32);
  ctx.stroke();

  ctx.fillStyle = isDarkMode ? "#FACC15" : "#ffffff";
  ctx.font = "bold 28px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(text), 160, 50, 260);
}

function createLabelSprite(text, isDarkMode) {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 96;
  drawLabelCanvas(canvas, text, isDarkMode);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.22, 0.37, 1);
  return { sprite, canvas, tex, mat, text };
}

export default function TechOrbit3D({ items = [], className = "" }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const list =
      items.length > 0
        ? items
        : ["React", "Next.js", "TypeScript", "Laravel", "PostgreSQL", "Tailwind", "Git"];

    let isDarkMode = document.documentElement.classList.contains("dark");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || 1) / (container.clientHeight || 1),
      0.1,
      50
    );
    camera.position.set(0, 0, 5.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const keyLight = new THREE.DirectionalLight(isDarkMode ? 0xffffff : 0xfacc15, 2.5);
    keyLight.position.set(4, 4, 4);
    scene.add(keyLight);

    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

    const coreGeo = new THREE.IcosahedronGeometry(0.85, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(isDarkMode ? "#18181b" : "#ffffff"),
      transmission: isDarkMode ? 0.3 : 0.88,
      transparent: true,
      opacity: isDarkMode ? 0.88 : 1,
      roughness: isDarkMode ? 0.2 : 0.08,
      ior: 1.5,
      thickness: 1.1,
      attenuationColor: new THREE.Color(isDarkMode ? "#09090b" : "#FACC15"),
      attenuationDistance: 2.0,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    orbitGroup.add(coreMesh);

    const wireGeo = new THREE.IcosahedronGeometry(0.96, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(isDarkMode ? "#09090b" : "#FACC15"),
      wireframe: true,
      transparent: true,
      opacity: isDarkMode ? 0.28 : 0.38,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    orbitGroup.add(wireMesh);

    // Fibonacci sphere distribution
    const radius = 1.95;
    const nodePositions = [];
    const spriteEntries = [];

    list.forEach((tech, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / list.length);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;

      const x = radius * Math.cos(theta) * Math.sin(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(phi);

      const pos = new THREE.Vector3(x, y, z);
      nodePositions.push(pos);

      const entry = createLabelSprite(tech, isDarkMode);
      entry.sprite.position.copy(pos);
      orbitGroup.add(entry.sprite);
      spriteEntries.push(entry);
    });

    const lineVerts = [];
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        if (nodePositions[i].distanceTo(nodePositions[j]) < 2.35) {
          lineVerts.push(
            nodePositions[i].x,
            nodePositions[i].y,
            nodePositions[i].z,
            nodePositions[j].x,
            nodePositions[j].y,
            nodePositions[j].z
          );
        }
      }
    }
    const linesGeo = new THREE.BufferGeometry();
    linesGeo.setAttribute("position", new THREE.Float32BufferAttribute(lineVerts, 3));
    const linesMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(isDarkMode ? "#09090b" : "#FACC15"),
      transparent: true,
      opacity: isDarkMode ? 0.24 : 0.38,
    });
    orbitGroup.add(new THREE.LineSegments(linesGeo, linesMat));

    const applyTheme = () => {
      isDarkMode = document.documentElement.classList.contains("dark");
      spriteEntries.forEach((entry) => {
        drawLabelCanvas(entry.canvas, entry.text, isDarkMode);
        entry.tex.needsUpdate = true;
      });
      keyLight.color.set(isDarkMode ? "#ffffff" : "#facc15");
      coreMat.color.set(isDarkMode ? "#18181b" : "#ffffff");
      coreMat.transmission = isDarkMode ? 0.3 : 0.88;
      coreMat.opacity = isDarkMode ? 0.88 : 1;
      coreMat.roughness = isDarkMode ? 0.2 : 0.08;
      coreMat.attenuationColor.set(isDarkMode ? "#09090b" : "#FACC15");
      coreMat.needsUpdate = true;
      wireMat.color.set(isDarkMode ? "#09090b" : "#FACC15");
      wireMat.opacity = isDarkMode ? 0.28 : 0.38;
      linesMat.color.set(isDarkMode ? "#09090b" : "#FACC15");
      linesMat.opacity = isDarkMode ? 0.24 : 0.38;
    };

    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotVelX = 0.0025;
    let rotVelY = 0.0055;

    const onPointerDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      rotVelY = dx * 0.006;
      rotVelX = dy * 0.006;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let isVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (!isVisible) return;

      orbitGroup.rotation.y += rotVelY;
      orbitGroup.rotation.x += rotVelX;
      coreMesh.rotation.y -= 0.008;
      wireMesh.rotation.x += 0.005;

      if (!isDragging) {
        rotVelY += (0.005 - rotVelY) * 0.04;
        rotVelX += (0.0015 - rotVelX) * 0.04;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      io.disconnect();

      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      linesGeo.dispose();
      linesMat.dispose();
      spriteEntries.forEach((e) => {
        e.tex.dispose();
        e.mat.dispose();
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [items]);

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D Tech Stack Orbit"
      className={`relative w-full h-[340px] md:h-[400px] cursor-grab active:cursor-grabbing touch-pan-y select-none ${className}`}
    />
  );
}