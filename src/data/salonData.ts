export type ManicureStyle =
  | 'Chrome & Glaze'
  | 'Velvet Cat-Eye'
  | 'Sculptural French'
  | 'Tortoiseshell'
  | 'Sheer Aura';

export type NailShape = 'Almond' | 'Oval' | 'Square' | 'Coffin' | 'Stiletto';
export type NailLength = 'Short' | 'Medium' | 'Long';
export type NailFinish = 'glossy' | 'matte' | 'chrome' | 'velvet' | 'french';

export interface Artist {
  id: string;
  name: string;
  role: string;
  specialty: string;
  experienceYears: number;
  nextAvailable: string;
}

export interface GalleryLook {
  id: string;
  title: string;
  style: ManicureStyle;
  artistId: string;
  artistName: string;
  image?: string;
  svgPreview?: {
    baseHex: string;
    accentHex: string;
    pattern: 'chrome-tip' | 'matcha-glass' | 'botanical-foil';
  };
  shape: NailShape;
  length: NailLength;
  finish: NailFinish;
  shadeHex: string;
  shadeName: string;
  durationMin: number;
  price: number;
  serviceId: string;
  notes: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  category: string;
  durationMin: number;
  price: number;
  pointsEarned: number;
  description: string;
}

export interface AddOnItem {
  id: string;
  name: string;
  durationMin: number;
  price: number;
}

export interface LoyaltyReward {
  id: string;
  title: string;
  pointsCost: number;
  discountAmount: number;
  description: string;
  code: string;
}

export interface SeasonalAlertChannel {
  id: string;
  title: string;
  description: string;
  promoCode?: string;
  discountPercent?: number;
  enabled: boolean;
}

export interface PushNotificationItem {
  id: string;
  title: string;
  body: string;
  promoCode?: string;
  discountPercent?: number;
  timestamp: string;
  read: boolean;
}

export interface ClientReview {
  id: string;
  clientName: string;
  serviceName: string;
  artistName: string;
  rating: number;
  visitDate: string;
  comment: string;
  photoUrl: string;
  verified: boolean;
  helpfulCount: number;
}

export interface ShadeOption {
  id: string;
  name: string;
  hex: string;
  family: string;
}

export const HERO_IMAGE = '/src/assets/images/hero_nail_atelier_1796316624870.jpg';

export const ARTISTS: Artist[] = [
  {
    id: 'sora-lin',
    name: 'Sora Lin',
    role: 'Creative Director',
    specialty: 'Chrome & Glaze',
    experienceYears: 9,
    nextAvailable: 'Today · 2:30 PM',
  },
  {
    id: 'camille-laurent',
    name: 'Camille Laurent',
    role: 'Master Nail Architect',
    specialty: 'Sculptural French',
    experienceYears: 7,
    nextAvailable: 'Tomorrow · 11:00 AM',
  },
  {
    id: 'maya-ortiz',
    name: 'Maya Ortiz',
    role: 'Senior Colorist',
    specialty: 'Velvet Cat-Eye',
    experienceYears: 6,
    nextAvailable: 'Today · 4:15 PM',
  },
  {
    id: 'elena-vance',
    name: 'Elena Vance',
    role: 'Lead Gel-X Specialist',
    specialty: 'Tortoiseshell & 3D',
    experienceYears: 8,
    nextAvailable: 'Tomorrow · 1:45 PM',
  },
];

export const SHADE_PALETTE: ShadeOption[] = [
  { id: 'pearl-milk', name: 'Opal Milk', hex: '#F3E9E2', family: 'Sheer Neutral' },
  { id: 'rose-quartz', name: 'Rose Quartz Aura', hex: '#E6B8BE', family: 'Sheer Blush' },
  { id: 'ballet-silk', name: 'Ballet Silk', hex: '#E8CFC8', family: 'Neutral' },
  { id: 'claret-wine', name: 'Oxblood Claret', hex: '#7A2E3A', family: 'Deep Red' },
  { id: 'espresso-velvet', name: 'Espresso Velvet', hex: '#432B24', family: 'Rich Brown' },
  { id: 'amber-honey', name: 'Amber Tortoise', hex: '#9E5322', family: 'Warm Earth' },
  { id: 'matcha-mist', name: 'Matcha Mist', hex: '#889B81', family: 'Botanical' },
  { id: 'midnight-fig', name: 'Midnight Fig', hex: '#34232E', family: 'Plum' },
  { id: 'champagne-sand', name: 'Champagne Sand', hex: '#D8C2A8', family: 'Warm Metallic' },
  { id: 'obsidian-ink', name: 'Obsidian Ink', hex: '#1E1B1A', family: 'Monochrome' },
];

export const GALLERY_LOOKS: GalleryLook[] = [
  {
    id: 'look-pearl-chrome',
    title: 'Iridescent Pearl Glaze',
    style: 'Chrome & Glaze',
    artistId: 'sora-lin',
    artistName: 'Sora Lin',
    image: '/src/assets/images/manicure_chrome_pearl_1796316624810.jpg',
    shape: 'Almond',
    length: 'Medium',
    finish: 'chrome',
    shadeHex: '#EED9DF',
    shadeName: 'Opal Milk + Pearl Chrome',
    durationMin: 65,
    price: 105,
    serviceId: 'japanese-gel',
    notes: 'Japanese soft builder base topped with ultra-fine Japanese pearl mirror dust and glass seal.',
  },
  {
    id: 'look-espresso-velvet',
    title: 'Espresso Magnetic Velvet',
    style: 'Velvet Cat-Eye',
    artistId: 'maya-ortiz',
    artistName: 'Maya Ortiz',
    image: '/src/assets/images/manicure_velvet_espresso_1796316626638.jpg',
    shape: 'Oval',
    length: 'Medium',
    finish: 'velvet',
    shadeHex: '#432B24',
    shadeName: 'Espresso Velvet',
    durationMin: 70,
    price: 110,
    serviceId: 'velvet-cateye',
    notes: 'Dual-pole magnetic shimmer sculpted over deep cacao gel for three-dimensional silk light shift.',
  },
  {
    id: 'look-sculptural-french',
    title: 'Dewdrop Micro-French',
    style: 'Sculptural French',
    artistId: 'camille-laurent',
    artistName: 'Camille Laurent',
    image: '/src/assets/images/manicure_sculptural_french_1796316625746.jpg',
    shape: 'Almond',
    length: 'Medium',
    finish: 'french',
    shadeHex: '#E8CFC8',
    shadeName: 'Ballet Silk + Crisp White Tip',
    durationMin: 80,
    price: 130,
    serviceId: 'sculptural-art',
    notes: 'Hand-drawn 0.5mm hairline French tip layered beneath sculpted clear hard-gel water droplets.',
  },
  {
    id: 'look-tortoise-amber',
    title: 'Amber Tortoise & Gold Leaf',
    style: 'Tortoiseshell',
    artistId: 'elena-vance',
    artistName: 'Elena Vance',
    image: '/src/assets/images/manicure_tortoise_amber_1796316625510.jpg',
    shape: 'Square',
    length: 'Short',
    finish: 'glossy',
    shadeHex: '#9E5322',
    shadeName: 'Amber Tortoise',
    durationMin: 75,
    price: 120,
    serviceId: 'sculptural-art',
    notes: 'Translucent syrup-gel layering in burnt sienna and espresso with 24k gold foil flecks.',
  },
  {
    id: 'look-rose-quartz',
    title: 'Rose Quartz Aura Glass',
    style: 'Sheer Aura',
    artistId: 'maya-ortiz',
    artistName: 'Maya Ortiz',
    image: '/src/assets/images/manicure_rose_quartz_1796316626061.jpg',
    shape: 'Square',
    length: 'Short',
    finish: 'glossy',
    shadeHex: '#E6B8BE',
    shadeName: 'Rose Quartz Aura',
    durationMin: 60,
    price: 95,
    serviceId: 'japanese-gel',
    notes: 'Airbrushed center blush aura suspended between milky translucent Japanese builder coats.',
  },
  {
    id: 'look-obsidian-tip',
    title: 'Obsidian Chrome Edge',
    style: 'Sculptural French',
    artistId: 'camille-laurent',
    artistName: 'Camille Laurent',
    svgPreview: {
      baseHex: '#EFE6DE',
      accentHex: '#1E1B1A',
      pattern: 'chrome-tip',
    },
    shape: 'Coffin',
    length: 'Long',
    finish: 'french',
    shadeHex: '#1E1B1A',
    shadeName: 'Obsidian Ink Tip',
    durationMin: 75,
    price: 125,
    serviceId: 'gel-x',
    notes: 'Sculpted medium-long Gel-X foundation finished with metallic charcoal micro-tips.',
  },
  {
    id: 'look-matcha-glass',
    title: 'Matcha Syrup Glaze',
    style: 'Chrome & Glaze',
    artistId: 'sora-lin',
    artistName: 'Sora Lin',
    svgPreview: {
      baseHex: '#889B81',
      accentHex: '#DCE5D6',
      pattern: 'matcha-glass',
    },
    shape: 'Oval',
    length: 'Short',
    finish: 'chrome',
    shadeHex: '#889B81',
    shadeName: 'Matcha Mist',
    durationMin: 65,
    price: 105,
    serviceId: 'japanese-gel',
    notes: 'Translucent celadon green syrup gel dusted with warm champagne chrome sheen.',
  },
  {
    id: 'look-claret-velvet',
    title: 'Claret Velvet Silk',
    style: 'Velvet Cat-Eye',
    artistId: 'elena-vance',
    artistName: 'Elena Vance',
    svgPreview: {
      baseHex: '#7A2E3A',
      accentHex: '#D8A2AB',
      pattern: 'botanical-foil',
    },
    shape: 'Almond',
    length: 'Long',
    finish: 'velvet',
    shadeHex: '#7A2E3A',
    shadeName: 'Oxblood Claret',
    durationMin: 75,
    price: 115,
    serviceId: 'velvet-cateye',
    notes: 'Deep burgundy magnetic velvet base with subtle rose-gold rim framing.',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'japanese-gel',
    name: 'Signature Japanese Builder Manicure',
    category: 'Structured Care',
    durationMin: 60,
    price: 85,
    pointsEarned: 120,
    description: 'Precision dry cuticle care, custom structured soft-gel overlay, and single-shade gloss.',
  },
  {
    id: 'velvet-cateye',
    name: 'Velvet Cat-Eye Magnetic Set',
    category: 'Specialty Finish',
    durationMin: 70,
    price: 105,
    pointsEarned: 150,
    description: 'Japanese builder base paired with hand-sculpted magnetic velvet shimmer across all ten nails.',
  },
  {
    id: 'gel-x',
    name: 'Sculpted Gel-X Extensions',
    category: 'Extensions',
    durationMin: 85,
    price: 125,
    pointsEarned: 180,
    description: 'Featherweight full-cover soft gel extensions custom-shaped to Almond, Coffin, or Stiletto.',
  },
  {
    id: 'sculptural-art',
    name: 'Bespoke 3D & Editorial Nail Art',
    category: 'Atelier Artistry',
    durationMin: 90,
    price: 140,
    pointsEarned: 210,
    description: 'Custom hand-painted tortoiseshell, micro-French, aura blending, and raised 3D gel sculpture.',
  },
  {
    id: 'botanical-pedicure',
    name: 'Warm Limestone Spa Pedicure',
    category: 'Restorative Pedicure',
    durationMin: 65,
    price: 95,
    pointsEarned: 135,
    description: 'Mineral soak, callus refinement, heated stone massage, and high-gloss gel color.',
  },
];

export const ADD_ONS: AddOnItem[] = [
  { id: 'chrome-glaze', name: 'Pearl Chrome Glaze Overlay', durationMin: 15, price: 18 },
  { id: 'gel-removal', name: 'Gentle Gel Soak-Off Removal', durationMin: 20, price: 20 },
  { id: 'paraffin-ritual', name: 'Warm Botanical Paraffin Ritual', durationMin: 15, price: 25 },
  { id: 'nail-repair', name: 'Silk Fiberglass Nail Repair (per nail)', durationMin: 10, price: 12 },
];

export const LOYALTY_REWARDS: LoyaltyReward[] = [
  {
    id: 'reward-chrome',
    title: 'Complimentary Pearl Chrome Glaze',
    pointsCost: 250,
    discountAmount: 18,
    code: 'RARECHROME',
    description: 'Add mirror pearl or champagne chrome finish to any manicure set.',
  },
  {
    id: 'reward-elixir',
    title: 'Travel Botanical Cuticle Elixir',
    pointsCost: 400,
    discountAmount: 22,
    code: 'RAREELIXIR',
    description: 'Cold-pressed camellia & jojoba rollerball prepared in-atelier.',
  },
  {
    id: 'reward-gelx',
    title: '$25 Off Sculpted Gel-X or 3D Art',
    pointsCost: 650,
    discountAmount: 25,
    code: 'RAREATELIER25',
    description: 'Redeem directly toward any Gel-X extension or bespoke nail art booking.',
  },
  {
    id: 'reward-signature',
    title: 'Complimentary Signature Manicure',
    pointsCost: 1200,
    discountAmount: 85,
    code: 'RAREFULL85',
    description: 'Full 60-minute Signature Japanese Builder Manicure on the house.',
  },
];

export const INITIAL_ALERT_CHANNELS: SeasonalAlertChannel[] = [
  {
    id: 'winter-solstice',
    title: 'Winter Solstice Seasonal Drops',
    description: '20% off Chrome & Velvet Cat-Eye sets during seasonal shade launches.',
    promoCode: 'WINTER20',
    discountPercent: 20,
    enabled: true,
  },
  {
    id: 'last-minute',
    title: 'Same-Day Atelier Openings',
    description: 'Priority alerts when Sora or Camille has a same-day slot open.',
    promoCode: 'ATELIER15',
    discountPercent: 15,
    enabled: true,
  },
  {
    id: 'birthday-treat',
    title: 'Birthday Month Complimentary Art',
    description: 'Receive a seasonal voucher for complimentary 3D accent nails.',
    promoCode: 'BDAYART',
    discountPercent: 15,
    enabled: false,
  },
];

export const INITIAL_NOTIFICATIONS: PushNotificationItem[] = [
  {
    id: 'notif-winter-20',
    title: 'Winter Solstice Glaze Offer · 20% Off',
    body: 'Book any Pearl Chrome or Velvet Cat-Eye manicure this week with code WINTER20.',
    promoCode: 'WINTER20',
    discountPercent: 20,
    timestamp: '2 hours ago',
    read: false,
  },
  {
    id: 'notif-opening-sora',
    title: 'Today at 2:30 PM with Sora Lin opened',
    body: 'One afternoon slot just released at the SoHo Atelier. Tap to claim with 15% off.',
    promoCode: 'ATELIER15',
    discountPercent: 15,
    timestamp: 'Yesterday',
    read: true,
  },
];

export const INITIAL_REVIEWS: ClientReview[] = [
  {
    id: 'rev-1',
    clientName: 'Claire Beaulieu',
    serviceName: 'Signature Japanese Builder Manicure',
    artistName: 'Sora Lin',
    rating: 5,
    visitDate: 'Nov 28, 2026',
    comment:
      'Three weeks later and zero lifting near the cuticles. Sora matched the pearl glaze to my ring tone and the dry manicure felt completely gentle.',
    photoUrl: '/src/assets/images/manicure_chrome_pearl_1796316624810.jpg',
    verified: true,
    helpfulCount: 19,
  },
  {
    id: 'rev-2',
    clientName: 'Nadia Al-Mansoor',
    serviceName: 'Velvet Cat-Eye Magnetic Set',
    artistName: 'Maya Ortiz',
    rating: 5,
    visitDate: 'Nov 24, 2026',
    comment:
      'Used the Virtual Try-On tool before arriving so I already knew espresso velvet oval would suit my skin tone. In person the magnetic depth is unreal.',
    photoUrl: '/src/assets/images/manicure_velvet_espresso_1796316626638.jpg',
    verified: true,
    helpfulCount: 14,
  },
  {
    id: 'rev-3',
    clientName: 'Hannah Sato',
    serviceName: 'Bespoke 3D & Editorial Nail Art',
    artistName: 'Camille Laurent',
    rating: 5,
    visitDate: 'Nov 19, 2026',
    comment:
      'Booked for my engagement dinner. Camille painted the thinnest micro-French tip I have ever seen and placed sculptural dewdrops without adding bulk.',
    photoUrl: '/src/assets/images/manicure_sculptural_french_1796316625746.jpg',
    verified: true,
    helpfulCount: 27,
  },
  {
    id: 'rev-4',
    clientName: 'Tessa Lindqvist',
    serviceName: 'Bespoke 3D & Editorial Nail Art',
    artistName: 'Elena Vance',
    rating: 5,
    visitDate: 'Nov 14, 2026',
    comment:
      'Short square tortoiseshell with tiny gold-leaf flecks. Redeemed my 250-point Rare Club perk at checkout and got a warm paraffin treatment too.',
    photoUrl: '/src/assets/images/manicure_tortoise_amber_1796316625510.jpg',
    verified: true,
    helpfulCount: 11,
  },
];

export const AVAILABLE_TIME_SLOTS = [
  '10:00 AM',
  '11:15 AM',
  '12:30 PM',
  '2:30 PM',
  '4:00 PM',
  '5:30 PM',
  '6:45 PM',
];
