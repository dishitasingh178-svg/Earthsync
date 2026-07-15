/**
 * EarthSync - Three.js 3D Earth Engine
 * Hand-crafted procedural vector Earth, orbit paths, stars, satellite grids, 
 * scanning sweeps, camera pans/zooms/shakes, and timeline collapse fractures.
 */

import * as THREE from 'three';
import { gsap } from 'gsap';

export class EarthEngine {
  private container: HTMLElement;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  
  // 3D Objects
  private earthGroup!: THREE.Group;
  private earthMesh!: THREE.Mesh;
  private cloudMesh!: THREE.Mesh;
  private atmosphereMesh!: THREE.Mesh;
  private starPoints!: THREE.Points;
  private orbitRings: THREE.Line[] = [];
  private satellites: { mesh: THREE.Mesh; orbitRadius: number; speed: number; angle: number; planeNormal: THREE.Vector3 }[] = [];
  private scanLaser!: THREE.Mesh;
  private scanRadarRing!: THREE.Mesh;

  // Materials
  private earthMaterial!: THREE.MeshPhongMaterial;
  private atmosphereMaterial!: THREE.ShaderMaterial;

  // Animation & Interactive State
  private isRotating: boolean = true;
  private rotationSpeed: number = 0.002;
  private mouseX: number = 0;
  private mouseY: number = 0;
  private targetMouseX: number = 0;
  private targetMouseY: number = 0;
  private animationFrameId: number | null = null;
  private state: 'normal' | 'scanning' | 'emergency' | 'portal' | 'shattered' = 'normal';

  // Procedural Canvas Textures
  private earthDayTexture!: THREE.CanvasTexture;
  private earthNightTexture!: THREE.CanvasTexture;
  private earthSpecularTexture!: THREE.CanvasTexture;
  private cloudsTexture!: THREE.CanvasTexture;

  constructor(container: HTMLElement) {
    this.container = container;
    this.init();
  }

  private init() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    // 1. Renderer Setup
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    this.container.appendChild(this.renderer.domElement);

    // 2. Scene Setup
    this.scene = new THREE.Scene();

    // 3. Camera Setup
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.set(0, 0, 15);

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0x0a1530, 1.5);
    this.scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 2.5);
    sunLight.position.set(10, 3, 5);
    this.scene.add(sunLight);

    // 5. Build Procedural Textures
    this.generateProceduralTextures();

    // 6. Assemble Earth
    this.build3DEarth();

    // 7. Space Environment (Starfield & Rings)
    this.buildStarfield();
    this.buildOrbitsAndSatellites();
    this.buildScanEffects();

    // 8. Interaction & Listeners
    window.addEventListener('resize', this.onWindowResize.bind(this));
    this.container.addEventListener('mousemove', this.onMouseMove.bind(this));

    // 9. Start Loop
    this.animate();
  }

  /**
   * Generates custom, premium vector cyber-textures on the fly using HTML5 Canvas.
   * This is lightweight, self-contained, and perfectly fits the JARVIS/Expanse aesthetic.
   */
  private generateProceduralTextures() {
    const width = 1024;
    const height = 512;

    // A. Earth Map (Day base with futuristic cyber-grids and vector continents)
    const dayCanvas = document.createElement('canvas');
    dayCanvas.width = width;
    dayCanvas.height = height;
    const ctxDay = dayCanvas.getContext('2d')!;

    // Background - Dark deep space navy gradient
    const grad = ctxDay.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#040b1e');
    grad.addColorStop(0.5, '#020510');
    grad.addColorStop(1, '#040b1e');
    ctxDay.fillStyle = grad;
    ctxDay.fillRect(0, 0, width, height);

    // Draw grid of latitude & longitude
    ctxDay.strokeStyle = 'rgba(0, 240, 255, 0.08)';
    ctxDay.lineWidth = 0.5;
    const gridStep = 32;
    for (let x = 0; x < width; x += gridStep) {
      ctxDay.beginPath();
      ctxDay.moveTo(x, 0);
      ctxDay.lineTo(x, height);
      ctxDay.stroke();
    }
    for (let y = 0; y < height; y += gridStep) {
      ctxDay.beginPath();
      ctxDay.moveTo(0, y);
      ctxDay.lineTo(width, y);
      ctxDay.stroke();
    }

    // Helper to draw simplified continents
    const drawContinent = (ctx: CanvasRenderingContext2D, points: [number, number][], fillStyle: string, strokeStyle: string) => {
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i][0], points[i][1]);
      }
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };

    // Scaled coordinates for 1024x512
    const NorthAmerica: [number, number][] = [[120, 80], [180, 70], [280, 100], [330, 130], [340, 210], [270, 240], [260, 270], [240, 240], [210, 200], [140, 150]];
    const SouthAmerica: [number, number][] = [[270, 240], [310, 260], [350, 310], [360, 350], [320, 440], [280, 460], [270, 370], [250, 290]];
    const Eurasia: [number, number][] = [[400, 120], [450, 80], [600, 70], [750, 70], [880, 100], [900, 160], [860, 260], [750, 280], [650, 270], [580, 300], [480, 240], [420, 180]];
    const Africa: [number, number][] = [[450, 240], [530, 250], [590, 290], [580, 350], [530, 410], [490, 420], [460, 320], [430, 270]];
    const Australia: [number, number][] = [[750, 340], [830, 330], [840, 380], [770, 400], [740, 360]];
    const Greenland: [number, number][] = [[280, 50], [340, 40], [320, 80], [270, 70]];

    // Draw Day Continents - dark blue with electric cyan neon stroke
    const contFill = 'rgba(10, 32, 68, 0.85)';
    const contStroke = '#00f0ff';

    drawContinent(ctxDay, NorthAmerica, contFill, contStroke);
    drawContinent(ctxDay, SouthAmerica, contFill, contStroke);
    drawContinent(ctxDay, Eurasia, contFill, contStroke);
    drawContinent(ctxDay, Africa, contFill, contStroke);
    drawContinent(ctxDay, Australia, contFill, contStroke);
    drawContinent(ctxDay, Greenland, contFill, contStroke);

    this.earthDayTexture = new THREE.CanvasTexture(dayCanvas);

    // B. Earth Night (Golden pulsing cities glowing on dark hemisphere)
    const nightCanvas = document.createElement('canvas');
    nightCanvas.width = width;
    nightCanvas.height = height;
    const ctxNight = nightCanvas.getContext('2d')!;

    ctxNight.fillStyle = '#000000'; // pitch black where there are no lights
    ctxNight.fillRect(0, 0, width, height);

    // Function to draw clusters of golden glowing city lights
    const drawCityNode = (ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, isEmergency: boolean = false) => {
      const gradNode = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      if (isEmergency) {
        gradNode.addColorStop(0, 'rgba(255, 30, 50, 1.0)');
        gradNode.addColorStop(0.3, 'rgba(255, 30, 50, 0.6)');
        gradNode.addColorStop(1, 'rgba(255, 30, 50, 0)');
      } else {
        gradNode.addColorStop(0, 'rgba(0, 240, 255, 1.0)');
        gradNode.addColorStop(0.3, 'rgba(255, 190, 0, 0.7)');
        gradNode.addColorStop(1, 'rgba(255, 110, 0, 0)');
      }
      ctx.fillStyle = gradNode;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Mini network linkages between nearby cities
      if (!isEmergency && Math.random() > 0.4) {
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
        ctx.lineWidth = 0.3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + (Math.random() - 0.5) * 80, cy + (Math.random() - 0.5) * 40);
        ctx.stroke();
      }
    };

    // Distribute city clusters (USA East Coast, Europe, Japan, India, Australia East)
    const cities: [number, number, number][] = [
      [310, 150, 24], [320, 160, 16], [300, 180, 18], // USA East
      [210, 140, 15], [200, 170, 20], // USA West
      [500, 140, 25], [520, 150, 20], [480, 160, 15], [540, 130, 18], // Europe
      [830, 160, 22], [845, 155, 15], // Japan & Korea
      [760, 190, 28], [740, 210, 22], [720, 180, 15], // China / India
      [520, 280, 15], [540, 310, 12], // South Africa
      [320, 320, 18], [340, 290, 15], // South America East
      [800, 380, 16], [820, 370, 12]  // Australia East
    ];

    cities.forEach(c => {
      drawCityNode(ctxNight, c[0], c[1], c[2]);
    });

    this.earthNightTexture = new THREE.CanvasTexture(nightCanvas);

    // C. Specular Ocean Map (Oceans shiny white, continents dark)
    const specCanvas = document.createElement('canvas');
    specCanvas.width = width;
    specCanvas.height = height;
    const ctxSpec = specCanvas.getContext('2d')!;

    ctxSpec.fillStyle = '#ffffff'; // oceans shiny
    ctxSpec.fillRect(0, 0, width, height);

    const contSpecularFill = '#111111'; // continents matte
    drawContinent(ctxSpec, NorthAmerica, contSpecularFill, contSpecularFill);
    drawContinent(ctxSpec, SouthAmerica, contSpecularFill, contSpecularFill);
    drawContinent(ctxSpec, Eurasia, contSpecularFill, contSpecularFill);
    drawContinent(ctxSpec, Africa, contSpecularFill, contSpecularFill);
    drawContinent(ctxSpec, Australia, contSpecularFill, contSpecularFill);
    drawContinent(ctxSpec, Greenland, contSpecularFill, contSpecularFill);

    this.earthSpecularTexture = new THREE.CanvasTexture(specCanvas);

    // D. Weather Clouds (Dynamic vector wisps swirling on transparent background)
    const cloudsCanvas = document.createElement('canvas');
    cloudsCanvas.width = width;
    cloudsCanvas.height = height;
    const ctxClouds = cloudsCanvas.getContext('2d')!;

    ctxClouds.clearRect(0, 0, width, height);
    
    // Draw swirling translucent atmospheric wisps
    ctxClouds.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctxClouds.strokeStyle = 'rgba(0, 240, 255, 0.05)';
    ctxClouds.lineWidth = 4;

    const drawCloudWisp = (cx: number, cy: number, rx: number, ry: number) => {
      ctxClouds.beginPath();
      ctxClouds.ellipse(cx, cy, rx, ry, Math.PI / 12, 0, Math.PI * 2);
      ctxClouds.fill();
      ctxClouds.stroke();
    };

    drawCloudWisp(200, 120, 180, 20);
    drawCloudWisp(450, 220, 250, 30);
    drawCloudWisp(750, 140, 140, 15);
    drawCloudWisp(300, 350, 200, 25);
    drawCloudWisp(650, 380, 180, 20);

    this.cloudsTexture = new THREE.CanvasTexture(cloudsCanvas);
  }

  /**
   * Builds the multi-layered 3D Earth, clouds, and customized glowing atmosphere
   */
  private build3DEarth() {
    this.earthGroup = new THREE.Group();
    this.scene.add(this.earthGroup);

    // A. Base Earth Globe
    const earthGeo = new THREE.SphereGeometry(3.5, 64, 64);
    this.earthMaterial = new THREE.MeshPhongMaterial({
      map: this.earthDayTexture,
      emissiveMap: this.earthNightTexture,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 1.4,
      specularMap: this.earthSpecularTexture,
      specular: new THREE.Color(0x3a92b5),
      shininess: 45,
      bumpScale: 0.05
    });

    this.earthMesh = new THREE.Mesh(earthGeo, this.earthMaterial);
    this.earthGroup.add(this.earthMesh);

    // B. Clouds Layer (Slightly larger sphere)
    const cloudGeo = new THREE.SphereGeometry(3.54, 64, 64);
    const cloudMat = new THREE.MeshStandardMaterial({
      alphaMap: this.cloudsTexture,
      color: 0x90e0ff,
      transparent: true,
      blending: THREE.NormalBlending,
      opacity: 0.6
    });
    this.cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    this.earthGroup.add(this.cloudMesh);

    // C. Atmosphere Glow (Using custom ShaderMaterial for a perfect sci-fi rim glow)
    const atmosphereGeo = new THREE.SphereGeometry(3.5 * 1.15, 32, 32);
    
    // Custom Fresnel Shader
    this.atmosphereMaterial = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPositionNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPositionNormal = normalize((modelViewMatrix * vec4(position, 1.0)).xyz);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vPositionNormal;
        uniform vec3 color;
        uniform float intensity;
        void main() {
          // Dot product of view direction and normal
          float intensityFactor = pow(1.0 - dot(vNormal, vec3(0, 0, 1.0)), 3.0);
          gl_FragColor = vec4(color, intensityFactor * intensity);
        }
      `,
      uniforms: {
        color: { value: new THREE.Color(0x00f0ff) },
        intensity: { value: 0.4 }
      },
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true
    });

    this.atmosphereMesh = new THREE.Mesh(atmosphereGeo, this.atmosphereMaterial);
    this.earthGroup.add(this.atmosphereMesh);
  }

  /**
   * Generates a massive particle space starfield with glowing color tones
   */
  private buildStarfield() {
    const starCount = 3000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount * 3; i += 3) {
      // Place stars randomly outside the Earth's bounds (radius between 40 and 150)
      const radius = 40 + Math.random() * 110;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i + 2] = radius * Math.cos(phi);

      // Cyber Colors: mix of cyan, purple, and pure brilliant white
      const rand = Math.random();
      if (rand < 0.4) {
        // Cyan Star
        colors[i] = 0.0; colors[i+1] = 0.9; colors[i+2] = 1.0;
      } else if (rand < 0.7) {
        // Purple Star
        colors[i] = 0.6; colors[i+1] = 0.2; colors[i+2] = 1.0;
      } else {
        // White Star
        colors[i] = 1.0; colors[i+1] = 1.0; colors[i+2] = 1.0;
      }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Custom star texture drawn procedurally
    const starCanvas = document.createElement('canvas');
    starCanvas.width = 16;
    starCanvas.height = 16;
    const sCtx = starCanvas.getContext('2d')!;
    const sGrad = sCtx.createRadialGradient(8, 8, 0, 8, 8, 8);
    sGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    sGrad.addColorStop(0.3, 'rgba(255, 255, 255, 0.8)');
    sGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    sCtx.fillStyle = sGrad;
    sCtx.beginPath();
    sCtx.arc(8, 8, 8, 0, Math.PI * 2);
    sCtx.fill();

    const starTex = new THREE.CanvasTexture(starCanvas);

    const starMaterial = new THREE.PointsMaterial({
      size: 0.4,
      vertexColors: true,
      map: starTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.starPoints = new THREE.Points(geometry, starMaterial);
    this.scene.add(this.starPoints);
  }

  /**
   * Holographic satellite orbit rings and interactive satellites
   */
  private buildOrbitsAndSatellites() {
    const createOrbitRing = (radius: number, color: number, xRot: number, yRot: number) => {
      const ringGeo = new THREE.RingGeometry(radius - 0.02, radius + 0.02, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.25,
        blending: THREE.AdditiveBlending
      });
      const ring = new THREE.Line(ringGeo, ringMat);
      ring.rotation.x = xRot;
      ring.rotation.y = yRot;
      this.earthGroup.add(ring);
      this.orbitRings.push(ring);
    };

    // Create 3 orbiting rings at different radii and tilt
    createOrbitRing(4.5, 0x00f0ff, Math.PI / 3, Math.PI / 6);
    createOrbitRing(5.2, 0x8a2be2, -Math.PI / 4, Math.PI / 4);
    createOrbitRing(6.0, 0x00ff7f, Math.PI / 2.2, -Math.PI / 8);

    // Build some pulsing digital cubes orbiting along these rings
    const satGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
    const satColors = [0x00f0ff, 0x8a2be2, 0x00ff7f];

    for (let i = 0; i < 3; i++) {
      const satMat = new THREE.MeshBasicMaterial({ color: satColors[i], wireframe: false });
      const mesh = new THREE.Mesh(satGeo, satMat);
      
      const orbitRadius = 4.5 + i * 0.7;
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.3 + Math.random() * 0.4;

      // Calculate a rotation normal vector to simulate orbiting on a tilted 3D plane
      const planeNormal = new THREE.Vector3(
        i === 0 ? 0.3 : i === 1 ? -0.4 : 0.1,
        i === 0 ? 0.8 : i === 1 ? 0.8 : 0.9,
        i === 0 ? 0.5 : i === 1 ? -0.4 : -0.3
      ).normalize();

      this.earthGroup.add(mesh);
      this.satellites.push({ mesh, orbitRadius, speed, angle, planeNormal });
    }
  }

  /**
   * Renders the dynamic 3D scanning beam and radar rings overlays
   */
  private buildScanEffects() {
    // 1. Radar scan beam (a clean, glowing semi-translucent disk/cylinder that sweeps through)
    const scanGeo = new THREE.CylinderGeometry(3.6, 3.6, 0.05, 32, 1, true);
    const scanMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.0, // starts invisible
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    this.scanLaser = new THREE.Mesh(scanGeo, scanMat);
    this.earthGroup.add(this.scanLaser);

    // 2. Holographic Scanning Grid Ring overlay
    const ringGeo = new THREE.RingGeometry(3.52, 4.2, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    this.scanRadarRing = new THREE.Mesh(ringGeo, ringMat);
    this.scanRadarRing.rotation.x = Math.PI / 2;
    this.earthGroup.add(this.scanRadarRing);
  }

  // --- RUNTIME CONTROLS ---

  public setRotation(enabled: boolean) {
    this.isRotating = enabled;
  }

  public setRotationSpeed(speed: number) {
    this.rotationSpeed = speed;
  }

  /**
   * Launches the cinematic radar scanning sequence
   */
  public triggerScan(durationSeconds: number, onComplete: () => void) {
    if (this.state === 'shattered') return;
    this.state = 'scanning';
    
    // Zoom in camera to make it immersive
    gsap.to(this.camera.position, {
      z: 10,
      duration: 3.5,
      ease: 'power3.out'
    });

    // Make scanning lasers and overlays visible
    (this.scanLaser.material as THREE.MeshBasicMaterial).opacity = 0.5;
    (this.scanRadarRing.material as THREE.MeshBasicMaterial).opacity = 0.35;

    // Scan sweep loop
    const sweepTimeline = gsap.timeline({ repeat: -1 });
    sweepTimeline.fromTo(this.scanLaser.position, { y: -3.8 }, { y: 3.8, duration: 2.0, ease: 'sine.inOut' })
                 .to(this.scanLaser.position, { y: -3.8, duration: 2.0, ease: 'sine.inOut' });

    // Radar ring scaling pulse
    gsap.fromTo(this.scanRadarRing.scale, 
      { x: 0.8, y: 0.8 }, 
      { x: 1.3, y: 1.3, duration: 1.5, repeat: -1, ease: 'power1.out' }
    );
    gsap.fromTo(this.scanRadarRing.material as THREE.MeshBasicMaterial,
      { opacity: 0.4 },
      { opacity: 0.0, duration: 1.5, repeat: -1, ease: 'power1.out' }
    );

    // Set rotation speed faster
    gsap.to(this, {
      rotationSpeed: 0.012,
      duration: 2.0,
      ease: 'power2.out'
    });

    setTimeout(() => {
      // Clear scanning visual nodes
      sweepTimeline.kill();
      gsap.killTweensOf(this.scanRadarRing.scale);
      gsap.killTweensOf(this.scanRadarRing.material);
      (this.scanLaser.material as THREE.MeshBasicMaterial).opacity = 0;
      (this.scanRadarRing.material as THREE.MeshBasicMaterial).opacity = 0;
      
      onComplete();
    }, durationSeconds * 1000);
  }

  /**
   * Transitions the Earth elements into red-alert Emergency Mode
   */
  public enterEmergencyMode() {
    if (this.state === 'shattered') return;
    this.state = 'emergency';

    // Speed up rotation wildly
    gsap.to(this, {
      rotationSpeed: 0.007,
      duration: 3.0,
      ease: 'power1.out'
    });

    // Color atmosphere red
    gsap.to(this.atmosphereMaterial.uniforms.color.value, {
      r: 1.0, g: 0.05, b: 0.0, // Solid neon crimson red
      duration: 2.0
    });
    gsap.to(this.atmosphereMaterial.uniforms.intensity, {
      value: 0.65,
      duration: 2.0
    });

    // Dynamically update the base Earth specular color to a toxic orange-red
    gsap.to(this.earthMaterial.specular, {
      r: 1.0, g: 0.2, b: 0.0,
      duration: 2.0
    });

    // Let the earth glow red from night cities (simulated by overlaying red light inside emissive map)
    gsap.to(this.earthMaterial.emissive, {
      r: 1.0, g: 0.1, b: 0.1,
      duration: 2.5
    });

    // Shake the camera periodically to represent reality collapse
    this.triggerShakes();
  }

  private triggerShakes() {
    if (this.state !== 'emergency') return;

    // Random shakes every 6-10 seconds
    const shakeDelay = 6000 + Math.random() * 4000;
    setTimeout(() => {
      if (this.state !== 'emergency') return;
      this.cameraShake(1.5, 0.18);
      this.triggerShakes();
    }, shakeDelay);
  }

  /**
   * Applies an intensive high-fidelity camera shake for sci-fi shockwaves
   */
  public cameraShake(duration: number, intensity: number) {
    const originalPos = this.camera.position.clone();
    const timeline = gsap.timeline();

    const shakePoints = Math.floor(duration * 20);
    for (let i = 0; i < shakePoints; i++) {
      timeline.to(this.camera.position, {
        x: originalPos.x + (Math.random() - 0.5) * intensity,
        y: originalPos.y + (Math.random() - 0.5) * intensity,
        z: originalPos.z + (Math.random() - 0.5) * intensity,
        duration: duration / shakePoints,
        ease: 'none'
      });
    }

    // Reset smoothly at the end
    timeline.to(this.camera.position, {
      x: originalPos.x,
      y: originalPos.y,
      z: originalPos.z,
      duration: 0.2,
      ease: 'power1.out'
    });
  }

  /**
   * SUCCESS ENDING: Starfield zoom warp and Earth fadeout
   */
  public triggerSuccessEnding(onComplete: () => void) {
    this.state = 'portal';

    // 1. Warp the stars (stretch positions to create hyperspace trail lines)
    const positions = this.starPoints.geometry.attributes.position.array as Float32Array;
    const initialZ = [...positions];

    // Accelerate rotation of Earth group and fly camera forward
    gsap.to(this.earthGroup.scale, {
      x: 0, y: 0, z: 0,
      duration: 3.5,
      ease: 'power3.in'
    });

    gsap.to(this.camera.position, {
      z: 1,
      duration: 3.5,
      ease: 'power3.in',
      onUpdate: () => {
        // Star stretch simulation
        const factor = 1.0 + (15 - this.camera.position.z) * 0.18;
        for (let i = 0; i < positions.length; i += 3) {
          positions[i + 2] = initialZ[i + 2] * (1.0 + factor * 0.05); // stretch depth
        }
        this.starPoints.geometry.attributes.position.needsUpdate = true;
      },
      onComplete: () => {
        onComplete();
      }
    });
  }

  /**
   * FAILURE ENDING: Earth fractures and reality collapses
   */
  public triggerFailureEnding(onComplete: () => void) {
    if (this.state === 'shattered') return;
    this.state = 'shattered';

    this.isRotating = false;

    // A. Extreme Camera Shake
    this.cameraShake(4.0, 0.7);

    // B. Fracture the earth!
    // We will do this by hiding the solid EarthMesh and spawning multiple fragment meshes flying apart.
    this.earthMesh.visible = false;
    this.cloudMesh.visible = false;
    this.atmosphereMesh.visible = false;

    const fragCount = 180;
    const fragments: THREE.Mesh[] = [];
    const fragVelocities: THREE.Vector3[] = [];

    const fragGeo = new THREE.DodecahedronGeometry(0.25, 0);
    const fragMat = new THREE.MeshBasicMaterial({
      color: 0xff3300,
      wireframe: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });

    // Distribute fragments on the sphere surface shell
    for (let i = 0; i < fragCount; i++) {
      const mesh = new THREE.Mesh(fragGeo, fragMat);

      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const radius = 3.5;

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      mesh.position.set(x, y, z);
      this.earthGroup.add(mesh);
      fragments.push(mesh);

      // Velocity vectors outwards with some random noise
      const vel = new THREE.Vector3(x, y, z).normalize().multiplyScalar(1.5 + Math.random() * 2.5);
      fragVelocities.push(vel);
    }

    // Animate fragments flying apart using standard frame updates in render loop
    let startTime = Date.now();
    const updateFractures = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      
      for (let i = 0; i < fragments.length; i++) {
        const frag = fragments[i];
        const vel = fragVelocities[i];
        frag.position.addScaledVector(vel, 0.016); // step 60FPS
        frag.scale.multiplyScalar(0.985); // shrink down slowly
        frag.rotation.x += 0.05;
        frag.rotation.y += 0.05;
      }

      if (elapsed < 3.2) {
        requestAnimationFrame(updateFractures);
      } else {
        // Complete collapse
        fragments.forEach(f => this.earthGroup.remove(f));
        onComplete();
      }
    };

    updateFractures();
  }

  /**
   * Resets Earth to blue timeline
   */
  public resetToNormal() {
    this.state = 'normal';
    this.isRotating = true;
    this.rotationSpeed = 0.002;
    this.earthMesh.visible = true;
    this.cloudMesh.visible = true;
    this.atmosphereMesh.visible = true;
    this.earthGroup.scale.set(1, 1, 1);
    this.camera.position.set(0, 0, 15);

    // Reset original material colors
    gsap.to(this.atmosphereMaterial.uniforms.color.value, { r: 0.0, g: 0.94, b: 1.0, duration: 1.0 });
    gsap.to(this.atmosphereMaterial.uniforms.intensity, { value: 0.4, duration: 1.0 });
    gsap.to(this.earthMaterial.specular, { r: 0.22, g: 0.57, b: 0.71, duration: 1.0 });
    gsap.to(this.earthMaterial.emissive, { r: 1.0, g: 1.0, b: 1.0, duration: 1.0 });

    // Reset stars
    const positions = this.starPoints.geometry.attributes.position.array as Float32Array;
    const geometry = this.starPoints.geometry;
    
    // Quick rebuild stars to static spheres
    const starCount = 3000;
    for (let i = 0; i < starCount * 3; i += 3) {
      const radius = 40 + Math.random() * 110;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i + 2] = radius * Math.cos(phi);
    }
    geometry.attributes.position.needsUpdate = true;
  }

  // --- ENGINE LOOP & EVENT LISTENERS ---

  private onWindowResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private onMouseMove(event: MouseEvent) {
    const rect = this.container.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Convert mouse to normalized coords (-1 to +1)
    this.targetMouseX = (x / rect.width) * 2 - 1;
    this.targetMouseY = -(y / rect.height) * 2 + 1;
  }

  private animate() {
    this.animationFrameId = requestAnimationFrame(this.animate.bind(this));

    // A. Idle Floating Rotation & Mouse Interaction Parallax
    if (this.isRotating) {
      this.earthMesh.rotation.y += this.rotationSpeed;
      // Clouds orbit slightly faster
      this.cloudMesh.rotation.y += this.rotationSpeed * 1.35;
      this.cloudMesh.rotation.x += this.rotationSpeed * 0.15;
    }

    // Smoothly interpolate mouse parallax camera float
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

    // Move Earth group slightly based on cursor
    if (this.state !== 'portal' && this.state !== 'shattered') {
      this.earthGroup.rotation.y = this.mouseX * 0.25;
      this.earthGroup.rotation.x = -this.mouseY * 0.15;
    }

    // B. Satellite orbits
    for (let i = 0; i < this.satellites.length; i++) {
      const sat = this.satellites[i];
      sat.angle += sat.speed * 0.015;

      // Project orbit coordinates relative to tilt normal plane
      const u = new THREE.Vector3(0, 1, 0).cross(sat.planeNormal).normalize();
      const v = sat.planeNormal.clone().cross(u).normalize();

      const x = sat.orbitRadius * (Math.cos(sat.angle) * u.x + Math.sin(sat.angle) * v.x);
      const y = sat.orbitRadius * (Math.cos(sat.angle) * u.y + Math.sin(sat.angle) * v.y);
      const z = sat.orbitRadius * (Math.cos(sat.angle) * u.z + Math.sin(sat.angle) * v.z);

      sat.mesh.position.set(x, y, z);
      sat.mesh.rotation.y += 0.04;
    }

    // C. Stars breathing sparkle
    if (this.starPoints) {
      this.starPoints.rotation.y += 0.0003;
    }

    this.renderer.render(this.scene, this.camera);
  }

  public destroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener('resize', this.onWindowResize);
    this.container.removeEventListener('mousemove', this.onMouseMove);
    this.renderer.dispose();
  }
}
