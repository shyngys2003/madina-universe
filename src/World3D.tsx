import { useEffect, useRef } from "react";
import * as THREE from "three";

type Ripple = { mesh: THREE.Mesh; phase: number; speed: number };

export default function World3D({ selectedPlace }: { selectedPlace: number | null }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const selectedPlaceRef = useRef<number | null>(selectedPlace);

  useEffect(() => { selectedPlaceRef.current = selectedPlace; }, [selectedPlace]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xc9dfe0);
    scene.fog = new THREE.Fog(0xdce5d6, 13, 28);

    const camera = new THREE.PerspectiveCamera(39, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 4.35, 10.8);
    camera.lookAt(0, 1.05, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xe7f4f0, 0x8a8063, 1.65));

    const sunlight = new THREE.DirectionalLight(0xffe3a6, 3.1);
    sunlight.position.set(-5, 9, 5);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(1536, 1536);
    sunlight.shadow.camera.left = -9;
    sunlight.shadow.camera.right = 9;
    sunlight.shadow.camera.top = 9;
    sunlight.shadow.camera.bottom = -9;
    sunlight.shadow.normalBias = 0.035;
    sunlight.shadow.bias = -0.00015;
    scene.add(sunlight);

    const fillLight = new THREE.DirectionalLight(0xc5e5f1, 1.05);
    fillLight.position.set(5, 5, -5);
    scene.add(fillLight);

    const world = new THREE.Group();
    scene.add(world);

    const mat = (color: number, roughness = 0.88, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness, ...extra });

    // Softly rolling terrain with subtle natural variation.
    const terrainGeometry = new THREE.CircleGeometry(7.15, 112);
    const terrainPositions = terrainGeometry.attributes.position;
    for (let i = 0; i < terrainPositions.count; i++) {
      const x = terrainPositions.getX(i);
      const y = terrainPositions.getY(i);
      const distance = Math.sqrt(x * x + y * y);
      terrainPositions.setZ(i, Math.sin(x * 1.7) * Math.cos(y * 1.35) * 0.035 + Math.sin(distance * 2.1) * 0.018);
    }
    terrainGeometry.computeVertexNormals();
    const ground = new THREE.Mesh(terrainGeometry, mat(0xb5bd8d));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.055;
    ground.receiveShadow = true;
    world.add(ground);

    // Distant rolling garden mounds create layered depth.
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), mat(0x9da979));
    hill.scale.set(6.25, 0.82, 2.65);
    hill.position.set(0, -0.48, -2.35);
    hill.receiveShadow = true;
    world.add(hill);

    const farHill = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat(0xc1c99f));
    farHill.scale.set(5.5, 0.72, 2.35);
    farHill.position.set(-3.7, -0.49, -3.8);
    farHill.receiveShadow = true;
    world.add(farHill);

    // House: warm plaster, timber trim, layered roof and softly glowing windows.
    const house = new THREE.Group();
    house.position.set(0, 0, -0.25);
    world.add(house);

    const houseBody = new THREE.Mesh(new THREE.BoxGeometry(2.18, 1.55, 1.68), mat(0xf1e5cd, 0.96));
    houseBody.position.y = 1.05;
    houseBody.castShadow = true;
    houseBody.receiveShadow = true;
    house.add(houseBody);

    const roofMaterial = mat(0x966b4c, 0.92);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.78, 1.18, 4), roofMaterial);
    roof.position.y = 2.36;
    roof.rotation.y = Math.PI / 4;
    roof.scale.z = 0.8;
    roof.castShadow = true;
    house.add(roof);

    // Eaves and a small chimney make the silhouette feel built, not primitive.
    const eaves = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.09, 1.88), mat(0x80634d));
    eaves.position.set(0, 1.82, 0);
    eaves.castShadow = true;
    house.add(eaves);

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.72, 0.27), mat(0x9a7658));
    chimney.position.set(-0.62, 2.47, -0.28);
    chimney.castShadow = true;
    house.add(chimney);
    const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.34), mat(0x80634d));
    chimneyCap.position.set(-0.62, 2.85, -0.28);
    house.add(chimneyCap);

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.84, 0.09), mat(0x9b704f));
    door.position.set(0.48, 0.57, 0.88);
    door.castShadow = true;
    house.add(door);

    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.48, 0.018), mat(0xb48760));
    doorPanel.position.set(0.48, 0.62, 0.936);
    house.add(doorPanel);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), mat(0xeac65b, 0.28, { metalness: 0.35 }));
    knob.position.set(0.33, 0.57, 0.95);
    house.add(knob);

    const windowGlass = mat(0xb8d8df, 0.28, { emissive: 0x8bb7c0, emissiveIntensity: 0.16 });
    [-0.58, 0.58].forEach((x) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.6, 0.08), mat(0x80634d));
      frame.position.set(x, 1.23, 0.87);
      house.add(frame);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.48, 0.085), windowGlass);
      glass.position.set(x, 1.23, 0.92);
      house.add(glass);
      const vertical = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.5, 0.1), mat(0x80634d));
      vertical.position.set(x, 1.23, 0.975);
      house.add(vertical);
      const horizontal = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.045, 0.1), mat(0x80634d));
      horizontal.position.set(x, 1.23, 0.975);
      house.add(horizontal);
    });

    // A stepping-stone path replaces the single flat strip.
    const pathStones: THREE.Mesh[] = [];
    for (let i = 0; i < 7; i++) {
      const stone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34 + (i % 2) * 0.035, 0.37, 0.075, 7),
        mat(i % 2 ? 0xe2d4b5 : 0xd8c6a4)
      );
      stone.scale.z = 0.72;
      stone.position.set(0.35 + Math.sin(i * 0.55) * 0.09, 0.035, 0.45 + i * 0.48);
      stone.rotation.y = i * 0.18;
      stone.castShadow = true;
      stone.receiveShadow = true;
      world.add(stone);
      pathStones.push(stone);
    }

    // Pond with a reflective surface, a soft shoreline and animated ripples.
    const pondBed = new THREE.Mesh(new THREE.CircleGeometry(1.34, 64), mat(0x8fae9e));
    pondBed.rotation.x = -Math.PI / 2;
    pondBed.scale.set(1.48, 1, 0.88);
    pondBed.position.set(-2.62, 0.005, 1.9);
    pondBed.receiveShadow = true;
    world.add(pondBed);

    const water = new THREE.Mesh(
      new THREE.CircleGeometry(1.22, 64),
      new THREE.MeshPhysicalMaterial({
        color: 0xa9d3dc, roughness: 0.19, metalness: 0.08,
        clearcoat: 0.8, clearcoatRoughness: 0.16,
        transparent: true, opacity: 0.92
      })
    );
    water.rotation.x = -Math.PI / 2;
    water.scale.set(1.48, 1, 0.88);
    water.position.set(-2.62, 0.025, 1.9);
    world.add(water);

    const ripples: Ripple[] = [];
    for (let i = 0; i < 3; i++) {
      const ripple = new THREE.Mesh(
        new THREE.TorusGeometry(0.28 + i * 0.18, 0.012, 6, 64),
        new THREE.MeshBasicMaterial({ color: 0xe8f5e9, transparent: true, opacity: 0.34, depthWrite: false })
      );
      ripple.rotation.x = -Math.PI / 2;
      ripple.scale.set(1.45, 0.78, 1);
      ripple.position.set(-2.62 + (i - 1) * 0.22, 0.045 + i * 0.001, 1.9 + (i % 2) * 0.16);
      world.add(ripple);
      ripples.push({ mesh: ripple, phase: i * 2.1, speed: 0.45 + i * 0.08 });
    }

    // Trees with varied crowns and subtle wind sway.
    const trees: THREE.Group[] = [];
    const createTree = (x: number, z: number, scale = 1, tint = 0x89966b) => {
      const tree = new THREE.Group();
      tree.position.set(x, 0, z);
      tree.scale.setScalar(scale);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.92, 10), mat(0x80634d));
      trunk.position.y = 0.45;
      trunk.castShadow = true;
      tree.add(trunk);

      const crownData = [
        { x: 0, y: 1.12, z: 0, r: 0.57, c: tint },
        { x: -0.27, y: 1.43, z: 0.02, r: 0.42, c: 0xa4ad7c },
        { x: 0.25, y: 1.48, z: -0.04, r: 0.43, c: 0x7f8d62 },
        { x: 0.02, y: 1.83, z: 0, r: 0.32, c: 0xb2b985 }
      ];
      crownData.forEach((item) => {
        const crown = new THREE.Mesh(new THREE.SphereGeometry(item.r, 28, 20), mat(item.c));
        crown.position.set(item.x, item.y, item.z);
        crown.scale.set(1, 1.08, 0.94);
        crown.castShadow = true;
        crown.receiveShadow = true;
        tree.add(crown);
      });
      world.add(tree);
      trees.push(tree);
      return tree;
    };

    createTree(-3.05, -0.55, 0.93, 0x89966b);
    createTree(3.0, -0.92, 0.88, 0x87936a);
    createTree(-4.05, -2.25, 0.72, 0x9aa574);
    createTree(4.0, -2.45, 0.76, 0x89966b);

    // Low shrubs and small clumps soften the horizon line.
    const shrubs = [
      [-1.75, -1.45, 0.38], [1.85, -1.65, 0.34], [3.8, 0.15, 0.3], [-3.9, 0.25, 0.32]
    ];
    shrubs.forEach(([x, z, s], index) => {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), mat(index % 2 ? 0x87966a : 0x9ca977));
      bush.position.set(x, 0.26, z);
      bush.scale.set(s * 1.5, s, s);
      bush.castShadow = true;
      world.add(bush);
    });

    // Flower heads have individual petals and gently moving stems.
    const flowers: THREE.Group[] = [];
    const flowerPalette = [0xf4e5b3, 0xf2d6cf, 0xf8f1dc, 0xd9dcae];
    for (let i = 0; i < 38; i++) {
      const angle = (i / 38) * Math.PI * 2 + (i % 3) * 0.13;
      const radius = 2.15 + (i % 5) * 0.48;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius * 0.68 + 1.05;
      if (x > -1.15 && x < 1.2 && z > -0.7 && z < 2.2) continue;

      const flower = new THREE.Group();
      flower.position.set(x, 0, z);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.34, 6), mat(0x71845f));
      stem.position.y = 0.17;
      flower.add(stem);
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), mat(0xeac65b, 0.65));
      center.position.y = 0.37;
      flower.add(center);
      const petalMaterial = mat(flowerPalette[i % flowerPalette.length], 0.82);
      for (let p = 0; p < 5; p++) {
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), petalMaterial);
        const a = (p / 5) * Math.PI * 2;
        petal.position.set(Math.cos(a) * 0.075, 0.37, Math.sin(a) * 0.075);
        petal.scale.set(1, 0.48, 0.72);
        flower.add(petal);
      }
      world.add(flower);
      flowers.push(flower);
    }

    // A few soft clouds add scale and movement to the sky.
    const clouds: THREE.Group[] = [];
    const createCloud = (x: number, y: number, z: number, scale: number) => {
      const cloud = new THREE.Group();
      cloud.position.set(x, y, z);
      cloud.scale.setScalar(scale);
      const cloudMaterial = new THREE.MeshStandardMaterial({ color: 0xf7f4e9, roughness: 1, transparent: true, opacity: 0.78 });
      [[0, 0, 0, 0.42], [0.35, 0.08, 0, 0.31], [-0.32, 0.04, 0.02, 0.28]].forEach(([cx, cy, cz, r]) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), cloudMaterial);
        puff.position.set(cx, cy, cz);
        cloud.add(puff);
      });
      world.add(cloud);
      clouds.push(cloud);
    };
    createCloud(-4.8, 4.05, -4.7, 0.72);
    createCloud(4.9, 3.65, -5.2, 0.58);

    // Sun disc and a restrained atmospheric halo.
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.56, 40, 40), new THREE.MeshBasicMaterial({ color: 0xf4d98b }));
    sun.position.set(3.5, 4.15, -4.1);
    world.add(sun);
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.88, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0xf4d98b, transparent: true, opacity: 0.11, depthWrite: false })
    );
    halo.position.copy(sun.position);
    world.add(halo);

    // Fine floating pollen catches the sunlight without obscuring the scene.
    const particleCount = 64;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 10;
      particlePositions[i * 3 + 1] = Math.random() * 4.5;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 7;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const pollen = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({ color: 0xfff0bd, size: 0.035, transparent: true, opacity: 0.65, sizeAttenuation: true, depthWrite: false })
    );
    world.add(pollen);

    let frame = 0;
    let animationId = 0;
    let pointerX = 0;
    let pointerY = 0;
    const clock = new THREE.Clock();

    const onPointerMove = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.12;
      pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.07;
    };
    mount.addEventListener("pointermove", onPointerMove);

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.04);
      frame += delta;

      house.position.y = Math.sin(frame * 0.75) * 0.012;
      sun.position.y = 4.15 + Math.sin(frame * 0.28) * 0.045;
      halo.position.copy(sun.position);

      trees.forEach((tree, index) => {
        tree.rotation.z = Math.sin(frame * 0.72 + index * 1.7) * 0.012;
      });
      flowers.forEach((flower, index) => {
        flower.rotation.z = Math.sin(frame * 1.15 + index * 0.9) * 0.055;
      });
      clouds.forEach((cloud, index) => {
        cloud.position.x += Math.sin(frame * 0.08 + index) * delta * 0.035;
      });
      ripples.forEach(({ mesh, phase, speed }) => {
        const pulse = (Math.sin(frame * speed + phase) + 1) / 2;
        mesh.scale.set(1.45 + pulse * 0.45, 0.78 + pulse * 0.25, 1);
        (mesh.material as THREE.MeshBasicMaterial).opacity = 0.12 + (1 - pulse) * 0.2;
      });

      pollen.rotation.y += delta * 0.018;
      const positions = particleGeometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 1] += delta * (0.035 + (i % 4) * 0.012);
        positions[i * 3] += Math.sin(frame * 0.5 + i) * delta * 0.008;
        if (positions[i * 3 + 1] > 5) positions[i * 3 + 1] = 0;
      }
      particleGeometry.attributes.position.needsUpdate = true;

      world.rotation.y += (pointerX - world.rotation.y) * 0.018;
      world.rotation.x += (-pointerY - world.rotation.x) * 0.018;

      const place = selectedPlaceRef.current;
      const cameraPosition = place === 1
        ? new THREE.Vector3(2.8, 4.65, 9.1)
        : place === 2
          ? new THREE.Vector3(-3.65, 3.75, 7.9)
          : new THREE.Vector3(0, 4.35, 10.8);
      const lookTarget = place === 1
        ? new THREE.Vector3(0, 0.72, 1.15)
        : place === 2
          ? new THREE.Vector3(-2.62, 0.08, 1.9)
          : new THREE.Vector3(0, 1.05, 0);
      camera.position.lerp(cameraPosition, 1 - Math.pow(0.02, delta));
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
          if (Array.isArray(material)) material.forEach((item) => item.dispose());
          else material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div className="world3d-container" ref={mountRef} />;
}
