export type DefectType =
  | 'hole'
  | 'stain'
  | 'oil_spot'
  | 'broken_yarn'
  | 'slub'
  | 'weft_bar'
  | 'missing_thread'
  | 'color_bleed';

export type Severity = 'low' | 'medium' | 'high';

export interface DetectedDefect {
  id: string;
  type: DefectType;
  confidence: number; // 0 to 1
  severity: Severity;
  box: [number, number, number, number]; // [ymin, xmin, ymax, xmax] normalized 0-1000
  description: string;
}

export interface InspectionResult {
  verdict: 'pass' | 'fail';
  qualityScore: number; // 0 to 100
  defects: DetectedDefect[];
  inferenceMs?: number;
  model?: string;
  source?: 'live' | 'fallback';
}

export interface DefectMeta {
  type: DefectType;
  label: string;
  severity: Severity;
  shortDesc: string;
  weaveImpact: string;
  spanClass: string;
}

export const DEFECT_CATALOG: DefectMeta[] = [
  {
    type: 'hole',
    label: 'Hole',
    severity: 'high',
    shortDesc: 'Complete warp and weft rupture caused by needle strike or loom snag.',
    weaveImpact: 'Structural failure',
    spanClass: 'md:col-span-2',
  },
  {
    type: 'broken_yarn',
    label: 'Broken Yarn',
    severity: 'high',
    shortDesc: 'Snapped filament recoiling along the tension axis, leaving loose fraying ends.',
    weaveImpact: 'Tensile drop',
    spanClass: 'md:col-span-1',
  },
  {
    type: 'oil_spot',
    label: 'Oil Spot',
    severity: 'medium',
    shortDesc: 'Machine lubricant contamination saturating intersections with dark haloing.',
    weaveImpact: 'Surface contamination',
    spanClass: 'md:col-span-1',
  },
  {
    type: 'missing_thread',
    label: 'Missing Thread',
    severity: 'high',
    shortDesc: 'Skipped weft pick or warp end creating an open linear channel across the weave.',
    weaveImpact: 'Density gap',
    spanClass: 'md:col-span-1',
  },
  {
    type: 'color_bleed',
    label: 'Color Bleed',
    severity: 'medium',
    shortDesc: 'Unintended dye migration diffusing pigment across neighboring fiber boundaries.',
    weaveImpact: 'Chromatic drift',
    spanClass: 'md:col-span-2',
  },
  {
    type: 'slub',
    label: 'Slub',
    severity: 'low',
    shortDesc: 'Irregularly thick, twisted fiber lump disrupting uniform yarn gauge.',
    weaveImpact: 'Profile bulge',
    spanClass: 'md:col-span-1',
  },
  {
    type: 'weft_bar',
    label: 'Weft Bar',
    severity: 'low',
    shortDesc: 'Horizontal density or shade band produced by inconsistent reed beat-up.',
    weaveImpact: 'Tension banding',
    spanClass: 'md:col-span-2',
  },
  {
    type: 'stain',
    label: 'Stain',
    severity: 'medium',
    shortDesc: 'Localized foreign residue or chemical mark altering fabric reflectance.',
    weaveImpact: 'Finish defect',
    spanClass: 'md:col-span-2',
  },
];

export const DEFECT_LABELS: Record<DefectType, string> = {
  hole: 'Hole',
  stain: 'Stain',
  oil_spot: 'Oil Spot',
  broken_yarn: 'Broken Yarn',
  slub: 'Slub',
  weft_bar: 'Weft Bar',
  missing_thread: 'Missing Thread',
  color_bleed: 'Color Bleed',
};

export const SEVERITY_STYLES: Record<
  Severity,
  { color: string; bg: string; border: string; label: string }
> = {
  high: {
    color: '#FF4D5E',
    bg: 'rgba(255, 77, 94, 0.14)',
    border: 'rgba(255, 77, 94, 0.55)',
    label: 'High',
  },
  medium: {
    color: '#FFB020',
    bg: 'rgba(255, 176, 32, 0.14)',
    border: 'rgba(255, 176, 32, 0.55)',
    label: 'Medium',
  },
  low: {
    color: '#22E4FF',
    bg: 'rgba(34, 228, 255, 0.14)',
    border: 'rgba(34, 228, 255, 0.5)',
    label: 'Low',
  },
};

export interface SampleFabric {
  id: string;
  name: string;
  weave: string;
  imageUrl: string;
  expectedSummary: string;
  fallbackResult: InspectionResult;
}

export const WORKFLOW_SAMPLE_IMAGE =
  '/src/assets/images/workflow_fabric_sample_1795845446896.jpg';

export const SAMPLE_FABRICS: SampleFabric[] = [
  {
    id: 'indigo-denim',
    name: 'Indigo Twill Denim',
    weave: '3/1 RHT Cotton · 13.5 oz',
    imageUrl: '/src/assets/images/sample_denim_defect_1795845444641.jpg',
    expectedSummary: 'Frayed puncture hole & machine oil spot',
    fallbackResult: {
      verdict: 'fail',
      qualityScore: 46,
      inferenceMs: 1420,
      model: 'fallback-calibrated',
      source: 'fallback',
      defects: [
        {
          id: 'def-1',
          type: 'hole',
          confidence: 0.964,
          severity: 'high',
          box: [185, 145, 515, 430],
          description:
            'Circular structural rupture penetrating warp and weft twill threads with heavy frayed perimeter.',
        },
        {
          id: 'def-2',
          type: 'oil_spot',
          confidence: 0.918,
          severity: 'medium',
          box: [515, 565, 860, 860],
          description:
            'Dark amber lubricant spot saturating diagonal denim ribs across the lower-right quadrant.',
        },
      ],
    },
  },
  {
    id: 'oatmeal-linen',
    name: 'Oatmeal Plain Linen',
    weave: '1/1 Plain Weave · 185 gsm',
    imageUrl: '/src/assets/images/sample_linen_defect_1795845445745.jpg',
    expectedSummary: 'Missing weft pick & raised yarn slub',
    fallbackResult: {
      verdict: 'fail',
      qualityScore: 54,
      inferenceMs: 1380,
      model: 'fallback-calibrated',
      source: 'fallback',
      defects: [
        {
          id: 'def-1',
          type: 'missing_thread',
          confidence: 0.952,
          severity: 'high',
          box: [438, 18, 548, 705],
          description:
            'Skipped weft insertion leaving an open horizontal channel with exposed vertical warp filaments.',
        },
        {
          id: 'def-2',
          type: 'slub',
          confidence: 0.931,
          severity: 'medium',
          box: [232, 588, 438, 895],
          description:
            'Clustered fiber knot and thickened slub protruding above the plain-weave surface plane.',
        },
      ],
    },
  },
  {
    id: 'slate-poplin',
    name: 'Slate Cotton Poplin',
    weave: 'Fine Twill Poplin · 140 gsm',
    imageUrl: '/src/assets/images/sample_cotton_defect_1795845447662.jpg',
    expectedSummary: 'Crimson dye bleed & snapped warp yarn',
    fallbackResult: {
      verdict: 'fail',
      qualityScore: 41,
      inferenceMs: 1510,
      model: 'fallback-calibrated',
      source: 'fallback',
      defects: [
        {
          id: 'def-1',
          type: 'broken_yarn',
          confidence: 0.971,
          severity: 'high',
          box: [15, 655, 895, 885],
          description:
            'Longitudinal warp failure with multiple snapped filaments unravelling along the right axis.',
        },
        {
          id: 'def-2',
          type: 'color_bleed',
          confidence: 0.946,
          severity: 'medium',
          box: [380, 95, 935, 488],
          description:
            'Diffused crimson dye migration saturating fine cotton weave across the lower-left zone.',
        },
      ],
    },
  },
];

export const GENERIC_FALLBACK_RESULT: InspectionResult = {
  verdict: 'fail',
  qualityScore: 62,
  inferenceMs: 1490,
  model: 'fallback-calibrated',
  source: 'fallback',
  defects: [
    {
      id: 'def-1',
      type: 'broken_yarn',
      confidence: 0.912,
      severity: 'high',
      box: [260, 220, 560, 540],
      description:
        'Detected localized yarn discontinuity disrupting the primary weave grid alignment.',
    },
    {
      id: 'def-2',
      type: 'stain',
      confidence: 0.845,
      severity: 'medium',
      box: [580, 590, 820, 840],
      description:
        'Surface reflectance shift consistent with localized staining or finish residue.',
    },
  ],
};
