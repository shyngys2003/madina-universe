
import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function World3D({ selectedPlace }: { selectedPlace: number | null }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const selectedPlaceRef = useRef<number | null>(selectedPlace);

  useEffect(() => { selectedPlaceRef.current = selectedPlace; }, [selectedPlace]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      42,
      mount.clientWidth / mount.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 4.2, 10.5);
    camera.lookAt(0, 1.2, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    mount.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xfff4df, 2.1);
    scene.add(ambient);

    const sunlight = new THREE.DirectionalLight(0xffe5a6, 3);
    sunlight.position.set(-4, 8, 6);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(1024, 1024);
    scene.add(sunlight);

    const fillLight = new THREE.DirectionalLight(0xc5e5f1, 1.2);
    fillLight.position.set(5, 4, -5);
    scene.add(fillLight);

    const world = new THREE.Group();
    scene.add(world);

    const makeMaterial = (color: number, roughness = 0.9) =>
      new THREE.MeshStandardMaterial({ color, roughness });

    const groundMaterial = makeMaterial(0x9ca77b);
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(7, 80),
      groundMaterial
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    world.add(ground);

    const lake = new THREE.Mesh(
      new THREE.CircleGeometry(1.1, 48),
      new THREE.MeshStandardMaterial({ color: 0xa9cde0, roughness: 0.15, metalness: 0.1 })
    );
    lake.rotation.x = -Math.PI / 2;
    lake.scale.set(1.4, 1, 0.8);
    lake.position.set(-2.6, 0.012, 1.9);
    world.add(lake);

    const hillMaterial = makeMaterial(0x89916a);
    const hill = new THREE.Mesh(
      new THREE.SphereGeometry(1, 48, 32),
      hillMaterial
    );
    hill.scale.set(6.5, 1.15, 2.8);
    hill.position.set(0, -0.5, -2.2);
    hill.receiveShadow = true;
    world.add(hill);

    const distantHill = new THREE.Mesh(
      new THREE.SphereGeometry(1, 40, 28),
      makeMaterial(0xb2bd91)
    );
    distantHill.scale.set(5.4, 0.85, 2.3);
    distantHill.position.set(-3.8, -0.45, -3.6);
    world.add(distantHill);

    // Дом
    const house = new THREE.Group();
    house.position.set(0, 0, -0.2);
    world.add(house);

    const houseBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 1.55, 1.65),
      makeMaterial(0xf1dfbd)
    );
    houseBody.position.y = 1.05;
    houseBody.castShadow = true;
    houseBody.receiveShadow = true;
    house.add(houseBody);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(1.72, 1.15, 4),
      makeMaterial(0x80634d)
    );
    roof.position.y = 2.35;
    roof.rotation.y = Math.PI / 4;
    roof.scale.z = 0.78;
    roof.castShadow = true;
    house.add(roof);

    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.43, 0.83, 0.08),
      makeMaterial(0x9a7658)
    );
    door.position.set(0.48, 0.57, 0.86);
    house.add(door);

    const doorKnob = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 16, 12),
      makeMaterial(0xeac65b, 0.35)
    );
    doorKnob.position.set(0.34, 0.57, 0.92);
    house.add(doorKnob);

    const windowMaterial = new THREE.MeshStandardMaterial({
      color: 0xa9cde0,
      emissive: 0x6b9eae,
      emissiveIntensity: 0.25,
      roughness: 0.35,
    });

    [-0.57, 0.57].forEach((x) => {
      const window = new THREE.Mesh(
        new THREE.BoxGeometry(0.43, 0.48, 0.09),
        windowMaterial
      );
      window.position.set(x, 1.22, 0.85);
      house.add(window);

      const cross = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.5, 0.11),
        makeMaterial(0x80634d)
      );
      cross.position.set(x, 1.22, 0.91);
      house.add(cross);

      const crossHorizontal = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.045, 0.11),
        makeMaterial(0x80634d)
      );
      crossHorizontal.position.set(x, 1.22, 0.91);
      house.add(crossHorizontal);
    });

    // Дорожка к дому
    const path = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.035, 3.1),
      makeMaterial(0xd8c39d)
    );
    path.position.set(0.35, 0.01, 1.8);
    path.rotation.x = -0.04;
    world.add(path);

    // Деревья
    const createTree = (x: number, z: number, scale = 1) => {
      const tree = new THREE.Group();
      tree.position.set(x, 0, z);
      tree.scale.setScalar(scale);

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.16, 0.85, 10),
        makeMaterial(0x80634d)
      );
      trunk.position.y = 0.42;
      trunk.castShadow = true;
      tree.add(trunk);

      const leaves = [
        { y: 1.05, radius: 0.62, color: 0x89916a },
        { y: 1.55, radius: 0.47, color: 0x74845f },
        { y: 1.95, radius: 0.3, color: 0xa1aa7b },
      ];

      leaves.forEach((leaf) => {
        const crown = new THREE.Mesh(
          new THREE.SphereGeometry(leaf.radius, 24, 18),
          makeMaterial(leaf.color)
        );
        crown.position.y = leaf.y;
        crown.castShadow = true;
        tree.add(crown);
      });

      world.add(tree);
      return tree;
    };

    const trees = [
      createTree(-3.0, -0.5, 0.9),
      createTree(3.0, -1.0, 0.85),
      createTree(-4.0, -2.2, 0.7),
      createTree(4.0, -2.5, 0.75),
    ];

    // Солнце
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 40, 40),
      new THREE.MeshBasicMaterial({ color: 0xf4d98b })
    );
    sun.position.set(3.5, 4.1, -4);
    world.add(sun);

    const sunGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 32, 32),
      new THREE.MeshBasicMaterial({
        color: 0xf4d98b,
        transparent: true,
        opacity: 0.13,
        depthWrite: false,
      })
    );
    sunGlow.position.copy(sun.position);
    world.add(sunGlow);

    // Маленькие цветы
    const flowerMaterial = makeMaterial(0xf3e2a8);

    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const radius = 2.3 + (i % 4) * 0.55;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius * 0.7 + 1;

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.025, 0.3, 6),
        makeMaterial(0x71845f)
      );
      stem.position.set(x, 0.15, z);
      world.add(stem);

      const flower = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 12, 10),
        flowerMaterial
      );
      flower.scale.set(1, 0.55, 1);
      flower.position.set(x, 0.32, z);
      world.add(flower);

    }

    // Парящие светящиеся частицы
    const particleCount = 90;
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 10;
      particlePositions[i * 3 + 1] = Math.random() * 4.5;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 7;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({
      color: 0xfff0bd,
      size: 0.055,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    world.add(particles);

    let frame = 0;
    let animationId = 0;
    let pointerX = 0;
    let pointerY = 0;

    const onPointerMove = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.18;
      pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.1;
    };

    mount.addEventListener("pointermove", onPointerMove);

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      frame += 0.01;

      house.position.y = Math.sin(frame * 0.8) * 0.035;
      sun.position.y = 4.1 + Math.sin(frame * 0.4) * 0.08;
      sunGlow.position.copy(sun.position);

      trees.forEach((tree, index) => {
        tree.rotation.z = Math.sin(frame + index) * 0.025;
      });

      particles.rotation.y += 0.0007;
      const positions = particleGeometry.attributes.position.array as Float32Array;

      for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 1] += 0.002 + (i % 4) * 0.0005;
        if (positions[i * 3 + 1] > 5) {
          positions[i * 3 + 1] = 0;
        }
      }

      particleGeometry.attributes.position.needsUpdate = true;

      world.rotation.y += (pointerX - world.rotation.y) * 0.025;
      world.rotation.x += (-pointerY - world.rotation.x) * 0.025;

      const place = selectedPlaceRef.current;
      const cameraPosition = place === 1 ? new THREE.Vector3(2.8, 4.8, 9.2) : place === 2 ? new THREE.Vector3(-3.8, 4.1, 8.2) : new THREE.Vector3(0, 4.2, 10.5);
      const lookTarget = place === 1 ? new THREE.Vector3(0, 0.7, 1.2) : place === 2 ? new THREE.Vector3(-2.6, 0, 1.9) : new THREE.Vector3(0, 1.1, 0);
      camera.position.lerp(cameraPosition, 0.018);
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
    };

    animate();

    const resizeObserver = new ResizeObserver(() => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (!width || !height) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });

    resizeObserver.observe(mount);

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      mount.removeEventListener("pointermove", onPointerMove);

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
          const material = object.material;
          if (Array.isArray(material)) {
            material.forEach((item) => item.dispose());
          } else {
            material.dispose();
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div className="world3d-container" ref={mountRef} />;
}
