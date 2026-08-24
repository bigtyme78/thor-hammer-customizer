export const HAMMER_SERIES = {
  name: "VALKYRIE'S OATH",
  tagline: "Forged for legends. Built with precision. Yours to create.",
  weight: "5.2 lbs",
  length: "26.7 in",
  material: "Multi-Filament",
  assembly: "Multi-Part",
  basePrice: 189.99,
  printTime: "48h 30m",
  printer: "Bambu Lab X1-Carbon",
  shipping: "7-10 Days (Free U.S. Shipping)"
};

export const FILAMENT_COLORS = {
  primary: [
    { id: 'matte-black', name: 'Matte Black', hex: '#18191c' },
    { id: 'gunmetal', name: 'Gunmetal Steel', hex: '#343842' },
    { id: 'obsidian', name: 'Obsidian Grey', hex: '#525866' },
    { id: 'cobalt', name: 'Deep Cobalt', hex: '#1c3482' },
    { id: 'violet', name: 'Royal Purple', hex: '#631c82' },
    { id: 'crimson', name: 'Crimson Red', hex: '#a61c1c' },
    { id: 'gold-primary', name: 'Silk Gold', hex: '#d4af37' }
  ],
  secondary: [
    { id: 'silk-gold', name: 'Silk Gold', hex: '#d4af37' },
    { id: 'bronze', name: 'Ancient Bronze', hex: '#966d32' },
    { id: 'copper', name: 'Raw Copper', hex: '#b85d28' },
    { id: 'ruby', name: 'Ruby Pink', hex: '#b8286a' },
    { id: 'violet-sec', name: 'Amethyst Violet', hex: '#8428b8' },
    { id: 'emerald', name: 'Emerald Green', hex: '#1ba358' },
    { id: 'cyan-sec', name: 'Cyan Silk', hex: '#1b9ba3' }
  ],
  accent: [
    { id: 'neon-cyan', name: 'Neon Cyan (LED)', hex: '#00f0ff' },
    { id: 'neon-green', name: 'Neon Green (LED)', hex: '#39ff14' },
    { id: 'electric-blue', name: 'Electric Blue (LED)', hex: '#0066ff' },
    { id: 'violet-glow', name: 'Arcane Purple (LED)', hex: '#a100ff' },
    { id: 'neon-magenta', name: 'Plasma Pink (LED)', hex: '#ff00a0' },
    { id: 'frost-white', name: 'Frost White (LED)', hex: '#e6ffff' },
    { id: 'solar-yellow', name: 'Solar Yellow (LED)', hex: '#ffea00' }
  ]
};

export const CONVERTED_3D_PARTS = [
  { 
    id: 'chief-wahoo-alt1', 
    name: 'Chief Wahoo Alt 1 (3D)', 
    icon: '🔥', 
    glbUrl: '/models/converted/chief-wahoo-alt1.glb', 
    type: 'logo',
    price: 20
  },
  { 
    id: 'us-army-new', 
    name: 'US Army Emblem (3D)', 
    icon: '🎖️', 
    glbUrl: '/models/converted/us-army-new.glb', 
    type: 'logo',
    price: 20
  },
  { 
    id: 'dodgers-hammer', 
    name: 'LA Dodgers Custom Hammer (3D)', 
    icon: '⚾', 
    glbUrl: '/models/converted/hammer-la-dodgers-alt.glb', 
    type: 'full-hammer',
    price: 35
  },
  { 
    id: 'chief-wahoo', 
    name: 'Chief Wahoo Alt (3D)', 
    icon: '🏆', 
    glbUrl: '/models/converted/chief-wahoo-alt.glb', 
    type: 'logo',
    price: 20
  },
  { 
    id: 'diamondbacks', 
    name: 'Diamondbacks Alt (3D)', 
    icon: '🐍', 
    glbUrl: '/models/converted/logo-diamondbacks-alt.glb', 
    type: 'logo',
    price: 20
  },
  { 
    id: 'athletics-elephant', 
    name: 'Oakland A\'s Elephant (3D)', 
    icon: '🐘', 
    glbUrl: '/models/converted/logo-oakland-athletics-elephant.glb', 
    type: 'logo',
    price: 20
  },
  { 
    id: 'red-sox', 
    name: 'Red Sox City Connect (3D)', 
    icon: '🧦', 
    glbUrl: '/models/converted/logo-red-sox-city-connect.glb', 
    type: 'logo',
    price: 20
  }
];

export const NORSE_EMBLEMS = [
  { id: 'yggdrasil', name: 'Tree of Life (Yggdrasil)', icon: '🌳', svgType: 'yggdrasil' },
  { id: 'valkyrie', name: 'Valkyrie Wings', icon: '🪶', svgType: 'valkyrie' },
  { id: 'chaos-star', name: 'Runic Compass', icon: '✵', svgType: 'chaos-star' },
  { id: 'vegvisir', name: 'Vegvisir Wayfinder', icon: '🧭', svgType: 'vegvisir' },
  { id: 'triquetra-emblem', name: 'Trinity Knot', icon: '🌀', svgType: 'triquetra' },
  { id: 'ravens-emblem', name: 'Odin Ravens', icon: '🦅', svgType: 'ravens' },
  { id: 'tree-variant', name: 'Celtic Oak', icon: '🌿', svgType: 'tree-variant' },
  { id: 'norse-knot', name: 'Norse Cross Knot', icon: '⚔️', svgType: 'norse-knot' }
];

export const EMBLEMS = [...CONVERTED_3D_PARTS, ...NORSE_EMBLEMS];

export const TEAMS = [
  { id: 'none', name: 'Custom (No Team Theme)', image: null, price: 0 },
  { id: '49ers', name: 'San Francisco 49ers', image: '/images/teams/49ers.webp', price: 30 },
  { id: 'Bears', name: 'Chicago Bears', image: '/images/teams/Bears.webp', price: 30 },
  { id: 'Bengals', name: 'Cincinnati Bengals', image: '/images/teams/Bengals.webp', price: 30 },
  { id: 'Bills', name: 'Buffalo Bills', image: '/images/teams/Bills.webp', price: 30 },
  { id: 'Broncos', name: 'Denver Broncos', image: '/images/teams/Broncos.webp', price: 30 }
];

export const SIZES = [
  { id: 'clicker', name: 'Clicker (25% Movie Size)', scale: 0.25, price: 10, desc: 'Fidget/Clicker model' },
  { id: 'mini', name: 'Miniature (50% Movie Size)', scale: 0.5, price: 20, desc: 'Desk display size' },
  { id: 'standard', name: 'Standard (75% Movie Size)', scale: 0.75, price: 35, desc: 'Ideal display size' },
  { id: 'colossal', name: 'Colossal (100% Movie Size)', scale: 1.0, price: 60, desc: 'Screen-accurate film replica' }
];

export const HEADS = [
  { id: 'classic', name: 'Classic Mjolnir', desc: 'The traditional Norse design with standard bevels.', price: 0 }
];

export const MATERIALS = [
  { id: 'pla', name: 'PLA (Standard)', color: '#18191c', roughness: 0.4, metalness: 0.9, price: 0 },
  { id: 'petg', name: 'PETG (Durable)', color: '#343842', roughness: 0.35, metalness: 0.85, price: 5 },
  { id: 'abs', name: 'ABS (High Strength)', color: '#525866', roughness: 0.3, metalness: 0.8, price: 10 }
];

export const PART_COLORS = [
  { name: 'Steel Silver', hex: '#686f7c' },
  { name: 'Odin Gold', hex: '#d4af37' },
  { name: 'Damascus Dark', hex: '#3c3f47' },
  { name: 'Helheim Obsidian', hex: '#111215' },
  { name: 'Ragnarok Red', hex: '#b32424' },
  { name: 'Asgardian Blue', hex: '#1c4a9c' },
  { name: 'Leather Brown', hex: '#5c4033' }
];

export const ENGRAVINGS = [
  { id: 'none', name: 'No Engraving', icon: '⚡', price: 0 },
  { id: 'triquetra', name: 'Triquetra Knot', icon: '🌀', price: 10 },
  { id: 'ravens', name: 'Huginn & Muninn', icon: '🦅', price: 15 },
  { id: 'custom-text', name: 'Custom Rune Text', icon: '✍️', price: 15 },
  { id: 'custom-logo', name: 'Custom Logo (STL/PNG)', icon: 'framed', price: 20 }
];

export const HANDLES = [
  { id: 'leather', name: 'Brown Leather Wrap', color: '#5c4033', price: 0 },
  { id: 'dark-leather', name: 'Helheim Dark Leather', color: '#1a110e', price: 5 },
  { id: 'gold-wire', name: 'Gold Filigree Wire', color: '#d4af37', price: 15 },
  { id: 'engraved-wood', name: 'Yggdrasil Oak Wood', color: '#3d2314', price: 10 }
];

export const POMMELS = [
  { id: 'standard', name: 'Classic D-Ring cap', price: 0 },
  { id: 'strap', name: 'Leather Loop Strap', price: 5 },
  { id: 'spike', name: 'Asgardian Battle Spike', price: 10 }
];

export const GLOWS = [
  { id: 'none', name: 'No Glow', color: null, price: 0 },
  { id: 'blue', name: 'Thunder Bolt Blue', color: '#00f0ff', price: 10 },
  { id: 'gold', name: 'Odin Force Gold', color: '#ffcc00', price: 15 },
  { id: 'red', name: 'Ragnarok Red', color: '#ff3333', price: 10 }
];
