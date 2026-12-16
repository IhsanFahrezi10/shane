import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function createRoundedCardShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export default function Lanyard3D({
  name = "Ihsan Fahrezi",
  role = "IT & Full-Stack Developer",
  brand = "MYBABYSHANE",
  photoUrl = "/profile.png",
  className = "",
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / container.clientHeight,
      0.1,
      50
    );
    camera.position.set(0, 0.1, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const keyLight = new THREE.DirectionalLight(0xfacc15, 2.2);
    keyLight.position.set(3, 5, 5);
    scene.add(keyLight);

    const backLight = new THREE.DirectionalLight(0xffffff, 1.4);
    backLight.position.set(-4, -2, -4);
    scene.add(backLight);

    // Card Dimensions
    const cardW = 2.1;
    const cardH = 3.0;
    const cardDepth = 0.08;

    const cardGroup = new THREE.Group();
    scene.add(cardGroup);

    // 1. Glass Slab Body
    const shape = createRoundedCardShape(cardW, cardH, 0.18);
    const slabGeo = new THREE.ExtrudeGeometry(shape, {
      depth: cardDepth,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 4,
    });
    slabGeo.center();

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#18181b"),
      transmission: 0.55,
      transparent: true,
      opacity: 0.96,
      roughness: 0.14,
      metalness: 0.1,
      ior: 1.45,
      thickness: 0.5,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    });
    const slabMesh = new THREE.Mesh(slabGeo, glassMat);
    cardGroup.add(slabMesh);

    // 2. Canvas Print Face (Front)
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 732;
    const ctx = canvas.getContext("2d");

    const drawCardTexture = (img) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Dark glass background gradient
      const grad = ctx.createLinearGradient(0, 0, 512, 732);
      grad.addColorStop(0, "rgba(24, 24, 27, 0.94)");
      grad.addColorStop(1, "rgba(9, 9, 11, 0.98)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(12, 12, 488, 708, 36);
      ctx.fill();

      // Yellow accent border
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(14, 14, 484, 704, 34);
      ctx.stroke();

      // Lanyard slot hole graphic
      ctx.fillStyle = "#09090b";
      ctx.beginPath();
      ctx.roundRect(206, 34, 100, 18, 9);
      ctx.fill();

      // Top Brand Pill
      ctx.fillStyle = "#FACC15";
      ctx.beginPath();
      ctx.roundRect(42, 76, 195, 34, 17);
      ctx.fill();
      ctx.fillStyle = "#09090b";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText(brand.toUpperCase(), 62, 99);

      // Year Tag
      ctx.fillStyle = "rgba(250, 204, 21, 0.16)";
      ctx.beginPath();
      ctx.roundRect(380, 76, 90, 34, 17);
      ctx.fill();
      ctx.fillStyle = "#FACC15";
      ctx.font = "bold 18px monospace";
      ctx.fillText("2026", 402, 99);

      // Photo Frame
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(42, 134, 428, 355, 24);
      ctx.clip();
      ctx.fillStyle = "#27272a";
      ctx.fillRect(42, 134, 428, 355);

      if (img) {
        const scale = Math.max(428 / img.width, 355 / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, 42 + (428 - dw) / 2, 134 + (355 - dh) / 2 + 12, dw, dh);
      } else {
        ctx.fillStyle = "#FACC15";
        ctx.font = "bold 96px sans-serif";
        ctx.fillText("IF", 205, 340);
      }
      ctx.restore();

      // Name & Role
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 38px sans-serif";
      ctx.fillText(name, 42, 545);

      ctx.fillStyle = "#a1a1aa";
      ctx.font = "500 22px sans-serif";
      ctx.fillText(role, 42, 582);

      // Bottom Barcode / Status
      ctx.fillStyle = "#FACC15";
      for (let i = 0; i < 24; i++) {
        const bw = i % 3 === 0 ? 7 : 3;
        ctx.fillRect(42 + i * 11, 635, bw, 42);
      }
      ctx.fillStyle = "#FACC15";
      ctx.font = "bold 18px monospace";
      ctx.fillText("VERIFIED DEV", 332, 663);
    };

    drawCardTexture(null);
    const faceTexture = new THREE.CanvasTexture(canvas);
    faceTexture.colorSpace = THREE.SRGBColorSpace;
    faceTexture.anisotropy = 4;

    const profileImg = new Image();
    profileImg.src = photoUrl;
    profileImg.onload = () => {
      drawCardTexture(profileImg);
      faceTexture.needsUpdate = true;
    };

    const frontFace = new THREE.Mesh(
      new THREE.PlaneGeometry(cardW - 0.04, cardH - 0.04),
      new THREE.MeshStandardMaterial({
        map: faceTexture,
        transparent: true,
        roughness: 0.25,
        metalness: 0.05,
      })
    );
    frontFace.position.z = cardDepth / 2 + 0.022;
    cardGroup.add(frontFace);

    // 3. Metallic Clip at Top of Card
    const clipMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.22, 0.14),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#FACC15"),
        metalness: 0.85,
        roughness: 0.2,
      })
    );
    clipMesh.position.set(0, cardH / 2 + 0.08, 0);
    cardGroup.add(clipMesh);

    // 4. Lanyard Strap (Dynamic Tube)
    const strapMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#18181b"),
      roughness: 0.65,
      metalness: 0.1,
    });
    const anchorTop = new THREE.Vector3(0, 3.2, -0.1);
    let strapMesh = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.LineCurve3(anchorTop, new THREE.Vector3(0, cardH / 2 + 0.15, 0)),
        8,
        0.055,
        8,
        false
      ),
      strapMat
    );
    scene.add(strapMesh);

    // Spring Pendulum Physics
    let isDragging = false;
    const pos = new THREE.Vector2(0, -0.35);
    const vel = new THREE.Vector2(0, 0);
    const restPos = new THREE.Vector2(0, -0.35);
    let hoverX = 0;
    let hoverY = 0;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const updatePointer = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e) => {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(cardGroup.children, true);
      if (hits.length > 0) {
        isDragging = true;
        container.style.cursor = "grabbing";
      }
    };

    const onPointerMove = (e) => {
      updatePointer(e);
      hoverX = pointer.x;
      hoverY = pointer.y;

      if (isDragging) {
        pos.x = THREE.MathUtils.clamp(pointer.x * 2.1, -1.8, 1.8);
        pos.y = THREE.MathUtils.clamp(pointer.y * 1.8, -1.5, 1.1);
        vel.set(0, 0);
      }
    };

    const onPointerUp = () => {
      if (isDragging) {
        isDragging = false;
        container.style.cursor = "grab";
      }
    };

    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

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
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();

      if (!isDragging) {
        const targetX = restPos.x + Math.sin(t * 1.2) * 0.08;
        const targetY = restPos.y + Math.cos(t * 1.6) * 0.05;
        const forceX = (targetX - pos.x) * 0.08;
        const forceY = (targetY - pos.y) * 0.08;
        vel.x = (vel.x + forceX) * 0.88;
        vel.y = (vel.y + forceY) * 0.88;
        pos.add(vel);
      }

      cardGroup.position.set(pos.x, pos.y, 0);
      cardGroup.rotation.z = -pos.x * 0.35 - vel.x * 1.2;
      cardGroup.rotation.y += ((hoverX * 0.45 + pos.x * 0.3) - cardGroup.rotation.y) * 0.1;
      cardGroup.rotation.x += ((-hoverY * 0.25) - cardGroup.rotation.x) * 0.1;

      // Update Lanyard Curve
      const clipWorld = new THREE.Vector3(0, cardH / 2 + 0.12, 0);
      cardGroup.localToWorld(clipWorld);
      const midPoint = new THREE.Vector3(
        clipWorld.x * 0.45,
        (anchorTop.y + clipWorld.y) * 0.5,
        0.15
      );
      const curve = new THREE.QuadraticBezierCurve3(anchorTop, midPoint, clipWorld);
      strapMesh.geometry.dispose();
      strapMesh.geometry = new THREE.TubeGeometry(curve, 16, 0.055, 6, false);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      resizeObserver.disconnect();
      io.disconnect();

      slabGeo.dispose();
      glassMat.dispose();
      faceTexture.dispose();
      strapMesh.geometry.dispose();
      strapMat.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [name, role, brand, photoUrl]);

  return (
    <div
      ref={containerRef}
      title="Tarik & ayunkan ID Card 3D"
      className={`relative w-full h-[380px] md:h-[440px] cursor-grab active:cursor-grabbing touch-pan-y select-none ${className}`}
    />
  );
}