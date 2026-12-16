import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export default function Scene3D({ className = "" }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 6.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Studio Environment untuk pantulan & refraksi kaca
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;

    // Pencahayaan
    scene.add(new THREE.AmbientLight(0xffffff, 0.75));

    const keyLight = new THREE.DirectionalLight(0xfacc15, 2.6);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.6);
    rimLight.position.set(-5, -3, 4);
    scene.add(rimLight);

    // Material Kaca & Emas
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ffffff"),
      transmission: 0.92,
      opacity: 1,
      transparent: true,
      roughness: 0.06,
      metalness: 0.02,
      ior: 1.5,
      thickness: 1.2,
      attenuationColor: new THREE.Color("#FACC15"),
      attenuationDistance: 2.4,
      iridescence: 0.65,
      iridescenceIOR: 1.32,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    });

    const goldWireMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#FACC15"),
      emissive: new THREE.Color("#FACC15"),
      emissiveIntensity: 0.4,
      wireframe: true,
    });

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. SWEEPING HALO RING (Melingkar lebar di belakang bahu & kepala)
    const haloGroup = new THREE.Group();
    haloGroup.rotation.set(Math.PI / 2.7, -Math.PI / 7, 0.2);
    rootGroup.add(haloGroup);

    const haloGlass = new THREE.Mesh(
      new THREE.TorusGeometry(2.25, 0.075, 24, 140),
      glassMat
    );
    haloGroup.add(haloGlass);

    const haloLine = new THREE.Mesh(
      new THREE.TorusGeometry(2.45, 0.012, 16, 140),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#FACC15"),
        transparent: true,
        opacity: 0.75,
      })
    );
    haloGroup.add(haloLine);

    // 2. LEFT FLANK: FACETED DIAMOND CRYSTAL
    const leftCluster = new THREE.Group();
    rootGroup.add(leftCluster);

    const crystalOuter = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 0),
      glassMat
    );
    const crystalInner = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 0),
      goldWireMat
    );
    leftCluster.add(crystalOuter, crystalInner);

    // 3. RIGHT FLANK: GYROSCOPE DODECAHEDRON CORE
    const rightCluster = new THREE.Group();
    rootGroup.add(rightCluster);

    const coreGlass = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.52, 0),
      glassMat
    );
    const gyroRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.016, 16, 80),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#FACC15"),
        transparent: true,
        opacity: 0.85,
      })
    );
    gyroRing1.rotation.x = Math.PI / 3;

    const gyroRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.01, 16, 80),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#a3a3a3"),
        transparent: true,
        opacity: 0.45,
      })
    );
    gyroRing2.rotation.y = Math.PI / 3;
    rightCluster.add(coreGlass, gyroRing1, gyroRing2);

    // 4. ORBITING SPARK PARTICLES
    const particleCount = 60;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.9 + Math.random() * 1.6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 1.3;
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.85;
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color("#FACC15"),
      size: 0.05,
      transparent: true,
      opacity: 0.85,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    rootGroup.add(particles);

    // Posisi responsif supaya tidak tertutup foto di tengah
    const updateLayout = () => {
      const isMobile = camera.aspect < 1.15;
      if (isMobile) {
        haloGroup.scale.setScalar(0.68);
        haloGroup.position.set(0, 0.25, 0);
        leftCluster.position.set(-1.18, 1.05, 0.3);
        leftCluster.scale.setScalar(0.75);
        rightCluster.position.set(1.18, -0.75, 0.3);
        rightCluster.scale.setScalar(0.75);
      } else {
        haloGroup.scale.setScalar(1);
        haloGroup.position.set(0, 0.1, 0);
        leftCluster.position.set(-2.55, 0.55, 0.4);
        leftCluster.scale.setScalar(1);
        rightCluster.position.set(2.55, -0.35, 0.4);
        rightCluster.scale.setScalar(1);
      }
    };
    updateLayout();

    // Tracking Pointer & Scroll
    let targetX = 0;
    let targetY = 0;
    let scrollProgress = 0;

    const onPointerMove = (e) => {
      const normX = (e.clientX / window.innerWidth) * 2 - 1;
      const normY = (e.clientY / window.innerHeight) * 2 - 1;
      targetY = normX * 0.35;
      targetX = normY * 0.25;
    };

    const onScroll = () => {
      scrollProgress = Math.min(window.scrollY / 600, 1.5);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateLayout();
    });
    resizeObserver.observe(container);

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();

      // Animasi Halo
      haloGlass.rotation.z = t * 0.25 + scrollProgress * 1.2;
      haloLine.rotation.z = -t * 0.18;

      // Animasi Crystal Kiri
      crystalOuter.rotation.y = t * 0.55;
      crystalOuter.rotation.x = Math.sin(t * 0.7) * 0.3;
      crystalInner.rotation.y = -t * 0.8;
      leftCluster.position.y += Math.sin(t * 1.6) * 0.002;

      // Animasi Gyroscope Kanan
      coreGlass.rotation.x = t * 0.35;
      coreGlass.rotation.y = t * 0.45;
      gyroRing1.rotation.z = t * 0.7;
      gyroRing2.rotation.x = -t * 0.55;
      rightCluster.position.y += Math.cos(t * 1.4) * 0.002;

      // Partikel
      particles.rotation.y = t * 0.06;

      // Parallax halus + efek scroll
      rootGroup.rotation.x += (targetX + scrollProgress * 0.25 - rootGroup.rotation.x) * 0.06;
      rootGroup.rotation.y += (targetY + scrollProgress * 0.35 - rootGroup.rotation.y) * 0.06;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();

      glassMat.dispose();
      goldWireMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      envTexture.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[420px] md:h-[620px] pointer-events-none select-none ${className}`}
    />
  );
}