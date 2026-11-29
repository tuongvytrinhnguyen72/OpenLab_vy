/**
 * OPENLAB 3D — DOMAIN TYPES & MODULE CONTRACTS
 * Tuân thủ đặc tả OL3D-MASTER-SPEC v1.0
 * Tách biệt 4 lớp độc lập:
 * 1. Geometry / Presentation Layer
 * 2. Scientific / Technical Metadata Layer
 * 3. Behavior / Capabilities Layer
 * 4. Scene Instance / Placement Layer
 */

export type PublicationStatus =
  | 'draft'
  | 'submitted'
  | 'in-review'
  | 'changes-requested'
  | 'approved'
  | 'published'
  | 'rejected'
  | 'deprecated';

export type VerificationStatus =
  | 'not-verified'
  | 'partially-verified'
  | 'verified'
  | 'failed';

export type DataProvenanceStatus =
  | 'illustrative' // Dữ liệu mẫu minh họa
  | 'reported'     // Dữ liệu do người tạo cung cấp
  | 'measured'     // Đã đo đạc thực nghiệm nhưng chờ hội đồng duyệt
  | 'verified';    // Đã kiểm chứng chuẩn đo lường

export type CapabilityState =
  | 'ui-demo'
  | 'implemented'
  | 'validated'
  | 'not-implemented';

export type ScienceSubject =
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'stem'
  | 'general-science';

export type EquipmentGroupGId =
  | 'G01' // Đo chiều dài, kích thước, góc (Thước cặp, Panme, Thước đo góc)
  | 'G02' // Cân, khối lượng, lực, cơ học (Cân điện tử, Lực kế, Quả cân, Ròng rọc)
  | 'G03' // Thời gian, nhiệt độ, điện (Đồng hồ bấm giây, Nhiệt kế, Ampe/Vôn kế, Vạn năng)
  | 'G04' // Chứa & đo thể tích chất lỏng (Ống đong, Buret, Pipet, Bình định mức, Cốc)
  | 'G05' // Hóa học, gia nhiệt (Ống nghiệm, Đèn cồn, Bình tam giác, Bình tràn, Nhiệt lượng kế)
  | 'G06' // Quang học, ánh sáng (Thấu kính, Gương cầu, Lăng kính, Nguồn Laser)
  | 'G07' // Điện tử & mạch điện (Pin, Điện trở, Biến trở, Công tắc, LED, Cuộn cảm ứng)
  | 'G08' // Cơ học, nhiệt học, năng lượng (Xe lăn, Mặt phẳng nghiêng, Lò xo, Khối ma sát)
  | 'G09' // Sinh học, mẫu vật quan sát (Kính hiển vi, Tiêu bản lam kính, Mô hình ADN)
  | 'G10'; // Môi trường, mẫu, sinh thái (Máy đo pH, Máy đo EC/TDS, Độ đục NTU, DO)

export type PhysicsFidelityLevel = 'L1' | 'L2' | 'L3' | 'L4';

export interface MeasurementRecord {
  recordId: string;
  assetId: string;
  assetNameVi: string;
  groupG?: EquipmentGroupGId;
  fidelityLevel: PhysicsFidelityLevel;
  timestamp: number;
  simulationElapsedSec: number;
  data: Record<string, number>;
  unit: string;
  environmentSnapshot?: {
    airTemperatureC: number;
    gravityMps2: number;
    atmosphericPressureKPa: number;
  };
}

export type EquipmentCategoryId =
  | 'mass-measurement'
  | 'volume-measurement'
  | 'force-measurement'
  | 'length-measurement'
  | 'measuring-instrument'
  | 'laboratory-glassware'
  | 'chemical-apparatus'
  | 'solid-specimens'
  | 'hollow-specimens'
  | 'electrical-equipment'
  | 'optical-equipment'
  | 'thermal-equipment'
  | 'biology-microscopy'
  | 'support-hardware';

export type ProceduralArchetype =
  | 'electronic-balance'
  | 'graduated-cylinder'
  | 'beaker-250'
  | 'overflow-can'
  | 'spring-dynamometer'
  | 'vernier-caliper'
  | 'calibration-weight'
  | 'solid-cylinder'
  | 'solid-sphere'
  | 'solid-block'
  | 'erlenmeyer-flask'
  | 'retort-stand'
  | 'optical-lens'
  | 'optical-bench'
  | 'optical-lamp'
  | 'frosted-f-object'
  | 'optical-screen'
  | 'optical-power-supply'
  | 'optical-lens-box'
  | 'thermometer'
  | 'alcohol-burner'
  | 'hollow-cylinder'
  | 'laser-source'
  | 'semicircular-slab'
  | 'optical-prism'
  | 'magnifying-glass'
  | 'galvanometer'
  | 'digital-multimeter'
  | 'induction-coil-led'
  | 'porcelain-dish'
  | 'separatory-funnel'
  | 'distillation-flask'
  | 'optical-microscope'
  | 'dna-double-helix'
  | 'water-dispenser'
  | 'lever-balance-apparatus'
  | 'communicating-vessels-3way'
  | 'ruler-30'
  | 'stopwatch'
  | 'test-tube-rack'
  | 'dc-battery-holder'
  | 'dc-con-o-battery'
  | 'dc-knife-switch'
  | 'dc-light-bulb-126'
  | 'dc-rheostat-20'
  | 'dc-ammeter'
  | 'dc-voltmeter'
  | 'dc-series-circuit-kit'
  | 'thermal-heating-vessel'
  | 'ice-cubes-tray'
  | 'tripod-wire-gauze'
  | 'pascal-hydraulic-press'
  | 'pascal-weight-100g'
  | 'reagent-bottle-naoh-400'
  | 'copper-wire-ring-3g'
  | 'reagent-bottle-agno3-400'
  | 'beaker-bomex-100'
  | 'color-filter-dispersion'
  | 'oxygen-air-volume'
  | 'bohr-atomic-model'
  | 'magnetic-spectrum-bar'
  | 'bar-magnet-3d'
  | 'acoustic-fork-rack'
  | 'acoustic-resonance-box'
  | 'acoustic-rubber-mallet'
  | 'acoustic-microphone'
  | 'acoustic-mic-stand'
  | 'acoustic-oscilloscope'
  | 'acoustic-bnc-cable'
  | 'friction-wood-block'
  | 'rolls-royce-phantom'
  | 'roberval-balance'
  | 'roberval-weight-box'
  | 'roberval-eraser'
  | 'roberval-chalk-box'
  | 'roberval-wood-block'
  | 'roberval-mystery-weight';

export interface QuantityValue {
  value: number;
  unit: string;
  uncertainty?: number;
  uncertaintyUnit?: string;
  status: DataProvenanceStatus;
  methodRef?: string;
  measuredAt?: string;
  notes?: string;
}

/**
 * LỚP 1 — HÌNH HỌC VÀ HIỂN THỊ (Geometry / Presentation Layer)
 */
export interface GeometryNodeSpec {
  nodeName: string;
  role: 'root' | 'body' | 'scale_display' | 'scale_marks' | 'liquid_surface' | 'plunger' | 'handle' | 'measurement_anchor' | 'lens_element';
  description: string;
}

export interface GeometryAssetSpec {
  modelFormat: 'GLB' | 'glTF' | 'PROCEDURAL_PBR';
  modelUri: string;
  modelFileVersion: string;
  thumbnailUri?: string;
  realPhotoUris?: string[];
  proceduralArchetype: ProceduralArchetype;
  upAxis: 'Y';
  anchor: 'base-center' | 'center' | 'top-hook';
  boundingBoxM: {
    width: number;  // X (m)
    height: number; // Y (m)
    depth: number;  // Z (m)
  };
  dimensions: {
    height: QuantityValue;
    widthOrDiameter: QuantityValue;
    depth?: QuantityValue;
  };
  triangleCount: number;
  materialCount: number;
  namedNodes: GeometryNodeSpec[];
  scaleValidation: VerificationStatus;
}

/**
 * LỚP 2 — HỒ SƠ KHOA HỌC VÀ KỸ THUẬT (Scientific / Technical Metadata Layer)
 */
export interface ScientificMetadata {
  material: {
    value: string;
    status: DataProvenanceStatus;
  };
  referenceMass?: QuantityValue;
  referenceVolume?: QuantityValue;
  referenceDensity?: QuantityValue;
  density?: QuantityValue;
  capacity?: QuantityValue;
  focalLength?: QuantityValue;
  temperatureRating?: QuantityValue;
  thermalResistance?: QuantityValue;
  internalCavity?: {
    isHollow: boolean;
    cavityVolume?: QuantityValue;
    wallThickness?: QuantityValue;
  };
}

export interface MeasurementMetadata {
  isMeasuringInstrument: boolean;
  measuredQuantity?:
    | 'mass'
    | 'volume'
    | 'force'
    | 'length'
    | 'temperature'
    | 'focal-length'
    | 'electric-current'
    | 'voltage-resistance'
    | 'refraction-angle'
    | 'magnification'
    | 'pressure'
    | 'magnetic-flux'
    | 'frequency'
    | 'none';
  rangeMin?: QuantityValue;
  rangeMax?: QuantityValue;
  leastCount?: QuantityValue; // Độ chia nhỏ nhất (ĐCNN)
  zeroOffsetSupported?: boolean;
  calibrationMethod?: string;
  referenceStandard?: string;
  lastMeasuredDate?: string;
}

/**
 * LỚP 3 — HÀNH VI VÀ KHẢ NĂNG TƯƠNG TÁC (Behavior / Capabilities Layer)
 */
export interface EquipmentCapability {
  id:
    | 'selectable'
    | 'translatable'
    | 'rotatable'
    | 'scalableViewOnly'
    | 'showDimensions'
    | 'readScale'
    | 'weighObject'
    | 'displacementVolume'
    | 'measureForce'
    | 'caliperMeasure'
    | 'opticalFocus';
  state: CapabilityState;
  behaviorModuleId?: string;
  config?: Record<string, string | number | boolean>;
}

export interface BehaviorDefinition {
  id: string;
  name: string;
  version: string;
  moduleApiVersion: string;
  supportedAssetKinds: Array<'equipment' | 'specimen'>;
  supportedCapabilities: EquipmentCapability['id'][];
  safetyLevel: 'visual-only' | 'interactive' | 'measurement';
  implementationState: CapabilityState;
  description: string;
  allowedParameters: string[];
}

/**
 * HỒ SƠ KIỂM CHỨNG & QUẢN TRỊ (Governance & Provenance)
 */
export interface ValidationSummary {
  assetReviewStatus: PublicationStatus;
  geometryStatus: VerificationStatus;
  metrologyStatus: VerificationStatus;
  behaviorStatus: CapabilityState;
  safetyStatus: 'reviewed' | 'not-reviewed';
  reviewerNotes?: string;
}

export interface ProvenanceMetadata {
  createdBy: string;
  authorRole: string;
  organization: string;
  sourceType: 'sample-data' | 'school-lab-scan' | 'manufacturer-spec' | 'student-studio-submission';
  createdAt: string;
  updatedAt: string;
  license: string;
  redistributionAllowed: boolean;
}

export interface TextbookReferenceMetadata {
  bookTitle: string;
  chapter: string;
  lesson: string;
  figureRef?: string;
  figureLabel?: string;
  standardFunction: string;
  usageGuidelines: string;
  safetyNote?: string;
}

/**
 * ĐỊNH NGHĨA TÀI SẢN 3D HOÀN CHỈNH (AssetDefinition / EquipmentAsset)
 */
export interface AssetDefinition {
  assetId: string; // Mã bất biến: OL3D-EQP-...
  slug: string;
  name: {
    vi: string;
    en: string;
  };
  kind: 'equipment' | 'specimen';
  subject: ScienceSubject;
  category: EquipmentCategoryId;
  categoryIds: EquipmentCategoryId[];
  equipmentGroupG?: EquipmentGroupGId;
  physicsFidelityLevel?: PhysicsFidelityLevel;
  materialCategory?: string;
  tags: string[];
  summary: string;
  textbookRef?: TextbookReferenceMetadata;
  // Tách biệt các phiên bản theo Phần IV Mục 10
  assetVersion: string;
  manifestSchemaVersion: string;
  moduleApiVersion: string;
  // 3 lớp dữ liệu tài sản gốc
  geometry: GeometryAssetSpec;
  scientificProperties: ScientificMetadata;
  measurementMetadata: MeasurementMetadata;
  capabilities: EquipmentCapability[];
  behaviorIds: string[];
  validation: ValidationSummary;
  provenance: ProvenanceMetadata;
}

/**
 * LỚP 4 — PHIÊN BẢN ĐẶT TRONG CẢNH (Scene Instance Layer)
 * Không bao giờ ghi đè vào AssetDefinition gốc.
 */
export interface SceneInstance {
  instanceId: string;
  assetId: string;
  assetVersion: string;
  customLabel?: string;
  parentZone: 'bench-main' | 'bench-scale' | 'bench-glassware' | 'retort-holder';
  transform: {
    positionM: [number, number, number];
    rotationRad: [number, number, number];
    displayScale: [number, number, number];
  };
  visible: boolean;
  locked: boolean;
  labelVisible: boolean;
  instanceState: {
    tareOffsetG?: number;
    measuredMassG?: number;
    baseLiquidLevelMl?: number;
    liquidLevelMl?: number;
    jawOpeningMm?: number;
    springExtensionN?: number;
    isPoweredOn?: boolean;
    incidentAngleDeg?: number;
    galvanometerDeflection?: number; // -1..+1 (-50..+50 uA)
    multimeterMode?: 'DCV' | 'DCA' | 'OHM' | 'V' | 'A' | 'Ω';
    multimeterValue?: number;
    magnification?: 10 | 40 | 100;
    isHeating?: boolean;
    showHeatedTestTube?: boolean;
    temperatureC?: number;
    iceMassG?: number;
    thermalPhase?: 'subzero-ice' | 'melting-0c' | 'liquid-heating' | 'boiling-100c';
    isValveOpen?: boolean;
    overflowingVolumeMl?: number;
    railCoordCm?: number;
    isLampLit?: boolean;
    beamMode?: 'single' | 'triple' | 'white-f';
    experimentMode?: 'imaging' | 'rays';
    supplyVoltageV?: number;
    lensProfileId?: string;
    focalLengthCm?: number;
    objectDistanceDCm?: number;
    screenDistanceCm?: number;
    projectedImageDPrimeCm?: number;
    projectedImageMag?: number;
    projectedImageType?: 'real-inverted' | 'virtual-upright' | 'infinity';
    rayOffsetYCm?: number;
    rayAngleDeg?: number;
    isCablesConnected?: boolean;
    wirePosConnected?: boolean;
    wireNegConnected?: boolean;
    focusZ?: number;
    specimenId?: string;
    isLightOn?: boolean;
    leftHoleIndex?: number;
    leftMassG?: number;
    rightHoleIndex?: number;
    rightMassG?: number;
    switchClosed?: boolean;
    slot1Inserted?: boolean;
    slot1Reversed?: boolean;
    slot2Inserted?: boolean;
    slot2Reversed?: boolean;
    sliderRatio?: number;
    rheostatOhm?: number;
    ammeterReadingA?: number;
    ammeterRangeMaxA?: number;
    ammeterNeedleAngleRad?: number;
    voltmeterReadingV?: number;
    voltmeterRangeMaxV?: number;
    voltmeterNeedleAngleRad?: number;
    bulbPowerW?: number;
    bulbCurrentA?: number;
    bulbVoltageV?: number;
    weightsPiston1?: number;
    weightsPiston2?: number;
    showPascalArrows?: boolean;
    showForceVectors?: boolean;
    showRulerGrid?: boolean;
    capOpen?: boolean;
    bottleTilted?: boolean;
    glassOpacity?: number;
    chemicalReactionMode?: string;
    reactionProgress?: number;
    showIntegratedBalance?: boolean;
    /** Loại dung dịch trong vật chứa (dùng cho mô phỏng phản ứng Cu + AgNO3, v.v.) */
    liquidSubstance?: 'water' | 'agno3' | 'naoh' | 'cu-no3-2';
    /** Tiến trình chuyển màu dung dịch từ không màu sang xanh lam nhạt (0..1) */
    solutionReactionProgress?: number;
    /** Mốc thời gian bắt đầu phản ứng tiếp xúc Cu + AgNO3 (ms) */
    reactionStartedAtMs?: number | null;
    /** Ẩn cốc tích hợp sẵn của vòng đồng khi vòng đồng đang phản ứng bên trong cốc thủy tinh thật trên bàn */
    suppressStandaloneVessel?: boolean;
    // Lọc Màu & Tán Sắc Ánh Sáng (`color-filter-dispersion`)
    filterColor?: 'none' | 'red' | 'green' | 'blue' | 'yellow' | 'cyan' | 'magenta';
    filterPosition?: 'after-prism' | 'before-prism';
    prismDispersionEnabled?: boolean;
    // Thành phần thể tích Oxygen trong không khí (`oxygen-air-volume`)
    oxygenFuelType?: 'candle' | 'phosphorus';
    oxygenFlameLit?: boolean;
    oxygenTubeLowered?: boolean;
    oxygenShowMolecules?: boolean;
    oxygenWaterTint?: 'blue' | 'red';
    oxygenAutoPlay?: boolean;
    oxygenManualProgress?: number;
    oxygenRunToken?: number;
    // Mô hình nguyên tử 3D Rutherford - Bohr (`bohr-atomic-model`)
    atomicZ?: number;
    atomicProtons?: number;
    atomicNeutrons?: number;
    atomicElectrons?: number;
    atomicOrbitSpeed?: number;
    atomicPaused?: boolean;
    atomicViewMode?: '3d' | '2d';
    atomicNucleusSpread?: number;
    atomicShowTrails?: boolean;
    atomicShowQuantumCloud?: boolean;
    // Từ phổ của nam châm thẳng 3D (`magnetic-spectrum-bar`)
    magneticPolarity?: 'S-N' | 'N-S';
    magneticMagnetPlaced?: boolean;
    magneticShowFieldLines?: boolean;
    magneticShowCompassProbe?: boolean;
    magneticFilingCount?: number;
    magneticStrength?: number;
    magneticSheetOpacity?: number;
    // Bộ dụng cụ thí nghiệm Tần số nguồn âm & Độ cao âm 3D (tách riêng 7 dụng cụ)
    acousticDecayEnabled?: boolean;
    acousticMuted?: boolean;
    acousticShowSoundWaves?: boolean;
    acousticScopePowerOn?: boolean;
    acousticTimebaseMs?: number;
    acousticTimebaseLocked?: boolean;
    acousticVerticalGainV?: number;
    acousticScopeFrozen?: boolean;
    acousticCableUnplugged?: boolean;
    // Dụng cụ thí nghiệm Ma sát (dungcu.git)
    woodOnEdge?: boolean;
    carDoorsOpen?: boolean;
    // Bộ dụng cụ Cân Roberval (can.git)
    robervalRiderGrams?: number;
    robervalMysteryMassG?: number;
    attachedToInstanceId?: string | null;
    attachedLocalOffset?: [number, number, number] | null;
    attachmentSlot?:
      | 'bench'
      | 'shelf'
      | 'side-shelf'
      | 'balance-pan'
      | 'roberval-pan-left'
      | 'roberval-pan-right'
      | 'inside-vessel'
      | 'dynamometer-hook'
      | 'caliper-jaws'
      | 'retort-clamp'
      | 'dispenser-outlet'
      | 'pour-liquid'
      | 'storage-cabinet'
      | 'tripod-top'
      | 'under-tripod'
      | 'pascal-piston-1'
      | 'pascal-piston-2'
      | 'mic-stand-yoke';
  };
}

/**
 * THIẾT BỊ TRONG THÙNG RÁC (Persistent Trash Bin Record)
 */
export interface TrashedEquipmentItem {
  trashId: string;
  assetId: string;
  instanceId?: string;
  nameVi: string;
  archetype?: ProceduralArchetype;
  subject?: ScienceSubject;
  deletedFrom: 'lab-scene' | 'catalog';
  deletedAt: string;
  instanceSnapshot?: SceneInstance;
}

/**
 * BỘ THIẾT BỊ (Equipment Kit)
 */
export interface EquipmentKit {
  kitId: string;
  kitVersion: string;
  name: {
    vi: string;
    en: string;
  };
  subject: ScienceSubject;
  purpose: string;
  categoryIds: EquipmentCategoryId[];
  publicationStatus: PublicationStatus;
  verificationStatus: VerificationStatus;
  items: Array<{
    assetId: string;
    assetVersion: string;
    quantity: number;
    role: string;
    optional: boolean;
  }>;
}

/**
 * MÔI TRƯỜNG PHÒNG THÍ NGHIỆM 3D (Lab Environment)
 */
export interface LabEnvironment {
  environmentId: string;
  environmentVersion: string;
  name: {
    vi: string;
    en: string;
  };
  subject: ScienceSubject;
  description: string;
  publicationStatus: PublicationStatus;
  visualPreset: {
    skyColorHex: string;
    fogColorHex: string;
    benchTopColorHex: string;
    benchFrameColorHex: string;
    floorColorHex: string;
    keyLightColorHex: string;
    keyLightIntensity: number;
    hemisphereSkyHex: string;
    hemisphereGroundHex: string;
    accentColorHex: string;
  };
  benchDimensionsM: {
    width: number;
    depth: number;
    surfaceHeight: number;
  };
  anchors: Array<{
    anchorId: string;
    label: string;
    positionM: [number, number, number];
  }>;
}

/**
 * BÀI THÍ NGHIỆM (Experiment Definition)
 */
export interface ExperimentStep {
  stepNumber: number;
  id: string;
  title: string;
  description: string;
  instructionDetail: string;
  requiredAssetIds: string[];
  highlightCapability?: EquipmentCapability['id'];
}

export interface ExperimentMeasurementRow {
  id: string;
  quantityName: string;
  symbol: string;
  value: number | string;
  unit: string;
  formulaNote?: string;
  status: DataProvenanceStatus;
}

export interface ExperimentDefinition {
  experimentId: string;
  experimentVersion: string;
  title: string;
  subject: ScienceSubject;
  gradeLevel: string;
  objective: string;
  recommendedKitId: string;
  recommendedEnvironmentId: string;
  simulationFidelity: 'illustrative' | 'interactive-demo' | 'validated';
  safetyNotes: string[];
  formulas: Array<{
    expression: string;
    description: string;
  }>;
  steps: ExperimentStep[];
  sampleResults: ExperimentMeasurementRow[];
}

/**
 * CẢNH THÍ NGHIỆM 3D (Lab Scene)
 */
export interface LabScene {
  sceneId: string;
  sceneRevision: number;
  name: string;
  environmentId: string;
  experimentId: string;
  instances: SceneInstance[];
  cameraPreset: {
    position: [number, number, number];
    target: [number, number, number];
  };
  updatedAt: string;
}
