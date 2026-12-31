import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function createKeycapTopTexture(label, accent = false) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = accent ? "#FACC15" : "#18181b";
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 240, 36);
  ctx.fill();

  ctx.strokeStyle = accent ? "#ffffff" : "rgba(250, 204, 21, 0.55)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(14, 14, 228, 228, 30);
  ctx.stroke();

  ctx.fillStyle = accent ? "#09090b" : "#FACC15";
  ctx.font = "900 72px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 128, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function Keycaps3D({ onKeyPress, onHoverChange, className = "" }) {
  const containerRef = useRef(null);
  const onKeyPressRef = useRef(onKeyPress);
  const onHoverRef = useRef(onHoverChange);

  useEffect(() => {
    onKeyPressRef.current = onKeyPress;
  }, [onKeyPress]);

  useEffect(() => {
    onHoverRef.current = onHoverChange;
  }, [onHoverChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 1) / (container.clientHeight || 1),
      0.1,
      50
    );
    camera.position.set(0, 3.4, 4.3);
    camera.lookAt(0, 0, 0);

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

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const keyLight = new THREE.DirectionalLight(0xfacc15, 2.4);
    keyLight.position.set(3, 6, 4);
    scene.add(keyLight);

    const rig = new THREE.Group();
    scene.add(rig);

    const plateGeo = new THREE.BoxGeometry(3.5, 0.24, 1.35);
    const plateMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#09090b"),
      metalness: 0.75,
      roughness: 0.22,
      clearcoat: 1,
    });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.y = -0.22;
    rig.add(plate);

    const keysSpec = [
      { id: "code", label: "</>", x: -1.1, accent: false },
      { id: "it", label: "IT", x: 0, accent: false },
      { id: "hire", label: "GO!", x: 1.1, accent: true },
    ];

    const keyObjects = [];
    const disposables = [];

    keysSpec.forEach((spec) => {
      const keyGroup = new THREE.Group();
      keyGroup.position.set(spec.x, 0.08, 0);
      rig.add(keyGroup);

      const stemGeo = new THREE.BoxGeometry(0.45, 0.35, 0.45);
      const stemMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color("#FACC15"),
        emissive: new THREE.Color("#FACC15"),
        emissiveIntensity: 0.45,
      });
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.set(spec.x, -0.05, 0);
      rig.add(stem);

      const capGeo = new THREE.CylinderGeometry(0.45, 0.58, 0.42, 4);
      capGeo.rotateY(Math.PI / 4);
      const capMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(spec.accent ? "#FACC15" : "#27272a"),
        roughness: 0.25,
        metalness: 0.15,
        clearcoat: 0.85,
      });
      const capMesh = new THREE.Mesh(capGeo, capMat);
      capMesh.userData.keyId = spec.id;
      keyGroup.add(capMesh);

      const topTex = createKeycapTopTexture(spec.label, spec.accent);
      const topGeo = new THREE.PlaneGeometry(0.58, 0.58);
      topGeo.rotateX(-Math.PI / 2);
      const topMat = new THREE.MeshStandardMaterial({
        map: topTex,
        roughness: 0.3,
      });
      const topMesh = new THREE.Mesh(topGeo, topMat);
      topMesh.position.y = 0.212;
      topMesh.userData.keyId = spec.id;
      keyGroup.add(topMesh);

      disposables.push(stemGeo, stemMat, capGeo, capMat, topTex, topGeo, topMat);

      keyObjects.push({
        id: spec.id,
        group: keyGroup,
        stemMat,
        targetY: 0.08,
        currentY: 0.08,
        velocity: 0,
        hovered: false,
      });
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let tiltX = 0;
    let tiltY = 0;
    let lastHoveredId = null;

    const setHoveredKey = (nextId) => {
      if (lastHoveredId === nextId) return;
      lastHoveredId = nextId;
      container.style.cursor = nextId ? "pointer" : "default";
      keyObjects.forEach((k) => {
        k.hovered = k.id === nextId;
        k.targetY = k.hovered ? 0.14 : 0.08;
      });
      if (onHoverRef.current) onHoverRef.current(nextId);
    };

    const updatePointer = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      tiltY = pointer.x * 0.22;
      tiltX = -pointer.y * 0.15;
    };

    const onPointerMove = (e) => {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(rig.children, true);
      const hitId = hits.find((h) => h.object.userData.keyId)?.object.userData.keyId || null;
      setHoveredKey(hitId);
    };

    const onPointerLeave = () => {
      tiltX = 0;
      tiltY = 0;
      setHoveredKey(null);
    };

    const onPointerDown = (e) => {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(rig.children, true);
      const hitId = hits.find((h) => h.object.userData.keyId)?.object.userData.keyId;

      if (hitId) {
        const targetKey = keyObjects.find((k) => k.id === hitId);
        if (targetKey) {
          targetKey.currentY = -0.1;
          targetKey.velocity = -0.04;
          targetKey.stemMat.emissiveIntensity = 1.6;
        }
        if (onKeyPressRef.current) onKeyPressRef.current(hitId);
      }
    };

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);
    container.addEventListener("pointerdown", onPointerDown);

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

      keyObjects.forEach((k) => {
        const force = (k.targetY - k.currentY) * 0.22;
        k.velocity = (k.velocity + force) * 0.72;
        k.currentY += k.velocity;
        k.group.position.y = k.currentY;
        k.stemMat.emissiveIntensity += (0.45 - k.stemMat.emissiveIntensity) * 0.1;
      });

      rig.rotation.y += (tiltY - rig.rotation.y) * 0.08;
      rig.rotation.x += (tiltX - rig.rotation.x) * 0.08;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("pointerdown", onPointerDown);
      resizeObserver.disconnect();
      io.disconnect();

      plateGeo.dispose();
      plateMat.dispose();
      disposables.forEach((d) => d.dispose());
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D shortcut keycaps"
      className={`relative w-full h-[210px] md:h-[240px] select-none ${className}`}
    />
  );
}