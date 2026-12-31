import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function createGrooveTextures() {
  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext("2d");

  cctx.fillStyle = "#09090b";
  cctx.fillRect(0, 0, size, size);
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, size, size);

  const sheen = cctx.createConicGradient(0.35, cx, cy);
  sheen.addColorStop(0, "rgba(255,255,255,0.02)");
  sheen.addColorStop(0.12, "rgba(255,255,255,0.18)");
  sheen.addColorStop(0.23, "rgba(255,255,255,0.03)");
  sheen.addColorStop(0.47, "rgba(255,255,255,0.02)");
  sheen.addColorStop(0.62, "rgba(255,255,255,0.19)");
  sheen.addColorStop(0.74, "rgba(255,255,255,0.03)");
  sheen.addColorStop(1, "rgba(255,255,255,0.02)");
  cctx.fillStyle = sheen;
  cctx.fillRect(0, 0, size, size);

  for (let r = 186; r < 504; r += 3) {
    const isBandGap = r % 64 < 3.6;
    cctx.beginPath();
    cctx.arc(cx, cy, r, 0, Math.PI * 2);
    cctx.strokeStyle = isBandGap
      ? "rgba(0,0,0,0.82)"
      : r % 2 === 0
        ? "rgba(255,255,255,0.05)"
        : "rgba(0,0,0,0.48)";
    cctx.lineWidth = isBandGap ? 2.2 : 0.95;
    cctx.stroke();

    bctx.beginPath();
    bctx.arc(cx, cy, r, 0, Math.PI * 2);
    bctx.strokeStyle = isBandGap ? "#181818" : r % 2 === 0 ? "#cfcfcf" : "#3b3b3b";
    bctx.lineWidth = isBandGap ? 2.4 : 1.05;
    bctx.stroke();
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = 4;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.anisotropy = 4;

  return { colorTex, bumpTex };
}

function truncateText(text = "", max = 16) {
  return text.length > max ? `${text.slice(0, max - 1)}\u2026` : text;
}

function drawCenterLabel(canvas, { title, artist, modeLabel, sideLabel, index, isSideB }) {
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  ctx.beginPath();
  ctx.arc(cx, cy, size / 2 - 2, 0, Math.PI * 2);
  ctx.fillStyle = isSideB ? "#18181b" : "#FACC15";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, size / 2 - 20, 0, Math.PI * 2);
  ctx.strokeStyle = isSideB ? "#FACC15" : "rgba(9,9,11,0.18)";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = isSideB ? "#FACC15" : "#09090b";
  ctx.font = "700 20px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${sideLabel} \u00B7 ${modeLabel.toUpperCase()}`, cx, 114);

  ctx.font = "800 58px sans-serif";
  ctx.fillText(String(index + 1).padStart(2, "0"), cx, 188);

  ctx.fillStyle = isSideB ? "#ffffff" : "#09090b";
  ctx.font = "800 32px sans-serif";
  ctx.fillText(truncateText(title, 16), cx, 336);

  ctx.fillStyle = isSideB ? "#d4d4d8" : "rgba(9,9,11,0.72)";
  ctx.font = "600 22px sans-serif";
  ctx.fillText(truncateText(artist, 20), cx, 382);

  ctx.fillStyle = isSideB ? "#FACC15" : "rgba(9,9,11,0.6)";
  ctx.font = "700 17px monospace";
  ctx.fillText("33 RPM", cx, 430);

  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fillStyle = isSideB ? "#FACC15" : "#09090b";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, Math.PI * 2);
  ctx.fillStyle = "#09090b";
  ctx.fill();
}

export default function SpotifyVinyl3D({
  track,
  trackIndex = 0,
  modeKey = "coding",
  modeLabel = "Coding",
  isPlaying = true,
  onTogglePlay,
  className = "",
}) {
  const containerRef = useRef(null);
  const labelCanvasRef = useRef(null);
  const labelTexRef = useRef(null);
  const isPlayingRef = useRef(isPlaying);
  const dropRef = useRef(0);
  const onToggleRef = useRef(onTogglePlay);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    onToggleRef.current = onTogglePlay;
  }, [onTogglePlay]);

  useEffect(() => {
    if (!labelCanvasRef.current || !labelTexRef.current || !track) return;
    const isSideB = modeKey === "runnin";
    drawCenterLabel(labelCanvasRef.current, {
      title: track.title,
      artist: track.artist,
      modeLabel,
      sideLabel: isSideB ? "SIDE B" : "SIDE A",
      index: trackIndex,
      isSideB,
    });
    labelTexRef.current.needsUpdate = true;
    dropRef.current = 1;
  }, [track, trackIndex, modeKey, modeLabel]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / container.clientHeight,
      0.1,
      50
    );

    const updateCamera = () => {
      const aspect = (container.clientWidth || 1) / (container.clientHeight || 1);
      const distScale = aspect < 1.15 ? 1.28 : 1.05;
      camera.aspect = aspect;
      camera.position.set(0.2, 4.25 * distScale, 4.5 * distScale);
      camera.lookAt(0.18, -0.05, 0);
      camera.updateProjectionMatrix();
    };
    updateCamera();

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    scene.add(new THREE.AmbientLight(0xffffff, 0.72));

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4.5, 6.5, 4);
    scene.add(keyLight);

    const accentRim = new THREE.DirectionalLight(0xfacc15, 1.35);
    accentRim.position.set(-4.5, 3.2, -3.5);
    scene.add(accentRim);

    const rigGroup = new THREE.Group();
    scene.add(rigGroup);

    const discGroup = new THREE.Group();
    rigGroup.add(discGroup);

    // Subtle dark aluminum platter flush beneath record
    const platterGeo = new THREE.CylinderGeometry(1.98, 2.02, 0.12, 96);
    const platterMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#18181b"),
      metalness: 0.72,
      roughness: 0.32,
    });
    const platterMesh = new THREE.Mesh(platterGeo, platterMat);
    platterMesh.position.y = -0.0875;
    discGroup.add(platterMesh);

    // Thin vinyl disc
    const discGeo = new THREE.CylinderGeometry(1.9, 1.9, 0.055, 96);
    const discMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#09090b"),
      metalness: 0.26,
      roughness: 0.26,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    });
    const discMesh = new THREE.Mesh(discGeo, discMat);
    discGroup.add(discMesh);

    // Grooved surface
    const { colorTex: grooveTex, bumpTex: grooveBumpTex } = createGrooveTextures();
    const grooveGeo = new THREE.RingGeometry(0.69, 1.89, 96);
    grooveGeo.rotateX(-Math.PI / 2);
    const grooveMat = new THREE.MeshPhysicalMaterial({
      map: grooveTex,
      bumpMap: grooveBumpTex,
      bumpScale: 0.011,
      metalness: 0.32,
      roughness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.07,
    });
    const grooveMesh = new THREE.Mesh(grooveGeo, grooveMat);
    grooveMesh.position.y = 0.029;
    discGroup.add(grooveMesh);

    // Dynamic center label
    const labelCanvas = document.createElement("canvas");
    labelCanvas.width = 512;
    labelCanvas.height = 512;
    labelCanvasRef.current = labelCanvas;

    const initialSideB = modeKey === "runnin";
    drawCenterLabel(labelCanvas, {
      title: track?.title || "Heavy Rotation",
      artist: track?.artist || "Spotify",
      modeLabel,
      sideLabel: initialSideB ? "SIDE B" : "SIDE A",
      index: trackIndex,
      isSideB: initialSideB,
    });

    const labelTex = new THREE.CanvasTexture(labelCanvas);
    labelTex.colorSpace = THREE.SRGBColorSpace;
    labelTex.anisotropy = 4;
    labelTexRef.current = labelTex;

    const labelGeo = new THREE.CircleGeometry(0.7, 64);
    labelGeo.rotateX(-Math.PI / 2);
    const labelMat = new THREE.MeshStandardMaterial({
      map: labelTex,
      roughness: 0.65,
      metalness: 0.04,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = 0.031;
    discGroup.add(labelMesh);

    // Center spindle
    const spindleGeo = new THREE.CylinderGeometry(0.05, 0.052, 0.16, 24);
    const spindleMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e4e4e7"),
      metalness: 0.92,
      roughness: 0.16,
    });
    const spindleMesh = new THREE.Mesh(spindleGeo, spindleMat);
    spindleMesh.position.y = 0.06;
    rigGroup.add(spindleMesh);

    // Tonearm Assembly (positioned clear of platter edge)
    const armPivot = new THREE.Group();
    armPivot.position.set(1.78, 0.14, -1.44);
    rigGroup.add(armPivot);

    const baseGeo = new THREE.CylinderGeometry(0.24, 0.28, 0.2, 32);
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#18181b"),
      metalness: 0.78,
      roughness: 0.26,
    });
    const baseMesh = new THREE.Mesh(baseGeo, darkMetalMat);
    baseMesh.position.y = -0.08;
    armPivot.add(baseMesh);

    const brushedMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#d4d4d8"),
      metalness: 0.9,
      roughness: 0.18,
    });

    const gimbalGeo = new THREE.TorusGeometry(0.16, 0.025, 12, 32);
    const gimbalMesh = new THREE.Mesh(gimbalGeo, brushedMat);
    gimbalMesh.position.y = 0.06;
    gimbalMesh.rotation.y = Math.PI / 2;
    armPivot.add(gimbalMesh);

    const capGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.14, 20);
    const capMesh = new THREE.Mesh(capGeo, darkMetalMat);
    capMesh.position.y = 0.07;
    armPivot.add(capMesh);

    const armRodGeo = new THREE.CylinderGeometry(0.026, 0.026, 2.08, 16);
    armRodGeo.rotateX(Math.PI / 2);
    const armRod = new THREE.Mesh(armRodGeo, brushedMat);
    armRod.position.set(0, 0.055, 1.0);
    armPivot.add(armRod);

    const weightGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.16, 24);
    weightGeo.rotateX(Math.PI / 2);
    const weightMesh = new THREE.Mesh(weightGeo, darkMetalMat);
    weightMesh.position.set(0, 0.055, -0.24);
    armPivot.add(weightMesh);

    const accentMetalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#FACC15"),
      metalness: 0.55,
      roughness: 0.28,
    });
    const weightRingGeo = new THREE.TorusGeometry(0.102, 0.012, 8, 24);
    const weightRing = new THREE.Mesh(weightRingGeo, accentMetalMat);
    weightRing.position.set(0, 0.055, -0.19);
    armPivot.add(weightRing);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.05, 2.06);
    headGroup.rotation.y = -0.26;
    armPivot.add(headGroup);

    const headGeo = new THREE.BoxGeometry(0.15, 0.055, 0.26);
    const headMesh = new THREE.Mesh(headGeo, darkMetalMat);
    headGroup.add(headMesh);

    const cartGeo = new THREE.BoxGeometry(0.11, 0.045, 0.14);
    const cartMesh = new THREE.Mesh(cartGeo, accentMetalMat);
    cartMesh.position.set(0, -0.04, 0.04);
    headGroup.add(cartMesh);

    const needleGeo = new THREE.ConeGeometry(0.016, 0.065, 10);
    needleGeo.rotateX(Math.PI);
    const needleMesh = new THREE.Mesh(needleGeo, brushedMat);
    needleMesh.position.set(0, -0.07, 0.065);
    headGroup.add(needleMesh);

    let tiltX = 0;
    let tiltY = 0;
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      tiltY = nx * 0.14;
      tiltX = ny * 0.09;
    };
    const onPointerLeave = () => {
      tiltX = 0;
      tiltY = 0;
    };
    const onClick = () => {
      if (onToggleRef.current) onToggleRef.current();
    };

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);
    container.addEventListener("click", onClick);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      updateCamera();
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

    let spinVel = isPlayingRef.current ? 0.012 : 0;
    let frameId;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const playing = isPlayingRef.current;

      const targetVel = playing ? 0.012 : 0;
      spinVel += (targetVel - spinVel) * 0.045;
      discGroup.rotation.y -= spinVel;

      dropRef.current *= 0.85;
      discGroup.position.y = dropRef.current * 0.04;

      const targetArmY = playing ? -0.34 : 0.22;
      const targetArmX = playing ? 0.039 : -0.07;
      armPivot.rotation.y += (targetArmY - armPivot.rotation.y) * 0.075;
      armPivot.rotation.x += (targetArmX - armPivot.rotation.x) * 0.075;

      rigGroup.rotation.x += (tiltX - rigGroup.rotation.x) * 0.06;
      rigGroup.rotation.y += (tiltY - rigGroup.rotation.y) * 0.06;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("click", onClick);
      resizeObserver.disconnect();
      io.disconnect();

      platterGeo.dispose();
      platterMat.dispose();
      discGeo.dispose();
      discMat.dispose();
      grooveGeo.dispose();
      grooveMat.dispose();
      grooveTex.dispose();
      grooveBumpTex.dispose();
      labelGeo.dispose();
      labelMat.dispose();
      labelTex.dispose();
      spindleGeo.dispose();
      spindleMat.dispose();
      baseGeo.dispose();
      darkMetalMat.dispose();
      gimbalGeo.dispose();
      brushedMat.dispose();
      capGeo.dispose();
      armRodGeo.dispose();
      weightGeo.dispose();
      weightRingGeo.dispose();
      accentMetalMat.dispose();
      headGeo.dispose();
      cartGeo.dispose();
      needleGeo.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full cursor-pointer select-none ${className}`}
    />
  );
}