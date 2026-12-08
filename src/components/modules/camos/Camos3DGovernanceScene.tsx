/**
 * Scène 3D Spatiale Interactive — Architecture Gouvernance CAMOS (Primature Niger)
 * Représentation architecturale temps réel multi-niveaux :
 * Citadelle Primature/CAMOS -> 6 Ministères Sectoriels -> 8 DREN/URSE -> Communes ANFICT -> Villages/CGDES
 * Flux volumétriques FCSE (BCEAO) des 8 Bailleurs PTF vers les territoires.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Compass,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Box,
  Building2,
  MapPin,
  Landmark,
  Activity,
  GitBranch
} from 'lucide-react';
import {
  CamosMinistrySector,
  CamosRegionDrenUrseNode,
  FcsePartnerRecord,
  CamosVillageSchoolRecord
} from '../../../services/camosPrimatureService';
import { CamosGovernanceEnrichmentService } from '../../../services/camosGovernanceEnrichmentService';

export type Camos3DInspectionMode = 'ARCHITECTURE' | 'PERFORMANCE' | 'EXCHANGES';

export type CamosCameraPreset =
  | 'NATIONAL'
  | 'CABINET_MINISTRE'
  | 'FCSE_BAILLEURS'
  | 'DREN_URSE'
  | 'ANFICT_VILLAGES';

export interface Camos3DSelectedNode {
  kind: 'PRIMATURE' | 'MINISTRY' | 'PTF' | 'REGION' | 'VILLAGE';
  id: string;
  label: string;
  subtitle: string;
  metricLabel: string;
  metricValue: string;
  secondaryValue: string;
  statusColor: 'emerald' | 'amber' | 'rose' | 'blue';
  raw?: CamosMinistrySector | FcsePartnerRecord | CamosRegionDrenUrseNode | CamosVillageSchoolRecord;
}

interface Camos3DGovernanceSceneProps {
  ministries: CamosMinistrySector[];
  partners: FcsePartnerRecord[];
  regions: CamosRegionDrenUrseNode[];
  villages: CamosVillageSchoolRecord[];
  selectedNode: Camos3DSelectedNode | null;
  onSelectNode: (node: Camos3DSelectedNode) => void;
  heightClass?: string;
}

const CAMERA_TARGETS: Record<
  CamosCameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  NATIONAL: { pos: [0, 18.5, 25.5], target: [0, 1.5, 0.5], label: 'Vue Nationale 3D' },
  CABINET_MINISTRE: { pos: [7.5, 9.5, 10.5], target: [0, 2.8, 0], label: 'Primature & Cabinet' },
  FCSE_BAILLEURS: { pos: [-11.0, 10.5, 12.5], target: [0, 2.2, 0], label: 'Anneau FCSE & PTF' },
  DREN_URSE: { pos: [0, 15.0, 21.0], target: [0, 1.4, 2.0], label: '8 DREN & URSE' },
  ANFICT_VILLAGES: { pos: [-15.5, 8.2, 11.5], target: [-6.5, 0.8, 2.5], label: 'Communes & Villages' }
};

export const Camos3DGovernanceScene: React.FC<Camos3DGovernanceSceneProps> = ({
  ministries,
  partners,
  regions,
  villages,
  selectedNode,
  onSelectNode,
  heightClass = 'h-[470px] sm:h-[520px]'
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [cameraPreset, setCameraPreset] = useState<CamosCameraPreset>('NATIONAL');
  const [explodedView, setExplodedView] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [inspectionMode, setInspectionMode] = useState<Camos3DInspectionMode>('ARCHITECTURE');
  const [contextLost, setContextLost] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const animGoalRef = useRef<{
    camPos: THREE.Vector3 | null;
    targetPos: THREE.Vector3 | null;
    explodeTarget: number;
    explodeCurrent: number;
  }>({
    camPos: null,
    targetPos: null,
    explodeTarget: 0,
    explodeCurrent: 0
  });

  const layerRefs = useRef<{
    ministryRing: THREE.Group | null;
    ptfRing: THREE.Group | null;
    citadelCrown: THREE.Group | null;
    flowMeshes: { mesh: THREE.Mesh; baseColorHex: string; baseEmissiveIntensity: number }[];
    perfMaterials: {
      material: THREE.MeshStandardMaterial;
      baseColorHex: string;
      baseEmissiveHex: string;
      perfScore: number;
    }[];
    beaconRings: THREE.Mesh[];
    interactiveGroups: { group: THREE.Object3D; nodeData: Camos3DSelectedNode }[];
  }>({
    ministryRing: null,
    ptfRing: null,
    citadelCrown: null,
    flowMeshes: [],
    perfMaterials: [],
    beaconRings: [],
    interactiveGroups: []
  });

  const onSelectNodeRef = useRef(onSelectNode);
  onSelectNodeRef.current = onSelectNode;

  const applyCameraPreset = useCallback((preset: CamosCameraPreset) => {
    setCameraPreset(preset);
    const cfg = CAMERA_TARGETS[preset];
    animGoalRef.current.camPos = new THREE.Vector3(...cfg.pos);
    animGoalRef.current.targetPos = new THREE.Vector3(...cfg.target);
    requestRenderRef.current();
  }, []);

  const toggleExploded = useCallback(() => {
    setExplodedView((prev) => {
      const next = !prev;
      animGoalRef.current.explodeTarget = next ? 1 : 0;
      requestRenderRef.current();
      return next;
    });
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let pmremGenerator: THREE.PMREMGenerator | null = null;
    let envRenderTarget: THREE.WebGLRenderTarget | null = null;
    let controls: OrbitControls | null = null;
    let rafId = 0;
    let disposed = false;

    const cleanWidth = Math.max(container.clientWidth || 800, 320);
    const cleanHeight = Math.max(container.clientHeight || 480, 300);

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false
      });
    } catch (err) {
      setWebglError('Le moteur 3D WebGL est indisponible sur ce navigateur.');
      return;
    }

    const gl = renderer.getContext();
    const dbgInfo = gl ? gl.getExtension('WEBGL_debug_renderer_info') : null;
    const rendererStr = dbgInfo
      ? String(gl.getParameter(dbgInfo.UNMASKED_RENDERER_WEBGL) || '')
      : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(cleanWidth, cleanHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
      requestRenderRef.current();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c1724');
    scene.fog = new THREE.FogExp2('#0c1724', 0.0155);

    const camera = new THREE.PerspectiveCamera(42, cleanWidth / cleanHeight, 0.25, 160);
    camera.position.set(...CAMERA_TARGETS.NATIONAL.pos);
    cameraRef.current = camera;

    controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_TARGETS.NATIONAL.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.465;
    controls.minDistance = 8;
    controls.maxDistance = 42;
    controls.update();
    controlsRef.current = controls;

    // Environnement PBR neutre via RoomEnvironment
    pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRenderTarget.texture;
    roomEnv.dispose();

    // Éclairage architectural chaud/froid équilibré
    const hemiLight = new THREE.HemisphereLight('#d6eaff', '#1b2b38', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff2da', 2.15);
    keyLight.position.set(16, 26, 14);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 65;
      keyLight.shadow.camera.left = -20;
      keyLight.shadow.camera.right = 20;
      keyLight.shadow.camera.top = 20;
      keyLight.shadow.camera.bottom = -20;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#38bdf8', 0.65);
    rimLight.position.set(-18, 12, -16);
    scene.add(rimLight);

    // 1. SOCLE TERRITORIAL DU NIGER & GRILLE ARCHITECTURALE (grounded y = 0)
    const groundGroup = new THREE.Group();
    const baseDiscMat = new THREE.MeshStandardMaterial({
      color: '#132234',
      roughness: 0.88,
      metalness: 0.14
    });
    const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(19.5, 20.2, 0.35, 64), baseDiscMat);
    baseDisc.position.y = -0.175;
    baseDisc.receiveShadow = true;
    groundGroup.add(baseDisc);

    // Anneau doré périmétrique
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: '#d97706',
      roughness: 0.35,
      metalness: 0.78
    });
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(19.3, 0.09, 12, 96), outerRingMat);
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = 0.02;
    groundGroup.add(outerRing);

    const innerGrid = new THREE.GridHelper(34, 28, '#264663', '#182b3e');
    innerGrid.position.y = 0.015;
    groundGroup.add(innerGrid);

    // Anneaux concentriques de gouvernance (Cabinet -> Ministères/PTF -> DREN/ANFICT)
    [4.8, 8.2, 13.8].forEach((radius, idx) => {
      const trackMat = new THREE.MeshStandardMaterial({
        color: idx === 0 ? '#10b981' : idx === 1 ? '#f59e0b' : '#38bdf8',
        emissive: idx === 0 ? '#065f46' : idx === 1 ? '#78350f' : '#0c4a6e',
        emissiveIntensity: 0.35,
        roughness: 0.4,
        metalness: 0.6
      });
      const track = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.045, 8, 84), trackMat);
      track.rotation.x = Math.PI / 2;
      track.position.y = 0.03;
      groundGroup.add(track);
    });
    scene.add(groundGroup);

    const interactiveGroups: { group: THREE.Object3D; nodeData: Camos3DSelectedNode }[] = [];
    const flowMeshes: { mesh: THREE.Mesh; baseColorHex: string; baseEmissiveIntensity: number }[] = [];
    const perfMaterials: {
      material: THREE.MeshStandardMaterial;
      baseColorHex: string;
      baseEmissiveHex: string;
      perfScore: number;
    }[] = [];
    const beaconRings: THREE.Mesh[] = [];
    const actorPerfs = CamosGovernanceEnrichmentService.getAllActorPerformances();
    const getActorPerfScore = (linkedId: string, fallback: number) => {
      const found = actorPerfs.find((a) => a.entiteIdLie === linkedId || a.id === linkedId);
      return found ? found.scorePerformanceGlobal : fallback;
    };

    // 2. CITADELLE CENTRALE : PRIMATURE / CAMOS (Multi-part Group grounded at y = 0)
    const primatureGroup = new THREE.Group();
    const stonePlinthMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.65,
      metalness: 0.12
    });
    const emeraldGlassMat = new THREE.MeshStandardMaterial({
      color: '#0d8738',
      emissive: '#064e24',
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.55
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: '#92400e',
      emissiveIntensity: 0.25,
      roughness: 0.28,
      metalness: 0.85
    });

    const step1 = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.55, 0.45, 8), stonePlinthMat);
    step1.position.y = 0.225;
    step1.castShadow = true;
    step1.receiveShadow = true;
    primatureGroup.add(step1);

    const step2 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 0.42, 8), stonePlinthMat);
    step2.position.y = 0.66;
    step2.castShadow = true;
    primatureGroup.add(step2);

    const centralShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.38, 2.6, 8), emeraldGlassMat);
    centralShaft.position.y = 2.15;
    centralShaft.castShadow = true;
    primatureGroup.add(centralShaft);

    const crownGroup = new THREE.Group();
    const crownCollar = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.25, 0.32, 8), brassMat);
    crownCollar.position.y = 3.55;
    crownGroup.add(crownCollar);

    const spireBase = new THREE.Mesh(new THREE.ConeGeometry(0.92, 0.9, 8), emeraldGlassMat);
    spireBase.position.y = 4.15;
    crownGroup.add(spireBase);

    const spireMast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.25, 8), brassMat);
    spireMast.position.y = 5.05;
    crownGroup.add(spireMast);

    const orbitalBeacon = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.05, 10, 48), brassMat);
    orbitalBeacon.rotation.x = Math.PI / 2;
    orbitalBeacon.position.y = 3.55;
    crownGroup.add(orbitalBeacon);
    beaconRings.push(orbitalBeacon);

    primatureGroup.add(crownGroup);
    scene.add(primatureGroup);
    layerRefs.current.citadelCrown = crownGroup;
    perfMaterials.push({
      material: emeraldGlassMat,
      baseColorHex: '#0d8738',
      baseEmissiveHex: '#064e24',
      perfScore: getActorPerfScore('CAMOS_CENTRE', 88)
    });

    interactiveGroups.push({
      group: primatureGroup,
      nodeData: {
        kind: 'PRIMATURE',
        id: 'CAMOS_CENTRE',
        label: 'Primature · Cellule CAMOS',
        subtitle: 'Cabinet du Premier Ministre & Secrétariat Technique FCSE/PSEF',
        metricLabel: 'Budget Secteur Consolidé',
        metricValue: '644,5 Mds FCFA',
        secondaryValue: '82,1% crédits décentralisés (DREN/ANFICT/CGDES)',
        statusColor: 'emerald'
      }
    });

    // 3. ANNEAU DES 6 MINISTÈRES SECTORIELS & APPUI (Rayon = 4.8)
    const ministryRing = new THREE.Group();
    ministries.forEach((min, idx) => {
      const angle = (idx / ministries.length) * Math.PI * 2 - Math.PI / 4;
      const rx = Math.cos(angle) * 4.8;
      const rz = Math.sin(angle) * 4.8;

      const minGroup = new THREE.Group();
      minGroup.position.set(rx, 0, rz);

      const mColor = new THREE.Color(min.colorHex || '#2563eb');
      const padMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.7, metalness: 0.25 });
      const bodyMat = new THREE.MeshStandardMaterial({
        color: mColor,
        emissive: mColor.clone().multiplyScalar(0.32),
        roughness: 0.35,
        metalness: 0.45
      });
      perfMaterials.push({
        material: bodyMat,
        baseColorHex: min.colorHex || '#2563eb',
        baseEmissiveHex: `#${mColor.clone().multiplyScalar(0.32).getHexString()}`,
        perfScore: getActorPerfScore(min.id, Math.round(min.tauxExecutionPct))
      });

      const pad = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.26, 1.3), padMat);
      pad.position.y = 0.13;
      pad.castShadow = true;
      pad.receiveShadow = true;
      minGroup.add(pad);

      const h = 1.15 + (min.tauxExecutionPct / 100) * 1.45;
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.82, h, 0.82), bodyMat);
      block.position.y = 0.26 + h / 2;
      block.castShadow = true;
      minGroup.add(block);

      const roofCap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.95), brassMat);
      roofCap.position.y = 0.26 + h + 0.07;
      minGroup.add(roofCap);

      ministryRing.add(minGroup);

      // Conduit vers la Citadelle CAMOS
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(rx, 0.85, rz),
        new THREE.Vector3(rx * 0.5, 2.25, rz * 0.5),
        new THREE.Vector3(0, 2.6, 0)
      ]);
      const tubeGeo = new THREE.TubeGeometry(curve, 18, 0.045, 6, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: mColor,
        emissive: mColor,
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.5
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      ministryRing.add(tube);
      flowMeshes.push({ mesh: tube, baseColorHex: min.colorHex || '#2563eb', baseEmissiveIntensity: 0.45 });

      interactiveGroups.push({
        group: minGroup,
        nodeData: {
          kind: 'MINISTRY',
          id: min.id,
          label: min.sigle,
          subtitle: min.nomComplet,
          metricLabel: 'Budget & Exécution',
          metricValue: `${min.budgetAlloueMdsFcfa.toFixed(1)} Mds (${min.tauxExecutionPct}%)`,
          secondaryValue: `${min.agencesEtEpa.slice(0, 3).join(' · ')}`,
          statusColor: min.tauxExecutionPct >= 80 ? 'emerald' : 'amber',
          raw: min
        }
      });
    });
    scene.add(ministryRing);
    layerRefs.current.ministryRing = ministryRing;

    // 4. ANNEAU DES 8 BAILLEURS PTF DU FCSE (Rayon = 8.2)
    const ptfRing = new THREE.Group();
    partners.forEach((ptf, idx) => {
      const angle = (idx / partners.length) * Math.PI * 2 + 0.22;
      const px = Math.cos(angle) * 8.2;
      const pz = Math.sin(angle) * 8.2;

      const ptfGroup = new THREE.Group();
      ptfGroup.position.set(px, 0, pz);

      const pColor = new THREE.Color(ptf.colorHex || '#0284c7');
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.74, 0.24, 16),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.65, metalness: 0.3 })
      );
      plinth.position.y = 0.12;
      plinth.castShadow = true;
      ptfGroup.add(plinth);

      const colHeight = 0.9 + (ptf.tauxDecaissementPct / 100) * 1.4;
      const shaftMat = new THREE.MeshStandardMaterial({
        color: pColor,
        emissive: pColor.clone().multiplyScalar(0.35),
        roughness: 0.28,
        metalness: 0.58
      });
      perfMaterials.push({
        material: shaftMat,
        baseColorHex: ptf.colorHex || '#0284c7',
        baseEmissiveHex: `#${pColor.clone().multiplyScalar(0.35).getHexString()}`,
        perfScore: Math.round(ptf.tauxDecaissementPct)
      });
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.38, colHeight, 12),
        shaftMat
      );
      shaft.position.y = 0.24 + colHeight / 2;
      shaft.castShadow = true;
      ptfGroup.add(shaft);

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 14, 14),
        new THREE.MeshStandardMaterial({
          color: ptf.prochaineTrancheStatut === 'DEBLOQUEE' ? '#34d399' : '#fbbf24',
          emissive: ptf.prochaineTrancheStatut === 'DEBLOQUEE' ? '#059669' : '#d97706',
          emissiveIntensity: 0.6,
          roughness: 0.2,
          metalness: 0.7
        })
      );
      orb.position.y = 0.24 + colHeight + 0.28;
      ptfGroup.add(orb);

      ptfRing.add(ptfGroup);

      // Flux financier FCSE vers Primature BCEAO
      const arcCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(px, 0.24 + colHeight, pz),
        new THREE.Vector3(px * 0.52, 3.85, pz * 0.52),
        new THREE.Vector3(0, 3.4, 0)
      ]);
      const arcMesh = new THREE.Mesh(
        new THREE.TubeGeometry(arcCurve, 22, 0.036, 6, false),
        new THREE.MeshStandardMaterial({
          color: pColor,
          emissive: pColor,
          emissiveIntensity: 0.38,
          roughness: 0.35,
          metalness: 0.4
        })
      );
      ptfRing.add(arcMesh);
      flowMeshes.push({ mesh: arcMesh, baseColorHex: ptf.colorHex || '#0284c7', baseEmissiveIntensity: 0.38 });

      interactiveGroups.push({
        group: ptfGroup,
        nodeData: {
          kind: 'PTF',
          id: ptf.id,
          label: `PTF ${ptf.sigle}`,
          subtitle: ptf.roleSpecifique,
          metricLabel: 'Décaissement FCSE',
          metricValue: `${ptf.decaisseMdsFcfa.toFixed(1)} / ${ptf.engagementMdsFcfa.toFixed(1)} Mds (${ptf.tauxDecaissementPct}%)`,
          secondaryValue: `Seuil tranche: ${ptf.seuilConditionnalitePct}% · ${ptf.prochaineTrancheStatut.replace(/_/g, ' ')}`,
          statusColor: ptf.tauxDecaissementPct >= 75 ? 'emerald' : 'amber',
          raw: ptf
        }
      });
    });
    scene.add(ptfRing);
    layerRefs.current.ptfRing = ptfRing;

    // 5. TOURS RÉGIONALES DES 8 DREN / URSE + COMMUNES ANFICT & VILLAGES (Rayon ~13.8 spatialisé)
    regions.forEach((reg) => {
      const regAngle = Math.atan2(reg.coordonnees3D.z, reg.coordonnees3D.x);
      const rx = Math.cos(regAngle) * 13.6;
      const rz = Math.sin(regAngle) * 13.6;

      const regGroup = new THREE.Group();
      regGroup.position.set(rx, 0, rz);

      const statusHex =
        reg.statutSige === 'VIGILANCE_CRISE'
          ? '#f43f5e'
          : reg.tauxAbsorptionPct >= 80
            ? '#10b981'
            : '#f59e0b';

      const regMat = new THREE.MeshStandardMaterial({
        color: statusHex,
        emissive: new THREE.Color(statusHex).multiplyScalar(0.32),
        roughness: 0.32,
        metalness: 0.5
      });
      perfMaterials.push({
        material: regMat,
        baseColorHex: statusHex,
        baseEmissiveHex: `#${new THREE.Color(statusHex).multiplyScalar(0.32).getHexString()}`,
        perfScore: getActorPerfScore(reg.code, Math.round(reg.tauxAbsorptionPct))
      });

      const baseHex = new THREE.Mesh(
        new THREE.CylinderGeometry(1.45, 1.65, 0.34, 6),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.72, metalness: 0.25 })
      );
      baseHex.position.y = 0.17;
      baseHex.castShadow = true;
      baseHex.receiveShadow = true;
      regGroup.add(baseHex);

      const towerH = 1.6 + (reg.tauxAbsorptionPct / 100) * 2.5;
      const towerMain = new THREE.Mesh(new THREE.BoxGeometry(1.05, towerH, 1.05), regMat);
      towerMain.position.y = 0.34 + towerH / 2;
      towerMain.castShadow = true;
      regGroup.add(towerMain);

      // Barre secondaire représentant l'exécution physique des salles 63m²
      const physH = 0.9 + (reg.executionPhysiquePct / 100) * 2.0;
      const towerSide = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, physH, 0.46),
        new THREE.MeshStandardMaterial({
          color: '#38bdf8',
          emissive: '#0284c7',
          emissiveIntensity: 0.28,
          roughness: 0.3,
          metalness: 0.6
        })
      );
      towerSide.position.set(0.75, 0.34 + physH / 2, 0.3);
      towerSide.castShadow = true;
      regGroup.add(towerSide);

      // Couronne URSE / Alerte ESU
      const capRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.85, 0.045, 8, 24),
        brassMat
      );
      capRing.rotation.x = Math.PI / 2;
      capRing.position.y = 0.34 + towerH + 0.18;
      regGroup.add(capRing);

      scene.add(regGroup);

      // Flux logistique/crédit Primature -> DREN
      const regCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.4, 0),
        new THREE.Vector3(rx * 0.55, 2.4, rz * 0.55),
        new THREE.Vector3(rx, 0.34 + towerH * 0.5, rz)
      ]);
      const regTube = new THREE.Mesh(
        new THREE.TubeGeometry(regCurve, 20, 0.04, 6, false),
        new THREE.MeshStandardMaterial({
          color: statusHex,
          emissive: statusHex,
          emissiveIntensity: 0.35,
          roughness: 0.35,
          metalness: 0.45
        })
      );
      scene.add(regTube);
      flowMeshes.push({ mesh: regTube, baseColorHex: statusHex, baseEmissiveIntensity: 0.35 });

      interactiveGroups.push({
        group: regGroup,
        nodeData: {
          kind: 'REGION',
          id: reg.code,
          label: `DREN / URSE ${reg.nom}`,
          subtitle: reg.urseResponsable,
          metricLabel: 'Absorption FCSE & Exéc.',
          metricValue: `${reg.tauxAbsorptionPct}% absorb. · ${reg.executionPhysiquePct}% phys.`,
          secondaryValue: `TBS ${reg.tbsPrimairePct}% · ${reg.ecolesTotales.toLocaleString('fr-FR')} écoles · ${reg.cgdesActifs} CGDES`,
          statusColor:
            reg.statutSige === 'VIGILANCE_CRISE'
              ? 'rose'
              : reg.tauxAbsorptionPct >= 80
                ? 'emerald'
                : 'amber',
          raw: reg
        }
      });

      // Petits avant-postes Villages / Écoles rattachées autour de la DREN (Rayon + 3.2)
      const regionVillages = villages.filter((v) => v.regionCode === reg.code);
      regionVillages.forEach((vil, vIdx) => {
        const subAng = regAngle + (vIdx === 0 ? -0.16 : 0.16);
        const vx = Math.cos(subAng) * 16.8;
        const vz = Math.sin(subAng) * 16.8;

        const vilGroup = new THREE.Group();
        vilGroup.position.set(vx, 0, vz);

        const vilColor =
          vil.statutUrgence === 'ZONE_ESU_VIGILANCE'
            ? '#f43f5e'
            : vil.statutUrgence === 'ENCLAVE_CRITIQUE'
              ? '#f59e0b'
              : '#34d399';

        const vilPad = new THREE.Mesh(
          new THREE.CylinderGeometry(0.42, 0.48, 0.14, 12),
          stonePlinthMat
        );
        vilPad.position.y = 0.07;
        vilGroup.add(vilPad);

        const vilRoof = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.42, 0.42),
          new THREE.MeshStandardMaterial({
            color: vilColor,
            emissive: vilColor,
            emissiveIntensity: 0.35,
            roughness: 0.45,
            metalness: 0.3
          })
        );
        vilRoof.position.y = 0.35;
        vilRoof.castShadow = true;
        vilGroup.add(vilRoof);

        const solarPanel = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.04, 0.25),
          new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.2, metalness: 0.8 })
        );
        solarPanel.position.y = 0.59;
        solarPanel.rotation.x = 0.2;
        vilGroup.add(solarPanel);

        scene.add(vilGroup);

        // Lien DREN -> Village
        const vilLink = new THREE.CatmullRomCurve3([
          new THREE.Vector3(rx, 0.3, rz),
          new THREE.Vector3((rx + vx) * 0.5, 0.65, (rz + vz) * 0.5),
          new THREE.Vector3(vx, 0.25, vz)
        ]);
        const vilTube = new THREE.Mesh(
          new THREE.TubeGeometry(vilLink, 10, 0.02, 5, false),
          new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.5 })
        );
        scene.add(vilTube);

        interactiveGroups.push({
          group: vilGroup,
          nodeData: {
            kind: 'VILLAGE',
            id: vil.id,
            label: `${vil.nomEcole}`,
            subtitle: `Village ${vil.village} · Commune ${vil.commune} (${vil.regionNom})`,
            metricLabel: 'Effectifs & CGDES',
            metricValue: `${vil.elevesInscrits} élèves (${vil.elevesPdi} PDI) · ${vil.distanceChefLieuKm} km`,
            secondaryValue: `Subvention CGDES ${(vil.subventionCgdesFcfa / 1000).toFixed(0)}k FCFA · ${vil.sallesEnDur} dur / ${vil.classesPaillotes} paillotes`,
            statusColor:
              vil.statutUrgence === 'ZONE_ESU_VIGILANCE'
                ? 'rose'
                : vil.statutUrgence === 'ENCLAVE_CRITIQUE'
                  ? 'amber'
                  : 'emerald',
            raw: vil
          }
        });
      });
    });

    layerRefs.current.flowMeshes = flowMeshes;
    layerRefs.current.perfMaterials = perfMaterials;
    layerRefs.current.beaconRings = beaconRings;
    layerRefs.current.interactiveGroups = interactiveGroups;

    // 6. INTERACTION RAYCASTER (CLIC + SURVOL)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const findNodeFromHits = (hits: THREE.Intersection[]) => {
      for (const hit of hits) {
        let obj: THREE.Object3D | null = hit.object;
        while (obj) {
          const found = interactiveGroups.find((ig) => ig.group === obj);
          if (found) return found.nodeData;
          obj = obj.parent;
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6 || !renderer) return; // Glisser = rotation caméra OrbitControls
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const targets = interactiveGroups.map((ig) => ig.group);
      const hits = raycaster.intersectObjects(targets, true);
      const node = findNodeFromHits(hits);
      if (node) {
        onSelectNodeRef.current(node);
        requestRenderRef.current();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!renderer) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const targets = interactiveGroups.map((ig) => ig.group);
      const hits = raycaster.intersectObjects(targets, true);
      const node = findNodeFromHits(hits);
      renderer.domElement.style.cursor = node ? 'pointer' : 'grab';
      setHoveredLabel(node ? `${node.label} — ${node.metricValue}` : null);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // ResizeObserver propre
    const resizeObserver = new ResizeObserver((entries) => {
      if (!renderer || disposed) return;
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 280);
      const h = Math.max(Math.floor(entry.contentRect.height), 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRenderRef.current();
    });
    resizeObserver.observe(container);

    // Boucle de rendu coalescée à la demande + transition fluide caméra / vue éclatée
    let lastTime = performance.now();
    let renderRequested = false;

    const tick = () => {
      rafId = 0;
      renderRequested = false;
      if (disposed || !renderer || !scene || !controls) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      let needsAnotherFrame = false;

      // Damping vue éclatée
      const ag = animGoalRef.current;
      if (Math.abs(ag.explodeCurrent - ag.explodeTarget) > 0.002) {
        ag.explodeCurrent = THREE.MathUtils.damp(ag.explodeCurrent, ag.explodeTarget, 6.5, dt);
        if (layerRefs.current.citadelCrown) {
          layerRefs.current.citadelCrown.position.y = ag.explodeCurrent * 1.8;
        }
        if (layerRefs.current.ministryRing) {
          layerRefs.current.ministryRing.position.y = ag.explodeCurrent * 1.1;
        }
        if (layerRefs.current.ptfRing) {
          layerRefs.current.ptfRing.position.y = ag.explodeCurrent * 0.55;
        }
        needsAnotherFrame = true;
      }

      // Damping preset caméra
      if (ag.camPos && ag.targetPos) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, ag.camPos.x, 5.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, ag.camPos.y, 5.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, ag.camPos.z, 5.5, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, ag.targetPos.x, 5.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, ag.targetPos.y, 5.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, ag.targetPos.z, 5.5, dt);

        const distLeft = camera.position.distanceTo(ag.camPos) + controls.target.distanceTo(ag.targetPos);
        if (distLeft < 0.06) {
          camera.position.copy(ag.camPos);
          controls.target.copy(ag.targetPos);
          ag.camPos = null;
          ag.targetPos = null;
        } else {
          needsAnotherFrame = true;
        }
      }

      const controlsMoving = controls.update();
      if (controlsMoving && !isSoftwareGl) {
        needsAnotherFrame = true;
      }

      renderer.render(scene, camera);

      if (needsAnotherFrame) {
        requestRender();
      }
    };

    const requestRender = () => {
      if (disposed || renderRequested) return;
      renderRequested = true;
      rafId = requestAnimationFrame(tick);
    };
    requestRenderRef.current = requestRender;

    const handleControlsChange = () => requestRender();
    controls.addEventListener('change', handleControlsChange);

    // Premier rendu immédiat
    requestRender();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      if (controls) {
        controls.removeEventListener('change', handleControlsChange);
        controls.dispose();
      }
      if (renderer) {
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        renderer.dispose();
      }
      if (envRenderTarget) envRenderTarget.dispose();
      if (pmremGenerator) pmremGenerator.dispose();
      if (scene) {
        scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
          if (mesh.material) {
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m) => m.dispose());
          }
        });
      }
    };
  }, [ministries, partners, regions, villages]);

  // Mise à jour dynamique des matériaux selon le mode d'inspection 3D sans reconstruire WebGL
  useEffect(() => {
    const { perfMaterials, flowMeshes } = layerRefs.current;
    if (perfMaterials.length === 0 && flowMeshes.length === 0) return;

    perfMaterials.forEach(({ material, baseColorHex, baseEmissiveHex, perfScore }) => {
      if (inspectionMode === 'ARCHITECTURE') {
        material.color.set(baseColorHex);
        material.emissive.set(baseEmissiveHex);
        material.emissiveIntensity = 0.42;
      } else if (inspectionMode === 'PERFORMANCE') {
        const pHex = perfScore >= 80 ? '#10b981' : perfScore >= 70 ? '#f59e0b' : '#f43f5e';
        material.color.set(pHex);
        material.emissive.set(pHex);
        material.emissiveIntensity = perfScore < 70 ? 0.55 : 0.32;
      } else {
        // EXCHANGES
        material.color.set('#334155');
        material.emissive.set('#0f172a');
        material.emissiveIntensity = 0.2;
      }
      material.needsUpdate = true;
    });

    flowMeshes.forEach(({ mesh, baseColorHex, baseEmissiveIntensity }) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (inspectionMode === 'EXCHANGES') {
        mat.color.set('#38bdf8');
        mat.emissive.set('#0ea5e9');
        mat.emissiveIntensity = 1.05;
      } else if (inspectionMode === 'PERFORMANCE') {
        mat.color.set(baseColorHex);
        mat.emissive.set(baseColorHex);
        mat.emissiveIntensity = 0.18;
      } else {
        mat.color.set(baseColorHex);
        mat.emissive.set(baseColorHex);
        mat.emissiveIntensity = baseEmissiveIntensity;
      }
      mat.needsUpdate = true;
    });

    requestRenderRef.current();
  }, [inspectionMode]);

  return (
    <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-700/80 bg-[#0c1724] shadow-md select-none`}>
      {/* Monture WebGL isolée sans aucun nœud frère à l'intérieur */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Fallback erreur WebGL / perte de contexte */}
      {(webglError || contextLost) && (
        <div className="absolute inset-0 bg-slate-900/95 text-slate-100 flex flex-col items-center justify-center p-6 text-center z-20">
          <Box className="w-10 h-10 text-amber-400 mb-3" />
          <p className="text-sm font-bold">
            {webglError || 'Le contexte graphique 3D a été suspendu.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setContextLost(false);
              setWebglError(null);
              requestRenderRef.current();
            }}
            className="mt-3 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white cursor-pointer"
          >
            Réinitialiser le moteur 3D
          </button>
        </div>
      )}

      {/* Bandeau supérieur discret (Légende & Survol) */}
      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="bg-slate-900/90 border border-slate-700/90 rounded-xl px-3 py-1.5 text-slate-100 flex items-center gap-2.5 pointer-events-auto">
          <Landmark className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="text-[11px] leading-tight">
            <span className="font-bold text-white">Écosystème Spatial 3D CAMOS</span>
            <span className="text-slate-400 hidden md:inline"> · Primature → 6 Ministères → 8 PTF → 8 DREN/URSE → Villages</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-700/90 rounded-xl px-3 py-1.5 text-[11px] font-medium text-slate-200 flex items-center gap-3 pointer-events-auto">
          {hoveredLabel ? (
            <span className="text-amber-300 font-semibold truncate max-w-[300px]">{hoveredLabel}</span>
          ) : inspectionMode === 'PERFORMANCE' ? (
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-400" /> Perf ≥80%</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-[2px] bg-amber-400" /> Vigilance 70–79%</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-[2px] bg-rose-500" /> Défis Critiques &lt;70%</span>
            </div>
          ) : inspectionMode === 'EXCHANGES' ? (
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-[2px] bg-sky-400" /> Flux &amp; Protocoles Interministériels</span>
              <span className="text-slate-400">Remontées SIGEA · e-Portail</span>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-400" /> Conforme / ≥80%</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-[2px] bg-amber-400" /> Vigilance</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-[2px] bg-rose-500" /> Zone Crise ESU</span>
            </div>
          )}
        </div>
      </div>

      {/* Dock unique rétractable en bas de scène (aucune obstruction centrale) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 max-w-[97%]">
        <div className="bg-slate-900/94 border border-slate-700 rounded-xl shadow-lg px-2.5 py-1.5 text-slate-100">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {!dockCollapsed && (
              <>
                {(Object.keys(CAMERA_TARGETS) as CamosCameraPreset[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyCameraPreset(key)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 ${
                      cameraPreset === key
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                    }`}
                  >
                    {key === 'NATIONAL' && <Compass className="w-3 h-3" />}
                    {key === 'CABINET_MINISTRE' && <Building2 className="w-3 h-3" />}
                    {key === 'ANFICT_VILLAGES' && <MapPin className="w-3 h-3" />}
                    <span>{CAMERA_TARGETS[key].label}</span>
                  </button>
                ))}

                <div className="h-4 w-px bg-slate-700 hidden sm:block" />

                {[
                  { id: 'ARCHITECTURE' as Camos3DInspectionMode, label: 'Architecture', icon: Box },
                  { id: 'PERFORMANCE' as Camos3DInspectionMode, label: 'Perf. Acteurs', icon: Activity },
                  { id: 'EXCHANGES' as Camos3DInspectionMode, label: 'Échanges & Flux', icon: GitBranch }
                ].map((m) => {
                  const MIcon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setInspectionMode(m.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 ${
                        inspectionMode === m.id
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                      }`}
                    >
                      <MIcon className="w-3 h-3" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}

                <div className="h-4 w-px bg-slate-700 hidden sm:block" />

                <button
                  type="button"
                  onClick={toggleExploded}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 ${
                    explodedView
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  <span>{explodedView ? 'Vue Regroupée' : 'Vue Éclatée'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => applyCameraPreset('NATIONAL')}
                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
                  title="Réinitialiser la caméra 3D"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setDockCollapsed((v) => !v)}
              className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[11px] font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
              title={dockCollapsed ? 'Afficher les contrôles 3D' : 'Réduire la barre 3D'}
            >
              {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{dockCollapsed ? 'Contrôles 3D' : 'Réduire'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Indication subtile de nœud actif en coin bas-gauche si réduit */}
      {selectedNode && !dockCollapsed && (
        <div className="hidden lg:flex absolute bottom-14 left-3 bg-slate-900/92 border border-emerald-500/60 rounded-lg px-2.5 py-1 text-[11px] text-slate-100 items-center gap-2 pointer-events-none">
          <span className="w-2 h-2 rounded-[2px] bg-emerald-400" />
          <span className="font-bold text-white">{selectedNode.label}</span>
          <span className="text-emerald-300 font-mono tabular-nums">{selectedNode.metricValue}</span>
        </div>
      )}
    </div>
  );
};
