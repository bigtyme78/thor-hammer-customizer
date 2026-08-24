import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { ThreeMFLoader } from 'three/addons/loaders/3MFLoader.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';

export default function HammerViewer({ 
  primaryColor,
  secondaryColor,
  accentColor,
  selectedEmblem,
  customLogoUrl,
  renderMode = 'solid', // 'solid' | 'wireframe' | 'x-ray'
  explodedView = false,
  activeTool = 'rotate',
  lightningActive = false
}) {
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  
  // Group refs for assembly and exploded view lerping
  const hammerGroupRef = useRef(null);
  const headMeshGroupRef = useRef(null);
  const headGlbMeshRef = useRef(null);
  const leftCapGroupRef = useRef(null);
  const rightCapGroupRef = useRef(null);
  const emblemDiscGroupRef = useRef(null);
  const handleGroupRef = useRef(null);
  const pommelGroupRef = useRef(null);
  const customGlbGroupRef = useRef(null);
  
  // Material refs
  const primaryMatRef = useRef(null);
  const secondaryMatRef = useRef(null);
  const accentMatRef = useRef(null);
  const glowLightRef = useRef(null);
  const emblemCanvasRef = useRef(document.createElement('canvas'));

  // Target positions for exploded animation
  const explosionOffset = useRef(0);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 600;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x08090d);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 3, 22);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 35;
    controls.minDistance = 6;
    controls.target.set(0, 1, 0);
    controlsRef.current = controls;

    // 5. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const mainKeyLight = new THREE.DirectionalLight(0xfff8ea, 1.8);
    mainKeyLight.position.set(12, 18, 12);
    mainKeyLight.castShadow = true;
    mainKeyLight.shadow.mapSize.width = 2048;
    mainKeyLight.shadow.mapSize.height = 2048;
    mainKeyLight.shadow.bias = -0.0001;
    scene.add(mainKeyLight);

    const rimLightBlue = new THREE.DirectionalLight(0x00e5ff, 1.4);
    rimLightBlue.position.set(-14, 8, -12);
    scene.add(rimLightBlue);

    const fillLightWarm = new THREE.DirectionalLight(0xffaa55, 0.6);
    fillLightWarm.position.set(0, -10, 10);
    scene.add(fillLightWarm);

    const glowPointLight = new THREE.PointLight(accentColor ? accentColor.hex : 0x00f0ff, 3.5, 12);
    glowPointLight.position.set(0, 4, 3.5);
    scene.add(glowPointLight);
    glowLightRef.current = glowPointLight;

    // 6. Base Materials
    const primaryMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(primaryColor ? primaryColor.hex : '#18191c'),
      roughness: 0.35,
      metalness: 0.85,
      side: THREE.DoubleSide
    });
    primaryMatRef.current = primaryMat;

    const secondaryMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(secondaryColor ? secondaryColor.hex : '#d4af37'),
      roughness: 0.25,
      metalness: 0.95,
      side: THREE.DoubleSide
    });
    secondaryMatRef.current = secondaryMat;

    const emblemTexture = createEmblemTexture(
      selectedEmblem ? selectedEmblem.svgType : 'yggdrasil', 
      accentColor ? accentColor.hex : '#00f0ff',
      customLogoUrl,
      selectedEmblem && !!selectedEmblem.glbUrl
    );
    const accentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xffffff),
      map: emblemTexture,
      emissiveMap: emblemTexture,
      emissive: new THREE.Color(accentColor ? accentColor.hex : '#00f0ff'),
      emissiveIntensity: 2.2,
      roughness: 0.2,
      metalness: 0.1
    });
    accentMatRef.current = accentMat;

    // 7. Assemble 3D Mjolnir Geometry
    const rootHammerGroup = new THREE.Group();
    scene.add(rootHammerGroup);
    hammerGroupRef.current = rootHammerGroup;

    buildHighPolyHammer(rootHammerGroup, primaryMat, secondaryMat, accentMat);

    // Group for 3D Converted Models (3MF, STL, GLB)
    const customGlbGroup = new THREE.Group();
    rootHammerGroup.add(customGlbGroup);
    customGlbGroupRef.current = customGlbGroup;

    // Load converted 3D Head model head-makerworld-version-100.glb
    loadConvertedHeadModel(headMeshGroupRef.current, primaryMat);

    // 8. Ground Ring
    const ringGeo = new THREE.RingGeometry(8, 14, 64);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x12141c,
      roughness: 0.2,
      metalness: 0.8,
      side: THREE.DoubleSide
    });
    const pedestal = new THREE.Mesh(ringGeo, ringMat);
    pedestal.rotation.x = -Math.PI / 2;
    pedestal.position.y = -6.5;
    scene.add(pedestal);

    const grid = new THREE.GridHelper(30, 30, 0x00f0ff, 0x1f222e);
    grid.position.y = -6.49;
    grid.material.opacity = 0.15;
    grid.material.transparent = true;
    scene.add(grid);

    // 9. Animation Loop
    let animationId;
    const clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      if (activeTool === 'rotate' && controlsRef.current && !controlsRef.current.state == -1) {
        rootHammerGroup.rotation.y += 0.003;
      }

      rootHammerGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.2;

      const targetExplosion = explodedView ? 1.0 : 0.0;
      explosionOffset.current += (targetExplosion - explosionOffset.current) * 0.08;

      if (headMeshGroupRef.current) {
        headMeshGroupRef.current.position.y = 4.2 + explosionOffset.current * 2.5;
      }
      if (leftCapGroupRef.current) {
        leftCapGroupRef.current.position.x = -4.5 - explosionOffset.current * 3.0;
      }
      if (rightCapGroupRef.current) {
        rightCapGroupRef.current.position.x = 4.5 + explosionOffset.current * 3.0;
      }
      if (handleGroupRef.current) {
        handleGroupRef.current.position.y = -1.5 - explosionOffset.current * 1.5;
      }
      if (pommelGroupRef.current) {
        pommelGroupRef.current.position.y = -7.5 - explosionOffset.current * 3.0;
      }

      if (lightningActive) {
        mainKeyLight.intensity = Math.random() > 0.3 ? 4.5 : 0.2;
        glowPointLight.intensity = Math.random() > 0.2 ? 6.0 : 1.0;
      } else {
        mainKeyLight.intensity = 1.8;
        glowPointLight.intensity = 3.5;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Load Converted Head Model head-makerworld-version-100.glb and remove white circle / gold / blue attachments
  function loadConvertedHeadModel(headGroup, primaryMat) {
    if (!headGroup) return;

    const gltfLoader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    gltfLoader.setDRACOLoader(dracoLoader);

    gltfLoader.load(
      '/models/converted/head-makerworld-version-100.glb',
      (gltf) => {
        const model = gltf.scene;

        // Calculate bounding box and scale to fit Mjolnir proportions
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        model.position.sub(center);

        const maxDim = Math.max(size.x, size.y, size.z);
        const targetSize = 8.0; // Fit Mjolnir head scale
        const scaleFactor = targetSize / (maxDim > 0 ? maxDim : 1.0);

        const wrapper = new THREE.Group();
        wrapper.add(model);
        wrapper.scale.set(scaleFactor, scaleFactor, scaleFactor);

        // Rotate rendered 3D head 180 degrees (PI)
        wrapper.rotation.y = Math.PI;

        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            child.material = primaryMat;
          }
        });

        // Hide mock box geometries when converted head 3D GLB is ready
        headGroup.children.forEach(child => {
          if (child.isMesh) child.visible = false;
        });

        // Hide mock side end cap pieces & white circle emblem discs
        if (leftCapGroupRef.current) leftCapGroupRef.current.visible = false;
        if (rightCapGroupRef.current) rightCapGroupRef.current.visible = false;
        if (emblemDiscGroupRef.current) emblemDiscGroupRef.current.visible = false;

        headGroup.add(wrapper);
        headGlbMeshRef.current = wrapper;
      },
      undefined,
      (err) => {
        console.warn('Could not load converted head-makerworld-version-100.glb, falling back to mock head geometry:', err);
      }
    );
  }

  // Handle Universal 3D Emblem Model Loading (GLB, 3MF, STL)
  useEffect(() => {
    if (!customGlbGroupRef.current) return;

    while (customGlbGroupRef.current.children.length > 0) {
      customGlbGroupRef.current.remove(customGlbGroupRef.current.children[0]);
    }

    // Always hide the mock white circle / gold torus emblem disc
    if (emblemDiscGroupRef.current) emblemDiscGroupRef.current.visible = false;

    const modelUrl = (selectedEmblem && (selectedEmblem.glbUrl || selectedEmblem.stlUrl || selectedEmblem.threemfUrl)) || customLogoUrl;

    if (modelUrl) {
      const isFullHammer = selectedEmblem && selectedEmblem.type === 'full-hammer';
      const urlLower = modelUrl.toLowerCase();

      const onModelLoaded = (modelObject) => {
        if (headMeshGroupRef.current) headMeshGroupRef.current.visible = !isFullHammer;

        const box = new THREE.Box3().setFromObject(modelObject);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        modelObject.position.sub(center);

        const maxDim = Math.max(size.x, size.y, size.z);
        const targetSize = isFullHammer ? 7.5 : 3.0;
        const scaleFactor = targetSize / (maxDim > 0 ? maxDim : 1.0);

        const wrapper = new THREE.Group();
        wrapper.add(modelObject);
        wrapper.scale.set(scaleFactor, scaleFactor, scaleFactor);

        if (!isFullHammer) {
          if (size.y < size.z && size.y < size.x) {
            wrapper.rotation.x = Math.PI / 2;
          }
        }

        if (isFullHammer) {
          wrapper.position.set(0, 4.2, 0);
        } else {
          wrapper.position.set(0, 4.2, 3.1);
        }

        const fullHammerMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(primaryColor ? primaryColor.hex : '#18191c'),
          roughness: 0.3,
          metalness: 0.85,
          side: THREE.DoubleSide
        });

        wrapper.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (isFullHammer) {
              child.material = fullHammerMat;
            } else if (child.material) {
              if (Array.isArray(child.material)) {
                child.material.forEach(mat => {
                  mat.side = THREE.DoubleSide;
                  mat.roughness = 0.35;
                  mat.needsUpdate = true;
                });
              } else {
                child.material.side = THREE.DoubleSide;
                child.material.roughness = 0.35;
                child.material.needsUpdate = true;
              }
            }
          }
        });

        customGlbGroupRef.current.add(wrapper);
      };

      const onError = (err) => {
        console.error('Error loading 3D model:', err);
        if (headMeshGroupRef.current) headMeshGroupRef.current.visible = true;
      };

      if (urlLower.endsWith('.stl')) {
        const stlLoader = new STLLoader();
        stlLoader.load(encodeURI(modelUrl), (geometry) => {
          const mesh = new THREE.Mesh(geometry);
          onModelLoaded(mesh);
        }, undefined, onError);
      } else if (urlLower.endsWith('.3mf')) {
        const mfLoader = new ThreeMFLoader();
        mfLoader.load(encodeURI(modelUrl), (object) => {
          onModelLoaded(object);
        }, undefined, onError);
      } else {
        const gltfLoader = new GLTFLoader();
        const dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
        gltfLoader.setDRACOLoader(dracoLoader);

        gltfLoader.load(encodeURI(modelUrl), (gltf) => {
          onModelLoaded(gltf.scene);
        }, undefined, onError);
      }
    } else {
      if (headMeshGroupRef.current) headMeshGroupRef.current.visible = true;
    }
  }, [selectedEmblem, customLogoUrl, primaryColor, secondaryColor, accentColor]);

  // Synchronize dynamic prop updates with 3D materials
  useEffect(() => {
    if (primaryMatRef.current && primaryColor) {
      primaryMatRef.current.color.set(primaryColor.hex);
    }
    if (secondaryMatRef.current && secondaryColor) {
      secondaryMatRef.current.color.set(secondaryColor.hex);
    }
    if (accentMatRef.current && accentColor) {
      accentMatRef.current.emissive.set(accentColor.hex);
      if (glowLightRef.current) {
        glowLightRef.current.color.set(accentColor.hex);
      }
      const newTexture = createEmblemTexture(
        selectedEmblem ? selectedEmblem.svgType : 'yggdrasil', 
        accentColor.hex,
        customLogoUrl,
        selectedEmblem && !!selectedEmblem.glbUrl
      );
      accentMatRef.current.map = newTexture;
      accentMatRef.current.emissiveMap = newTexture;
      accentMatRef.current.needsUpdate = true;
    }
  }, [primaryColor, secondaryColor, accentColor, selectedEmblem, customLogoUrl]);

  // Update Render Modes (Solid, Wireframe, X-Ray)
  useEffect(() => {
    [primaryMatRef.current, secondaryMatRef.current, accentMatRef.current].forEach(mat => {
      if (!mat) return;
      if (renderMode === 'wireframe') {
        mat.wireframe = true;
        mat.transparent = false;
        mat.opacity = 1.0;
      } else if (renderMode === 'x-ray') {
        mat.wireframe = false;
        mat.transparent = true;
        mat.opacity = 0.45;
      } else {
        mat.wireframe = false;
        mat.transparent = false;
        mat.opacity = 1.0;
      }
      mat.needsUpdate = true;
    });
  }, [renderMode]);

  function buildHighPolyHammer(rootGroup, primaryMat, secondaryMat, accentMat) {
    const headGroup = new THREE.Group();
    headGroup.position.y = 4.2;
    rootGroup.add(headGroup);
    headMeshGroupRef.current = headGroup;

    const blockGeo = new THREE.BoxGeometry(8, 4.6, 5);
    const mainBlock = new THREE.Mesh(blockGeo, primaryMat);
    mainBlock.castShadow = true;
    mainBlock.receiveShadow = true;
    headGroup.add(mainBlock);

    const trimTopGeo = new THREE.BoxGeometry(8.2, 0.4, 5.2);
    const trimTop = new THREE.Mesh(trimTopGeo, secondaryMat);
    trimTop.position.y = 2.4;
    headGroup.add(trimTop);

    const trimBot = new THREE.Mesh(trimTopGeo, secondaryMat);
    trimBot.position.y = -2.4;
    headGroup.add(trimBot);

    const frameGeo = new THREE.BoxGeometry(7.6, 4.2, 0.2);
    const frontFrame = new THREE.Mesh(frameGeo, secondaryMat);
    frontFrame.position.z = 2.55;
    headGroup.add(frontFrame);

    const backFrame = new THREE.Mesh(frameGeo, secondaryMat);
    backFrame.position.z = -2.55;
    headGroup.add(backFrame);

    const leftCapGroup = new THREE.Group();
    leftCapGroup.position.set(-4.2, 4.2, 0);
    rootGroup.add(leftCapGroup);
    leftCapGroupRef.current = leftCapGroup;

    const sideCapGeo = new THREE.BoxGeometry(0.8, 4.8, 5.2);
    const leftCapMesh = new THREE.Mesh(sideCapGeo, secondaryMat);
    leftCapMesh.castShadow = true;
    leftCapGroup.add(leftCapMesh);

    const rightCapGroup = new THREE.Group();
    rightCapGroup.position.set(4.2, 4.2, 0);
    rootGroup.add(rightCapGroup);
    rightCapGroupRef.current = rightCapGroup;

    const rightCapMesh = new THREE.Mesh(sideCapGeo, secondaryMat);
    rightCapMesh.castShadow = true;
    rightCapGroup.add(rightCapMesh);

    const emblemDiscGroup = new THREE.Group();
    emblemDiscGroup.position.y = 4.2;
    rootGroup.add(emblemDiscGroup);
    emblemDiscGroupRef.current = emblemDiscGroup;

    const discGeo = new THREE.CylinderGeometry(1.8, 1.8, 0.25, 48);
    const frontDisc = new THREE.Mesh(discGeo, accentMat);
    frontDisc.rotation.x = Math.PI / 2;
    frontDisc.position.z = 2.65;
    emblemDiscGroup.add(frontDisc);

    const ringGeo = new THREE.TorusGeometry(1.85, 0.15, 16, 48);
    const frontRing = new THREE.Mesh(ringGeo, secondaryMat);
    frontRing.position.z = 2.65;
    emblemDiscGroup.add(frontRing);

    const backDisc = new THREE.Mesh(discGeo, accentMat);
    backDisc.rotation.x = -Math.PI / 2;
    backDisc.position.z = -2.65;
    emblemDiscGroup.add(backDisc);

    const backRing = new THREE.Mesh(ringGeo, secondaryMat);
    backRing.position.z = -2.65;
    emblemDiscGroup.add(backRing);

    const handleGroup = new THREE.Group();
    handleGroup.position.y = -1.5;
    rootGroup.add(handleGroup);
    handleGroupRef.current = handleGroup;

    const collarGeo = new THREE.CylinderGeometry(1.4, 1.1, 1.2, 32);
    const collar = new THREE.Mesh(collarGeo, secondaryMat);
    collar.position.y = 1.3;
    collar.castShadow = true;
    handleGroup.add(collar);

    const handleGeo = new THREE.CylinderGeometry(0.9, 0.85, 8.5, 32);
    const handleMesh = new THREE.Mesh(handleGeo, primaryMat);
    handleMesh.position.y = -3.2;
    handleMesh.castShadow = true;
    handleGroup.add(handleMesh);

    const spiralPoints = [];
    for (let i = 0; i <= 100; i++) {
      const t = i / 100;
      const angle = t * Math.PI * 14;
      const y = 1.0 - t * 8.4;
      const r = 0.92;
      spiralPoints.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }
    const spiralPath = new THREE.CatmullRomCurve3(spiralPoints);
    const wireGeo = new THREE.TubeGeometry(spiralPath, 120, 0.08, 8, false);
    const wireMesh = new THREE.Mesh(wireGeo, secondaryMat);
    handleGroup.add(wireMesh);

    const pommelGroup = new THREE.Group();
    pommelGroup.position.y = -7.5;
    rootGroup.add(pommelGroup);
    pommelGroupRef.current = pommelGroup;

    const pommelBaseGeo = new THREE.CylinderGeometry(1.2, 0.7, 1.0, 32);
    const pommelBase = new THREE.Mesh(pommelBaseGeo, secondaryMat);
    pommelBase.castShadow = true;
    pommelGroup.add(pommelBase);

    const pommelDiscGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.15, 32);
    const pommelDisc = new THREE.Mesh(pommelDiscGeo, accentMat);
    pommelDisc.position.y = -0.55;
    pommelGroup.add(pommelDisc);
  }

  function createEmblemTexture(svgType, colorHex, customUrl, has3dGlb) {
    const canvas = emblemCanvasRef.current;
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#12141c';
    ctx.fillRect(0, 0, 512, 512);

    if (has3dGlb) {
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(256, 256, 220, 0, Math.PI * 2);
      ctx.stroke();

      const texture = new THREE.CanvasTexture(canvas);
      texture.needsUpdate = true;
      return texture;
    }

    ctx.strokeStyle = colorHex;
    ctx.fillStyle = colorHex;
    ctx.shadowColor = colorHex;
    ctx.shadowBlur = 15;
    ctx.lineWidth = 12;

    const cx = 256;
    const cy = 256;

    ctx.beginPath();
    ctx.arc(cx, cy, 220, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 200, 0, Math.PI * 2);
    ctx.stroke();

    if (svgType === 'yggdrasil' || !svgType) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + 160);
      ctx.lineTo(cx, cy - 20);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, cy + 80);
      ctx.quadraticCurveTo(cx - 80, cy + 120, cx - 140, cy + 170);
      ctx.moveTo(cx, cy + 80);
      ctx.quadraticCurveTo(cx + 80, cy + 120, cx + 140, cy + 170);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx - 70, cy - 80, 70, 0, Math.PI * 2);
      ctx.arc(cx + 70, cy - 80, 70, 0, Math.PI * 2);
      ctx.arc(cx, cy - 120, 70, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * 160, cy + Math.sin(angle) * 160);
        ctx.stroke();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }

  return (
    <div className="hammer-viewer-wrapper" ref={containerRef}>
      {/* 3D Canvas */}
    </div>
  );
}
