export type CelestialId =
  | 'sun'
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'moon'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'pluto';

export interface PlanetHoverInfo {
  id: CelestialId;
  name: string;
  meta: string;
  tint: string;
  dot: string;
}

export const PLANET_INFO: Record<CelestialId, PlanetHoverInfo> = {
  sun: {
    id: 'sun',
    name: 'Sun',
    meta: 'G-Type Main-Sequence Star · 5,778 K',
    tint: '#B5470E',
    dot: '#FFB02E',
  },
  mercury: {
    id: 'mercury',
    name: 'Mercury',
    meta: 'Cratered Inner World · 4,879 km',
    tint: '#343840',
    dot: '#9BA3AF',
  },
  venus: {
    id: 'venus',
    name: 'Venus',
    meta: 'Golden Cloud Giant · 12,104 km',
    tint: '#8F5B14',
    dot: '#F5C469',
  },
  earth: {
    id: 'earth',
    name: 'Earth',
    meta: 'Habitable Ocean World · 12,742 km',
    tint: '#123670',
    dot: '#4EA8FF',
  },
  moon: {
    id: 'moon',
    name: 'Moon',
    meta: 'Earth’s Natural Satellite · 384,400 km',
    tint: '#414854',
    dot: '#CBD2DC',
  },
  mars: {
    id: 'mars',
    name: 'Mars',
    meta: 'Iron-Oxide Terrestrial · 225M km',
    tint: '#842B1D',
    dot: '#FF7857',
  },
  jupiter: {
    id: 'jupiter',
    name: 'Jupiter',
    meta: 'Banded Gas Giant · 139,820 km',
    tint: '#6E3B21',
    dot: '#E69F73',
  },
  saturn: {
    id: 'saturn',
    name: 'Saturn',
    meta: 'Ringed Gas Giant · 116,460 km',
    tint: '#6B562E',
    dot: '#EED6A1',
  },
  uranus: {
    id: 'uranus',
    name: 'Uranus',
    meta: 'Glacial Ice Giant · 50,724 km',
    tint: '#165E68',
    dot: '#72E5EA',
  },
  neptune: {
    id: 'neptune',
    name: 'Neptune',
    meta: 'Supersonic Ice Giant · 49,244 km',
    tint: '#13256B',
    dot: '#4C7FFF',
  },
  pluto: {
    id: 'pluto',
    name: 'Pluto',
    meta: 'Kuiper Dwarf Planet · 2,377 km',
    tint: '#4E3A33',
    dot: '#DEC5B5',
  },
};

export interface MissionCard {
  id: string;
  number: string;
  title: string;
  shortTitle: string[];
  tagline: string;
  image: string;
  distance: string;
  launchYear: string;
  status: string;
  instrument: string;
  summary: string;
  objectives: string[];
}

export interface ScienceStep {
  number: string;
  title: string;
  description: string;
  discLabel: string;
  discImage: string;
}

export const NAV_LINKS = [
  { id: 'page-01', label: 'OBSERVATORY' },
  { id: 'page-04', label: 'MISSIONS' },
  { id: 'page-03', label: 'DISCOVERIES' },
  { id: 'page-05', label: 'ABOUT' },
] as const;

export const PAGE_IDS = ['page-01', 'page-02', 'page-03', 'page-04', 'page-05'] as const;

export const MISSIONS: MissionCard[] = [
  {
    id: 'planetary',
    number: '01',
    title: 'PLANETARY EXPLORATION',
    shortTitle: ['PLANETARY', 'EXPLORATION'],
    tagline: 'Uncovering the secrets of our planetary neighbours.',
    image: '/assets/mission-mars.webp',
    distance: '225M km avg',
    launchYear: '2026',
    status: 'ACTIVE ORBIT',
    instrument: 'Hi-Res Surface Lidar',
    summary:
      'Orbital mapping and sub-surface radar passes reveal ancient river deltas, volcanic tubes, and seasonal ice cycles across Mars and neighboring rocky worlds.',
    objectives: [
      'Map crater stratigraphy to sub-meter vertical accuracy.',
      'Track seasonal CO₂ and water-ice frost migrations across polar basins.',
      'Qualify flat basaltic landing corridors for next-decade autonomous landers.',
    ],
  },
  {
    id: 'solar',
    number: '02',
    title: 'SOLAR RESEARCH',
    shortTitle: ['SOLAR', 'RESEARCH'],
    tagline: 'Decoding coronal flares and magnetic storms in real time.',
    image: '/assets/mission-solar.webp',
    distance: '0.28 AU perihelion',
    launchYear: '2025',
    status: 'SOLAR LOCK',
    instrument: 'EUV Coronagraph',
    summary:
      'Extreme-ultraviolet imaging tracks plasma loops, magnetic reconnection bursts, and solar wind streams before they reach Earth’s magnetosphere.',
    objectives: [
      'Forecast high-energy coronal mass ejections 48 hours ahead of impact.',
      'Measure chromospheric heating gradients across active sunspot groups.',
      'Deliver live heliospheric weather feeds to orbital relay satellites.',
    ],
  },
  {
    id: 'exoplanets',
    number: '03',
    title: 'EXOPLANET STUDIES',
    shortTitle: ['EXOPLANET', 'STUDIES'],
    tagline: 'Reading faint atmospheres across distant star systems.',
    image: '/assets/mission-exoplanet.webp',
    distance: '40 – 320 ly',
    launchYear: '2027',
    status: 'SPECTRAL SURVEY',
    instrument: 'NIR Échelle Array',
    summary:
      'Transit spectroscopy filters starlight passing through alien planetary rims to detect water vapor, methane, cloud heights, and thermal day-night winds.',
    objectives: [
      'Characterize 60 temperate super-Earths orbiting nearby M-dwarf stars.',
      'Isolate atmospheric biosignature ratios from host-star activity noise.',
      'Construct 3D temperature phase curves for tidally locked ocean worlds.',
    ],
  },
  {
    id: 'deepspace',
    number: '04',
    title: 'DEEP SPACE',
    shortTitle: ['DEEP', 'SPACE'],
    tagline: 'Capturing light emitted billions of years before Earth formed.',
    image: '/assets/mission-deepspace.webp',
    distance: '4.2B+ ly',
    launchYear: '2026',
    status: 'DEEP EXPOSURE',
    instrument: 'HEX-19 Mirror Core',
    summary:
      'Ultra-long infrared integrations reveal spiral galaxy assembly, dark-matter gravitational lensing rings, and luminous star-forming nurseries at cosmic noon.',
    objectives: [
      'Resolve molecular gas filaments inside distant spiral arms.',
      'Chart faint dwarf-galaxy halos tracing invisible dark-matter filaments.',
      'Publish uncompressed 32-bit deep-field plates to the open archive.',
    ],
  },
  {
    id: 'earth',
    number: '05',
    title: 'EARTH OBSERVATION',
    shortTitle: ['EARTH', 'OBSERVATION'],
    tagline: 'Turning orbital clarity into living planetary stewardship.',
    image: '/assets/mission-earth.webp',
    distance: '540 km LEO',
    launchYear: '2024',
    status: 'CONTINUOUS PASS',
    instrument: 'Night-Band Radiometer',
    summary:
      'Low-Earth nocturnal radiometry and atmospheric limb scans monitor urban radiance, oceanic currents, polar ice thickness, and air-quality chemistry.',
    objectives: [
      'Track continental night-sky light-pollution drift year over year.',
      'Monitor stratospheric aerosol cooling plumes in near real time.',
      'Cross-calibrate ground observatory seeing conditions globally.',
    ],
  },
];

export const SCIENCE_STEPS: ScienceStep[] = [
  {
    number: '01',
    title: 'OBSERVE',
    description: 'Capture the universe with powerful instruments.',
    discLabel: 'Lunar Crater Relief',
    discImage: '/assets/disc-01-moon.webp',
  },
  {
    number: '02',
    title: 'COLLECT',
    description: 'Gather and process meaningful data.',
    discLabel: 'Emission Nebula Spectrum',
    discImage: '/assets/disc-02-nebula.webp',
  },
  {
    number: '03',
    title: 'ANALYSE',
    description: 'Find patterns, signals and new clues.',
    discLabel: 'Astrometry Grid Map',
    discImage: '/assets/disc-03-grid.webp',
  },
  {
    number: '04',
    title: 'UNDERSTAND',
    description: 'Turn evidence into answers about our universe.',
    discLabel: 'Deep Galaxy Cluster',
    discImage: '/assets/disc-04-cluster.webp',
  },
];
