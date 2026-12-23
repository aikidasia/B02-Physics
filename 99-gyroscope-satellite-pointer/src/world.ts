import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ORBIT_RADIUS } from './physics.js';
import type { DebrisObject, ExoplanetSpec, PhysicsState } from './types.js';
import { warmupShaders } from './shaderWarmup.js';

interface ExoplanetVisual {
  spec: ExoplanetSpec;
  group: THREE.Group;
  planetMesh: THREE.Mesh;
  bracketGroup: THREE.Group;
  lockRingMat: THREE.MeshBasicMaterial;
  lockRingMesh: THREE.Mesh;
}

export class SpaceWorld {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly composer: EffectComposer;
  private readonly bloomPass: UnrealBloomPass;

  // Telescope rig references
  private telescopePivot = new THREE.Group();
  private reactionWheel: THREE.Object3D | null = null;
  private wingLeft: THREE.Object3D | null = null;
  private wingRight: THREE.Object3D | null = null;
  private gyroRingOuter: THREE.Object3D | null = null;
  private gyroRingMid: THREE.Object3D | null = null;
  private wingLeftBaseX = -1.12;
  private wingRightBaseX = 1.12;

  // Schematic & vector visuals
  private boresightBeam!: THREE.Mesh;
  private boresightMat!: THREE.MeshBasicMaterial;
  private hullVecGroup = new THREE.Group();
  private hullVecShaft!: THREE.Mesh;
  private hullVecHead!: THREE.Mesh;
  private wheelVecGroup = new THREE.Group();
  private wheelVecShaft!: THREE.Mesh;
  private wheelVecHead!: THREE.Mesh;
  private inertiaRingMesh!: THREE.Mesh;

  // Solar glare visuals
  private glareGroup = new THREE.Group();
  private glareConeMesh!: THREE.Mesh;
  private glareConeMat!: THREE.ShaderMaterial;

  // Exoplanets & debris
  private exoplanetVisuals: ExoplanetVisual[] = [];
  private debrisTemplates: THREE.Object3D[] = [];
  private debrisPool = new Map<number, { mesh: THREE.Object3D; trail: THREE.Line }>();
  private debrisGroup = new THREE.Group();
  private exoplanetGroup = new THREE.Group();

  // Camera state (top-down schematic vs smooth slow-mo focus snap)
  private camPos = new THREE.Vector3(0, 27, 10.5);
  private camLook = new THREE.Vector3(0, 0, 0);
  private targetCamPos = new THREE.Vector3(0, 27, 10.5);
  private targetCamLook = new THREE.Vector3(0, 0, 0);
  private shakeTime = 0;

  private elapsed = 0;
  private resizeHandler: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#050a14');
    this.scene.fog = new THREE.FogExp2('#050a14', 0.0045);

    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.2, 220);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    this.renderer.setSize(w, h, false);

    // Post-processing with disciplined selective bloom
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.34, 0.45, 0.86);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    this.setupLighting();
    this.setupSchematicGrid();
    this.setupVectorsAndBeam();
    this.setupSolarGlare();

    this.scene.add(this.telescopePivot);
    this.scene.add(this.exoplanetGroup);
    this.scene.add(this.debrisGroup);

    this.resizeHandler = () => this.onResize();
    window.addEventListener('resize', this.resizeHandler);
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }

  private setupLighting(): void {
    // Balanced 3-point orbital lighting so gold foil & solar cells gleam cleanly
    const hemi = new THREE.HemisphereLight('#a8d8ff', '#1b2b4a', 1.35);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff2d6', 2.8);
    key.position.set(14, 22, 12);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 55;
    key.shadow.camera.left = -16;
    key.shadow.camera.right = 16;
    key.shadow.camera.top = 16;
    key.shadow.camera.bottom = -16;
    key.shadow.bias = -0.0006;
    this.scene.add(key);

    const rim = new THREE.DirectionalLight('#38d8ff', 1.15);
    rim.position.set(-16, 10, -14);
    this.scene.add(rim);
  }

  private setupSchematicGrid(): void {
    const gridGroup = new THREE.Group();
    gridGroup.position.y = -1.25;

    // Concentric orbital rings
    const radii = [4.0, 8.5, ORBIT_RADIUS, 17.5];
    for (const r of radii) {
      const isOrbit = Math.abs(r - ORBIT_RADIUS) < 0.1;
      const geo = new THREE.RingGeometry(r - (isOrbit ? 0.055 : 0.025), r + (isOrbit ? 0.055 : 0.025), 128);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({
        color: isOrbit ? '#38e8ff' : '#1e4268',
        transparent: true,
        opacity: isOrbit ? 0.34 : 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      gridGroup.add(new THREE.Mesh(geo, mat));
    }

    // Degree tick marks around the exoplanet orbit ring + radial azimuth lines
    const tickPts: number[] = [];
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const major = deg % 30 === 0;
      const inner = ORBIT_RADIUS - (major ? 0.55 : 0.22);
      const outer = ORBIT_RADIUS + (major ? 0.45 : 0.18);
      tickPts.push(
        Math.sin(rad) * inner, 0, -Math.cos(rad) * inner,
        Math.sin(rad) * outer, 0, -Math.cos(rad) * outer
      );
      if (deg % 45 === 0) {
        tickPts.push(
          Math.sin(rad) * 4.0, 0, -Math.cos(rad) * 4.0,
          Math.sin(rad) * (ORBIT_RADIUS - 0.6), 0, -Math.cos(rad) * (ORBIT_RADIUS - 0.6)
        );
      }
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPts, 3));
    const tickMat = new THREE.LineBasicMaterial({ color: '#3b82b8', transparent: true, opacity: 0.32 });
    gridGroup.add(new THREE.LineSegments(tickGeo, tickMat));

    this.scene.add(gridGroup);

    // Dynamic inertia radius ring beneath the telescope (visualizes moment of inertia I)
    const iRingGeo = new THREE.RingGeometry(0.95, 1.0, 64);
    iRingGeo.rotateX(-Math.PI / 2);
    const iRingMat = new THREE.MeshBasicMaterial({
      color: '#f5c04a',
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.inertiaRingMesh = new THREE.Mesh(iRingGeo, iRingMat);
    this.inertiaRingMesh.position.y = -0.95;
    this.scene.add(this.inertiaRingMesh);
  }

  private setupVectorsAndBeam(): void {
    // Optical boresight targeting laser beam extending along -Z from telescope aperture
    const beamLen = ORBIT_RADIUS - 1.8;
    const beamGeo = new THREE.PlaneGeometry(0.18, beamLen);
    beamGeo.rotateX(-Math.PI / 2);
    beamGeo.translate(0, 0.05, -(2.0 + beamLen / 2));
    this.boresightMat = new THREE.MeshBasicMaterial({
      color: '#38e8ff',
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.boresightBeam = new THREE.Mesh(beamGeo, this.boresightMat);
    this.telescopePivot.add(this.boresightBeam);

    // Angular velocity vector arrow for Hull (cyan) - curved tangential vector at nose
    const shaftGeo = new THREE.CylinderGeometry(0.065, 0.065, 1.0, 12);
    shaftGeo.rotateZ(Math.PI / 2);
    shaftGeo.translate(0.5, 0, 0);
    const headGeo = new THREE.ConeGeometry(0.19, 0.45, 14);
    headGeo.rotateZ(-Math.PI / 2);

    const cyanMat = new THREE.MeshBasicMaterial({ color: '#38e8ff', transparent: true, opacity: 0.92 });
    this.hullVecShaft = new THREE.Mesh(shaftGeo, cyanMat);
    this.hullVecHead = new THREE.Mesh(headGeo, cyanMat);
    this.hullVecGroup.position.set(0, 0.35, -2.55);
    this.hullVecGroup.add(this.hullVecShaft, this.hullVecHead);
    this.telescopePivot.add(this.hullVecGroup);

    // Angular momentum vector arrow for Reaction Wheel (gold) - opposing above flywheel
    const goldMat = new THREE.MeshBasicMaterial({ color: '#ffbe44', transparent: true, opacity: 0.95 });
    this.wheelVecShaft = new THREE.Mesh(shaftGeo, goldMat);
    this.wheelVecHead = new THREE.Mesh(headGeo, goldMat);
    this.wheelVecGroup.position.set(0, 1.15, 0.35);
    this.wheelVecGroup.add(this.wheelVecShaft, this.wheelVecHead);
    this.telescopePivot.add(this.wheelVecGroup);
  }

  private setupSolarGlare(): void {
    // Distant radiant star beacon + translucent glare hazard wedge
    const sunGeo = new THREE.SphereGeometry(2.1, 24, 24);
    const sunMat = new THREE.MeshBasicMaterial({ color: '#fff3c4' });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.set(0, 0, -24);
    this.glareGroup.add(sunMesh);

    const haloGeo = new THREE.CircleGeometry(5.8, 32);
    haloGeo.rotateX(-Math.PI / 2);
    const haloMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {},
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec2 vUv;
        void main() {
          float d = length(vUv - 0.5) * 2.0;
          float a = pow(max(0.0, 1.0 - d), 2.2) * 0.72;
          gl_FragColor = vec4(1.0, 0.78, 0.32, a);
        }
      `,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.set(0, -0.4, -24);
    this.glareGroup.add(halo);

    // Glare wedge on the orbital plane pointing from center toward sun
    const coneGeo = new THREE.CircleGeometry(ORBIT_RADIUS + 2.5, 32, Math.PI / 2 - 0.42, 0.84);
    coneGeo.rotateX(-Math.PI / 2);
    this.glareConeMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0.26 },
      },
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uIntensity;
        varying vec3 vPos;
        void main() {
          float dist = length(vPos.xz) / 16.5;
          float pulse = 0.86 + 0.14 * sin(uTime * 3.0 - dist * 8.0);
          float alpha = smoothstep(0.05, 0.9, dist) * uIntensity * pulse;
          gl_FragColor = vec4(1.0, 0.74, 0.24, alpha);
        }
      `,
    });
    this.glareConeMesh = new THREE.Mesh(coneGeo, this.glareConeMat);
    this.glareConeMesh.position.y = -1.12;
    this.glareGroup.add(this.glareConeMesh);

    this.scene.add(this.glareGroup);
  }

  public async loadAssets(): Promise<void> {
    const texLoader = new THREE.TextureLoader();
    const gltfLoader = new GLTFLoader();

    const [skyTex, teleGltf, debrisGltf] = await Promise.all([
      texLoader.loadAsync('assets/textures/space_skybox.jpg'),
      gltfLoader.loadAsync('assets/models/telescope.glb'),
      gltfLoader.loadAsync('assets/models/debris.glb'),
    ]);

    // Equirectangular skybox + PMREM metallic reflections
    skyTex.mapping = THREE.EquirectangularReflectionMapping;
    skyTex.colorSpace = THREE.SRGBColorSpace;
    this.scene.background = skyTex;
    this.scene.backgroundIntensity = 0.65;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromEquirectangular(skyTex).texture;
    this.scene.environmentIntensity = 0.85;
    pmrem.dispose();

    // Attach articulated telescope model
    const teleScene = teleGltf.scene;
    teleScene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
      if (obj.name === 'ReactionWheel') this.reactionWheel = obj;
      if (obj.name === 'WingLeft') {
        this.wingLeft = obj;
        this.wingLeftBaseX = obj.position.x;
      }
      if (obj.name === 'WingRight') {
        this.wingRight = obj;
        this.wingRightBaseX = obj.position.x;
      }
      if (obj.name === 'GyroRingOuter') this.gyroRingOuter = obj;
      if (obj.name === 'GyroRingMid') this.gyroRingMid = obj;
    });
    this.telescopePivot.add(teleScene);

    // Extract 3 debris mesh templates
    debrisGltf.scene.children.forEach((child) => {
      const clone = child.clone(true);
      clone.position.set(0, 0, 0);
      this.debrisTemplates.push(clone);
    });

    // Warm up shaders before unlocking the Start button
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      composer: this.composer,
      deferredObjects: this.debrisTemplates,
      textures: [skyTex],
    });
  }

  public setExoplanets(specs: ExoplanetSpec[]): void {
    // Dispose old visuals
    while (this.exoplanetGroup.children.length > 0) {
      this.exoplanetGroup.remove(this.exoplanetGroup.children[0]);
    }
    this.exoplanetVisuals = [];

    for (const spec of specs) {
      const group = new THREE.Group();
      // angle = 0 -> (0, 0, -R), angle increases CCW around +Y:
      // In Three.js, rotating local (0,0,-1) by Y=angle gives (-sin(angle), 0, -cos(angle))
      const px = -Math.sin(spec.angle) * spec.orbitRadius;
      const pz = -Math.cos(spec.angle) * spec.orbitRadius;
      group.position.set(px, 0, pz);

      // Procedural banded exoplanet shader with Fresnel atmosphere rim
      const planetGeo = new THREE.SphereGeometry(spec.radius, 36, 28);
      const planetMat = new THREE.ShaderMaterial({
        uniforms: {
          uColorA: { value: new THREE.Color(spec.colorA) },
          uColorB: { value: new THREE.Color(spec.colorB) },
          uAtmo: { value: new THREE.Color(spec.atmosphereColor) },
          uTime: { value: 0 },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vLocalPos;
          varying vec3 vWorldPos;
          void main() {
            vLocalPos = position;
            vNormal = normalize(normalMatrix * normal);
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          uniform vec3 uAtmo;
          uniform float uTime;
          varying vec3 vNormal;
          varying vec3 vLocalPos;
          varying vec3 vWorldPos;
          void main() {
            vec3 n = normalize(vNormal);
            vec3 lightDir = normalize(vec3(0.55, 0.72, 0.42));
            float diff = max(dot(n, lightDir), 0.16);
            float bands = 0.5 + 0.5 * sin(vLocalPos.y * 6.5 + sin(vLocalPos.x * 3.5 + uTime * 0.25) * 1.1);
            vec3 base = mix(uColorA, uColorB, bands);
            vec3 viewDir = normalize(cameraPosition - vWorldPos);
            float fresnel = pow(max(1.0 - max(dot(n, viewDir), 0.0), 0.0), 2.8);
            vec3 col = base * (0.20 + diff * 0.62) + uAtmo * fresnel * 0.52;
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      });
      const planetMesh = new THREE.Mesh(planetGeo, planetMat);
      group.add(planetMesh);

      if (spec.hasRing) {
        const ringGeo = new THREE.RingGeometry(spec.radius * 1.32, spec.radius * 1.88, 48);
        ringGeo.rotateX(Math.PI * 0.42);
        const ringMat = new THREE.MeshBasicMaterial({
          color: spec.colorB,
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        group.add(new THREE.Mesh(ringGeo, ringMat));
      }

      // Schematic target bracket ring (horizontal on XZ plane)
      const bracketGroup = new THREE.Group();
      const outerGeo = new THREE.RingGeometry(spec.radius + 0.52, spec.radius + 0.62, 48);
      outerGeo.rotateX(-Math.PI / 2);
      const outerMat = new THREE.MeshBasicMaterial({
        color: '#38e8ff',
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      bracketGroup.add(new THREE.Mesh(outerGeo, outerMat));

      const lockRingGeo = new THREE.RingGeometry(spec.radius + 0.72, spec.radius + 0.92, 48);
      lockRingGeo.rotateX(-Math.PI / 2);
      const lockRingMat = new THREE.MeshBasicMaterial({
        color: '#f5c04a',
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const lockRingMesh = new THREE.Mesh(lockRingGeo, lockRingMat);
      bracketGroup.add(lockRingMesh);

      group.add(bracketGroup);
      this.exoplanetGroup.add(group);
      this.exoplanetVisuals.push({
        spec,
        group,
        planetMesh,
        bracketGroup,
        lockRingMat,
        lockRingMesh,
      });
    }
  }

  public triggerDamageShake(): void {
    this.shakeTime = 0.32;
  }

  public syncDebris(debrisList: DebrisObject[], dt: number): void {
    const activeIds = new Set<number>();
    for (const d of debrisList) {
      if (!d.active) continue;
      activeIds.add(d.id);
      let entry = this.debrisPool.get(d.id);
      if (!entry && this.debrisTemplates.length > 0) {
        const tmpl = this.debrisTemplates[d.variant % this.debrisTemplates.length];
        const mesh = tmpl.clone(true);
        mesh.scale.setScalar(d.radius * 1.25);
        this.debrisGroup.add(mesh);

        // Faint red warning trajectory line ahead of debris
        const lineGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(d.vx * 2.2, 0, d.vz * 2.2),
        ]);
        const lineMat = new THREE.LineBasicMaterial({
          color: '#ff5666',
          transparent: true,
          opacity: 0.35,
        });
        const trail = new THREE.Line(lineGeo, lineMat);
        this.debrisGroup.add(trail);

        entry = { mesh, trail };
        this.debrisPool.set(d.id, entry);
      }
      if (entry) {
        entry.mesh.position.set(d.x, 0, d.z);
        entry.mesh.rotation.x += d.rotSpeedX * dt;
        entry.mesh.rotation.y += d.rotSpeedY * dt;
        entry.trail.position.set(d.x, -0.35, d.z);
      }
    }

    for (const [id, entry] of this.debrisPool.entries()) {
      if (!activeIds.has(id)) {
        this.debrisGroup.remove(entry.mesh);
        this.debrisGroup.remove(entry.trail);
        entry.trail.geometry.dispose();
        (entry.trail.material as THREE.Material).dispose();
        this.debrisPool.delete(id);
      }
    }
  }

  public update(
    phys: PhysicsState,
    activeTarget: ExoplanetSpec | null,
    mode: 'title' | 'playing' | 'focus' | 'spectra',
    dt: number
  ): void {
    this.elapsed += dt;

    // 1. Update telescope hull, reaction wheel, gyro rings, and telescoping solar wings
    this.telescopePivot.rotation.y = phys.hullAngle;
    if (this.reactionWheel) {
      this.reactionWheel.rotation.y = phys.wheelAngle;
    }
    if (this.wingLeft && this.wingRight) {
      // Slide wings inward when wingExtension -> 0, outward when -> 1
      const retractOffset = (1 - phys.wingExtension) * 1.18;
      this.wingLeft.position.x = this.wingLeftBaseX + retractOffset;
      this.wingRight.position.x = this.wingRightBaseX - retractOffset;
      // Slight scale compression on boom so it tucks sleekly into the hub
      const sx = 0.55 + phys.wingExtension * 0.45;
      this.wingLeft.scale.x = sx;
      this.wingRight.scale.x = sx;
    }
    if (this.gyroRingOuter && this.gyroRingMid) {
      this.gyroRingOuter.rotation.x = Math.sin(this.elapsed * 0.9) * 0.22 + phys.hullOmega * 0.14;
      this.gyroRingMid.rotation.z = Math.cos(this.elapsed * 1.2) * 0.25 - phys.wheelOmega * 0.015;
    }

    // Dynamic inertia ring scale beneath telescope
    const iRadius = 1.45 + phys.wingExtension * 2.15;
    this.inertiaRingMesh.scale.setScalar(iRadius);

    // 2. Update 3D angular-momentum vectors (crisp visual arrows!)
    const hullMag = Math.min(3.2, Math.abs(phys.hullOmega) * 1.45);
    if (hullMag > 0.08) {
      this.hullVecGroup.visible = true;
      // Positive hullOmega rotates CCW around +Y, so the nose (-Z) moves toward -X
      const dir = phys.hullOmega > 0 ? -1 : 1;
      this.hullVecShaft.scale.set(hullMag, 1, 1);
      this.hullVecShaft.rotation.y = dir > 0 ? 0 : Math.PI;
      this.hullVecHead.position.x = dir * (hullMag + 0.18);
      this.hullVecHead.rotation.y = dir > 0 ? 0 : Math.PI;
    } else {
      this.hullVecGroup.visible = false;
    }

    const wheelMag = Math.min(3.0, Math.abs(phys.wheelOmega) * 0.12);
    if (wheelMag > 0.08) {
      this.wheelVecGroup.visible = true;
      // Opposing direction to hull vector so conservation L_hull + L_wheel = 0 is visually unmistakable!
      const dir = phys.wheelOmega > 0 ? 1 : -1;
      this.wheelVecShaft.scale.set(wheelMag, 1, 1);
      this.wheelVecShaft.rotation.y = dir > 0 ? 0 : Math.PI;
      this.wheelVecHead.position.x = dir * (wheelMag + 0.18);
      this.wheelVecHead.rotation.y = dir > 0 ? 0 : Math.PI;
    } else {
      this.wheelVecGroup.visible = false;
    }

    // 3. Boresight targeting beam color & glare flicker
    if (phys.glareIntensity > 0.45) {
      this.boresightMat.color.set('#ffae42');
      this.boresightMat.opacity = 0.22 + Math.sin(this.elapsed * 32) * 0.15;
    } else if (phys.isAligned) {
      this.boresightMat.color.set('#f5c04a');
      this.boresightMat.opacity = 0.88;
    } else {
      this.boresightMat.color.set('#38e8ff');
      this.boresightMat.opacity = 0.52;
    }

    // 4. Solar glare orientation & cone width
    this.glareGroup.rotation.y = phys.sunAngle;
    this.glareConeMat.uniforms.uTime.value = this.elapsed;
    this.glareConeMesh.scale.x = phys.sunConeHalfAngle / 0.42;

    // 5. Exoplanets rotation & lock-on ring feedback
    for (const ev of this.exoplanetVisuals) {
      ev.planetMesh.rotation.y += dt * 0.18;
      (ev.planetMesh.material as THREE.ShaderMaterial).uniforms.uTime.value = this.elapsed;

      const isCurrent = activeTarget !== null && ev.spec.id === activeTarget.id;
      ev.bracketGroup.visible = !ev.spec.scanned;
      if (isCurrent && !ev.spec.scanned) {
        ev.bracketGroup.rotation.y = this.elapsed * 0.55;
        ev.lockRingMat.opacity = phys.lockProgress > 0.02 ? 0.35 + phys.lockProgress * 0.65 : 0.16;
        const pulse = 1.0 + (1 - phys.lockProgress) * 0.18;
        ev.lockRingMesh.scale.setScalar(pulse);
      } else {
        ev.lockRingMat.opacity = 0;
      }
    }

    // 6. Camera framing & smooth slow-motion focus glide
    const aspect = this.camera.aspect;
    const topHeight = aspect < 1.0 ? 39.5 : 30.8;
    const topZ = aspect < 1.0 ? 6.5 : 6.4;

    if (mode === 'title') {
      this.targetCamPos.set(Math.sin(this.elapsed * 0.18) * 3.5, topHeight * 0.72, topZ * 1.15);
      this.targetCamLook.set(0, 0, -1.2);
    } else if ((mode === 'focus' || mode === 'spectra') && activeTarget) {
      // Smoothly glide into a dramatic close-up focus shot of the locked exoplanet!
      const px = -Math.sin(activeTarget.angle) * activeTarget.orbitRadius;
      const pz = -Math.cos(activeTarget.angle) * activeTarget.orbitRadius;
      const inX = Math.sin(activeTarget.angle);
      const inZ = Math.cos(activeTarget.angle);
      // Offset slightly above and toward the telescope so the planet sits cleanly in upper-center above spectra panel
      this.targetCamPos.set(px + inX * 4.4, 1.55, pz + inZ * 4.4);
      this.targetCamLook.set(px, -0.55, pz);
    } else {
      this.targetCamPos.set(0, topHeight, topZ);
      this.targetCamLook.set(0, 0, -0.6);
    }

    const lerpRate = mode === 'focus' || mode === 'spectra' ? 3.8 : 4.5;
    const alpha = 1 - Math.exp(-lerpRate * dt);
    this.camPos.lerp(this.targetCamPos, alpha);
    this.camLook.lerp(this.targetCamLook, alpha);

    // Brief camera shake on debris hit
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const mag = (this.shakeTime / 0.32) * 0.45;
      this.camera.position.set(
        this.camPos.x + (Math.random() - 0.5) * mag,
        this.camPos.y + (Math.random() - 0.5) * mag,
        this.camPos.z + (Math.random() - 0.5) * mag
      );
    } else {
      this.camera.position.copy(this.camPos);
    }
    this.camera.lookAt(this.camLook);
  }

  public render(): void {
    this.composer.render();
  }

  public onResize(): void {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  }

  public dispose(): void {
    window.removeEventListener('resize', this.resizeHandler);
  }
}
