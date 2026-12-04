export type PageRoute =
  | 'home'
  | 'portfolio'
  | 'estimator'
  | 'materials'
  | 'tracker'
  | 'locations';

export type RoomCategory =
  | 'All'
  | 'Living Room'
  | 'Bedroom'
  | 'Dining'
  | 'TV & Wall Units'
  | 'Wardrobes'
  | 'Polishing & Restoration'
  | 'Office & Trade';

export type WoodSpeciesId = 'sheesham' | 'burma-teak' | 'bwr-veneer';

export interface BusinessFacts {
  name: string;
  contactPerson: string;
  primaryPhone: string;
  primaryPhoneRaw: string;
  secondaryPhone: string;
  whatsappUrl: string;
  address: string;
  workshopZone: string;
  hours: string;
  justdialEstYear: number;
  justdialReviewsCount: number;
  justdialRating: string;
  justdialPhotoCount: number;
  indiamartYears: number;
  tradeIndiaEstYear: number;
}

export const BUSINESS_FACTS: BusinessFacts = {
  name: "Shreeji's Wood",
  contactPerson: 'Ramesh Patel',
  primaryPhone: '+91 99677 01992',
  primaryPhoneRaw: '919967701992',
  secondaryPhone: '+91 77700 05157',
  whatsappUrl: 'https://wa.me/919967701992',
  address:
    'H. No. 580/7, First Floor, Al Nasir Apartment, Opp. Ex MLA Rasheed Tahir Bldg, Dargah Rd, Bhiwandi, Maharashtra 421302',
  workshopZone: 'Kasheli & Dargah Rd, Bhiwandi, Thane',
  hours: 'Mon – Sun, 10:00 AM – 8:00 PM',
  justdialEstYear: 2000,
  justdialReviewsCount: 145,
  justdialRating: '4.0',
  justdialPhotoCount: 133,
  indiamartYears: 10,
  tradeIndiaEstYear: 2010,
};

export const IMAGES = {
  heroLiving: '/src/assets/images/hero_bhiwandi_living_1796300643796.jpg',
  workshopJoinery: '/src/assets/images/craft_workshop_joinery_1796300646134.jpg',
  sheeshamBed: '/src/assets/images/furniture_sheesham_bed_1796300643527.jpg',
  teakDining: '/src/assets/images/furniture_teak_dining_1796300646074.jpg',
  tvWardrobe: '/src/assets/images/furniture_tv_wardrobe_1796300645102.jpg',
  polishingTable: '/src/assets/images/polishing_restoration_table_1796300644281.jpg',
} as const;

export interface FinishSwatch {
  id: string;
  label: string;
  species: string;
  hex: string;
  grainHex: string;
  priceRange: string;
  leadTime: string;
  filterCss: string;
}

export interface SignaturePiece {
  id: string;
  title: string;
  category: string;
  estimatorCategoryId: string;
  dimensions: string;
  image: string;
  alt: string;
  materialNote: string;
  swatches: FinishSwatch[];
}

export const SIGNATURE_PIECES: SignaturePiece[] = [
  {
    id: 'kasheli-sofa',
    title: 'Kasheli Solid-Frame Three-Seater Sofa',
    category: 'Living Room',
    estimatorCategoryId: 'sofa',
    dimensions: '7 ft × 3 ft · High-density foam + linen',
    image: IMAGES.heroLiving,
    alt: 'Handcrafted solid wood three-seater sofa with unbleached linen cushions in a sunlit Indian living room',
    materialNote: 'Kiln-seasoned solid timber rails, hand-fitted mortise joinery, removable covers.',
    swatches: [
      {
        id: 'natural-teak',
        label: 'Natural Burma Teak',
        species: 'Solid Indian / Burma Teak',
        hex: '#9F6636',
        grainHex: '#6F421E',
        priceRange: '₹58,000 – ₹78,000',
        leadTime: '21 – 25 days',
        filterCss: 'contrast(1.02) saturate(1.02)',
      },
      {
        id: 'honey-sheesham',
        label: 'Honey Sheesham',
        species: 'Seasoned Solid Sheesham',
        hex: '#B8783C',
        grainHex: '#824E1E',
        priceRange: '₹44,000 – ₹62,000',
        leadTime: '18 – 22 days',
        filterCss: 'sepia(0.14) saturate(1.16) brightness(1.03)',
      },
      {
        id: 'smoked-walnut',
        label: 'Smoked Walnut Polish',
        species: 'Solid Teak · Dark Walnut Oil',
        hex: '#593A26',
        grainHex: '#372114',
        priceRange: '₹62,000 – ₹84,000',
        leadTime: '22 – 26 days',
        filterCss: 'contrast(1.12) brightness(0.88) saturate(0.92)',
      },
    ],
  },
  {
    id: 'slatted-king-bed',
    title: 'Slatted Headboard King Storage Bed',
    category: 'Bedroom',
    estimatorCategoryId: 'bed',
    dimensions: '6.5 ft × 6 ft · Hydraulic or box storage',
    image: IMAGES.sheeshamBed,
    alt: 'Solid Sheesham wood king-size double bed with vertical slatted headboard in a calm limewashed bedroom',
    materialNote: 'Zero particle board. Solid timber outer frame with 18mm BWR marine-grade ply base.',
    swatches: [
      {
        id: 'honey-sheesham',
        label: 'Natural Honey Sheesham',
        species: 'Seasoned Solid Sheesham',
        hex: '#AE6F37',
        grainHex: '#7A471D',
        priceRange: '₹45,000 – ₹68,000',
        leadTime: '18 – 22 days',
        filterCss: 'contrast(1.02) saturate(1.04)',
      },
      {
        id: 'raw-teak',
        label: 'Oiled Indian Teak',
        species: 'Solid Indian Teak',
        hex: '#925B2E',
        grainHex: '#633A19',
        priceRange: '₹64,000 – ₹92,000',
        leadTime: '21 – 28 days',
        filterCss: 'sepia(0.12) contrast(1.06) brightness(0.96)',
      },
      {
        id: 'matte-espresso',
        label: 'Matte Teak Espresso',
        species: 'Solid Sheesham · Matte Melamine',
        hex: '#4E3423',
        grainHex: '#2F1D13',
        priceRange: '₹49,000 – ₹74,000',
        leadTime: '20 – 24 days',
        filterCss: 'contrast(1.14) brightness(0.85) saturate(0.86)',
      },
    ],
  },
  {
    id: 'cane-dining-six',
    title: 'Chamfered Six-Seater Teak & Cane Dining',
    category: 'Dining',
    estimatorCategoryId: 'dining',
    dimensions: '6 ft × 3.5 ft · 6 hand-woven cane chairs',
    image: IMAGES.teakDining,
    alt: 'Handcrafted solid Indian teak six-seater dining table with cane-back wooden chairs in sunlit dining room',
    materialNote: 'Full 1.5-inch plank top sealed against heat rings and Maharashtra monsoon humidity.',
    swatches: [
      {
        id: 'golden-teak',
        label: 'Golden Satin Teak',
        species: 'Solid Burma / CP Teak',
        hex: '#B0743A',
        grainHex: '#7C4B1D',
        priceRange: '₹62,000 – ₹88,000',
        leadTime: '21 – 26 days',
        filterCss: 'contrast(1.02) saturate(1.05)',
      },
      {
        id: 'warm-sheesham',
        label: 'Warm Sheesham',
        species: 'Seasoned Solid Sheesham',
        hex: '#9C5E2E',
        grainHex: '#693B19',
        priceRange: '₹48,000 – ₹69,000',
        leadTime: '18 – 22 days',
        filterCss: 'sepia(0.16) saturate(1.12) brightness(0.97)',
      },
      {
        id: 'deep-mahogany',
        label: 'Deep Heritage Polish',
        species: 'Solid Teak · Hand-Rubbed PU',
        hex: '#5D3520',
        grainHex: '#3A1E10',
        priceRange: '₹68,000 – ₹94,000',
        leadTime: '24 – 28 days',
        filterCss: 'contrast(1.12) brightness(0.87) saturate(0.94)',
      },
    ],
  },
];

export interface CraftChapter {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  workshopFact: string;
  image: string;
  alt: string;
}

export const CRAFT_CHAPTERS: CraftChapter[] = [
  {
    index: '01',
    title: 'Honest timber, inspected before the first cut.',
    subtitle: 'Seasoned Sheesham & CP/Burma Teak',
    description:
      'In the Bhiwandi cluster, buyers worry about engineered board hidden beneath veneer. We show you the raw planks at our Kasheli workshop before milling—disclosing exact wood species and moisture level in writing.',
    workshopFact: 'Moisture checked below 12% to prevent monsoon warping.',
    image: IMAGES.workshopJoinery,
    alt: 'Master carpenter hands checking solid wood beams and chisels on a timber workbench',
  },
  {
    index: '02',
    title: 'Measured to your walls, lifts, and doorways.',
    subtitle: 'Free Doorstep Measurement Across MMR',
    description:
      'Every apartment in Thane, Kalyan, or Bhiwandi has its own pillar offsets, skirting depth, and staircase clearance. We measure your room free of cost before drafting dimensions—no awkward delivery-day surprises.',
    workshopFact: 'Includes lift-clearance & floor-level delivery audit.',
    image: IMAGES.tvWardrobe,
    alt: 'Custom floor-to-ceiling handcrafted solid wood TV console and louvered cabinetry fitted to apartment wall',
  },
  {
    index: '03',
    title: 'Mortise-and-tenon joinery built to outlast trends.',
    subtitle: 'Zero Staples, Zero Hollow Frames',
    description:
      'We cut interlocking mortise-and-tenon joints secured with hardwood dowels rather than relying on cheap nail guns and MDF blocks. That is why we back every solid-wood frame with a written 5-year structural warranty.',
    workshopFact: 'Hand-fitted joints inspected by Ramesh Patel before assembly.',
    image: IMAGES.sheeshamBed,
    alt: 'Solid Sheesham wood double bed showing structural slatted headboard joinery',
  },
  {
    index: '04',
    title: 'Hand-rubbed polish—our signature since 2000.',
    subtitle: 'Multi-Stage Sanding, Sealer & Satin Oil/Melamine',
    description:
      'Our workshop began with specialist furniture polishing services in 2000. Every tabletop and armrest goes through 4 grit stages, pore filling, and hand-rubbed coats so the grain glows warm without looking plastic.',
    workshopFact: 'Resistant to coastal humidity, tea rings, and daily family wear.',
    image: IMAGES.polishingTable,
    alt: 'Artisan hand-rubbing natural oil polish onto a solid Burma teak tabletop',
  },
  {
    index: '05',
    title: 'Delivered, installed, and cared for years later.',
    subtitle: 'White-Glove Installation & Annual Re-Polishing',
    description:
      'Our own crew delivers and levels your furniture in Bhiwandi, Thane, Kalyan, Mira Road, and Mumbai suburbs—leaving you with a written warranty card, monsoon care sheet, and direct WhatsApp access for future re-polishing.',
    workshopFact: 'Post-installation milestone photos & direct workshop support.',
    image: IMAGES.heroLiving,
    alt: 'Completed handcrafted teak living room sofa and coffee table installed in a sunlit Indian home',
  },
];

export interface PortfolioProject {
  id: string;
  title: string;
  room: Exclude<RoomCategory, 'All'>;
  wood: WoodSpeciesId;
  woodLabel: string;
  location: string;
  budgetRange: string;
  timelineDays: number;
  image: string;
  alt: string;
  isBeforeAfter?: boolean;
  challenge: string;
  solution: string;
  materialDisclosure: string;
  finishSpec: string;
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'kasheli-living-suite',
    title: 'Sunlit Teak 3+1+1 Sofa & Carved Center Table',
    room: 'Living Room',
    wood: 'burma-teak',
    woodLabel: 'Solid Indian Teak',
    location: 'Kasheli, Bhiwandi',
    budgetRange: '₹92,000 – ₹1,15,000',
    timelineDays: 24,
    image: IMAGES.heroLiving,
    alt: 'Solid teak sofa set and carved coffee table installed in a sunlit Kasheli home',
    challenge:
      'The homeowner wanted an heirloom-grade solid teak living set sized to fit a 13 ft bay window without crowding walkway access.',
    solution:
      'Built custom 7 ft three-seater with tapered legs for airy floor sightlines, paired with breathable unbleached linen cushions and a chamfered center table.',
    materialDisclosure: '100% seasoned solid Indian Teak frame · 40-density HR foam · Removable cotton-linen weave.',
    finishSpec: 'Hand-rubbed natural satin melamine',
  },
  {
    id: 'thane-slatted-bedroom',
    title: 'Fluted Sheesham King Bed & Side Tables',
    room: 'Bedroom',
    wood: 'sheesham',
    woodLabel: 'Solid Sheesham',
    location: 'Ghodbunder Rd, Thane',
    budgetRange: '₹58,000 – ₹74,000',
    timelineDays: 20,
    image: IMAGES.sheeshamBed,
    alt: 'Solid Sheesham king-size slatted bed with matching nightstands in Thane bedroom',
    challenge:
      'Previous engineered-wood bed sagged within two monsoons; client demanded verified solid timber and quiet hydraulic storage.',
    solution:
      'Crafted full Sheesham outer rails with center spine support, slatted headboard for airflow, and heavy-duty 125kg gas-lift hydraulics over 18mm BWR ply base.',
    materialDisclosure: 'Solid Sheesham outer frame & headboard · 18mm BWR marine-grade plywood storage base (disclosed).',
    finishSpec: 'Warm honey natural wood oil',
  },
  {
    id: 'kalyan-cane-dining',
    title: 'Six-Seater Teak Plinth Dining & Cane Chairs',
    room: 'Dining',
    wood: 'burma-teak',
    woodLabel: 'Burma / CP Teak',
    location: 'Kalyan West',
    budgetRange: '₹76,000 – ₹96,000',
    timelineDays: 23,
    image: IMAGES.teakDining,
    alt: 'Six-seater solid teak plinth dining table with woven cane chairs in Kalyan home',
    challenge:
      'Needed generous seating for six in a compact dining alcove without heavy corner legs bumping knees.',
    solution:
      'Engineered recessed architectural slab legs with book-matched teak top planks and airy hand-woven natural rattan backrests.',
    materialDisclosure: 'Solid CP Teak top & plinth base · Natural Indonesian cane weave.',
    finishSpec: 'Heat-resistant matte PU sealer',
  },
  {
    id: 'mumbai-louvered-tv-wall',
    title: 'Floor-to-Ceiling Fluted TV Wall & Louvered Storage',
    room: 'TV & Wall Units',
    wood: 'bwr-veneer',
    woodLabel: 'BWR Ply + Teak Veneer & Solid Flutes',
    location: 'Mira Road East',
    budgetRange: '₹1,18,000 – ₹1,45,000',
    timelineDays: 26,
    image: IMAGES.tvWardrobe,
    alt: 'Custom floor-to-ceiling fluted walnut-toned TV wall unit and louvered cabinets',
    challenge:
      'Conceal router cables, stabilizer, and family storage across an 11 ft living wall while keeping equipment ventilated.',
    solution:
      'Built custom slatted solid-wood ventilation louvers above, deep fluted soft-close drawers below, and recessed warm cove channels.',
    materialDisclosure: '18mm IS:710 BWP/BWR plywood carcass + 4mm natural teak veneer + solid wood fluted slats (100% disclosed).',
    finishSpec: 'Smoked walnut matte lacquer',
  },
  {
    id: 'bhiwandi-heirloom-polishing',
    title: '18-Year Teak Dining & Console Full Restoration Polish',
    room: 'Polishing & Restoration',
    wood: 'burma-teak',
    woodLabel: 'Existing Solid Teak',
    location: 'Dargah Rd, Bhiwandi',
    budgetRange: '₹14,500 – ₹22,000',
    timelineDays: 5,
    image: IMAGES.polishingTable,
    alt: 'Artisan hand-polishing a restored heirloom Burma teak tabletop to a deep luminous amber finish',
    isBeforeAfter: true,
    challenge:
      'Water rings, sun-bleached patches, and hairline surface scratches dulled an irreplaceable 2008 family teak dining set.',
    solution:
      'Stripped flaking varnish gently by hand, tight-clamped loose apron joints, grain-filled, and applied 5 coats of hand-rubbed satin oil melamine.',
    materialDisclosure: 'Zero harsh chemical bleaching · Genuine wood sealer + satin melamine + wax buff.',
    finishSpec: 'Hand-rubbed heritage amber satin',
  },
  {
    id: 'kalher-wardrobe-system',
    title: 'Louvered Solid-Frame Master Wardrobe & Loft',
    room: 'Wardrobes',
    wood: 'bwr-veneer',
    woodLabel: 'BWR Marine Ply + Solid Teak Louvers',
    location: 'Kalher, Bhiwandi',
    budgetRange: '₹88,000 – ₹1,18,000',
    timelineDays: 22,
    image: IMAGES.tvWardrobe,
    alt: 'Custom louvered solid wood frame wardrobe with brass pulls',
    challenge:
      'High coastal humidity in Kalher caused musty odor inside sealed laminated wardrobes.',
    solution:
      'Designed breathable teak louver shutters with brass handles, anti-sag full-height hinges, and moisture-sealed BWP inner carcasses.',
    materialDisclosure: '18mm BWP plywood interior · Solid teak shutter frames & louvers · Hettich soft-close hardware.',
    finishSpec: 'Natural matte walnut stain',
  },
  {
    id: 'bhiwandi-office-executive',
    title: 'Textile Office Conference Table & Workstations',
    room: 'Office & Trade',
    wood: 'sheesham',
    woodLabel: 'Solid Sheesham + Powder-Coated Base',
    location: 'Narpoli, Bhiwandi',
    budgetRange: '₹1,35,000 – ₹1,80,000',
    timelineDays: 19,
    image: IMAGES.workshopJoinery,
    alt: 'Handcrafted solid wood joinery detail for commercial office furniture build',
    challenge:
      'A Bhiwandi textile exporter needed a durable 10-seater boardroom table and matching manager desks with GST billing within 3 weeks.',
    solution:
      'Fabricated thick solid Sheesham conference slab with concealed cable grommets and heavy-gauge table bases from our hardware line.',
    materialDisclosure: 'Solid Sheesham top · Commercial-grade steel table bases · Full GST tax invoice.',
    finishSpec: 'High-wear matte PU commercial coat',
  },
  {
    id: 'thane-bed-mattress-combo',
    title: 'Custom Queen Bed, Orthopaedic Mattress & Poufs',
    room: 'Bedroom',
    wood: 'sheesham',
    woodLabel: 'Solid Sheesham',
    location: 'Kasarvadavali, Thane',
    budgetRange: '₹54,000 – ₹70,000',
    timelineDays: 18,
    image: IMAGES.sheeshamBed,
    alt: 'Handcrafted Sheesham queen bed paired with custom cotton bedding and mattress',
    challenge:
      'First-time homeowners wanted matching solid wood bed, firm custom mattress, and cotton cushions from one accountable maker.',
    solution:
      'Delivered complete bedroom package including custom 78×60 Sheesham frame, bonded orthopaedic mattress, and coordinated hand-stitched bolsters.',
    materialDisclosure: 'Solid Sheesham frame · High-resilience bonded foam mattress · Pure cotton upholstery.',
    finishSpec: 'Clear matte satin polish',
  },
];

export interface WoodSpeciesGuide {
  id: WoodSpeciesId;
  name: string;
  subtitle: string;
  density: string;
  monsoonRating: string;
  lifespan: string;
  priceTier: string;
  bestFor: string;
  honestCaveat: string;
  swatchHex: string;
}

export const WOOD_SPECIES_MATRIX: WoodSpeciesGuide[] = [
  {
    id: 'sheesham',
    name: 'Seasoned Sheesham (Indian Rosewood)',
    subtitle: 'Dense, richly grained hardwood for everyday Indian homes',
    density: '780 – 820 kg/m³',
    monsoonRating: 'High (when kiln-seasoned <12%)',
    lifespan: '25 – 40+ years',
    priceTier: 'Balanced (₹₹)',
    bestFor: 'Double beds, sofas, dining tables, center tables, study desks',
    honestCaveat: 'Natural color variation between heartwood and sapwood; needs proper seasoning to avoid seasonal hairline checks.',
    swatchHex: '#A86734',
  },
  {
    id: 'burma-teak',
    name: 'CP / Indian & Burma Teak (Sagwan)',
    subtitle: 'High natural oil content, premier monsoon & termite resistance',
    density: '650 – 720 kg/m³ (oily fiber)',
    monsoonRating: 'Exceptional (coastal MMR gold standard)',
    lifespan: '40 – 60+ years',
    priceTier: 'Heirloom (₹₹₹)',
    bestFor: 'Heirloom sofas, dining sets, main-door consoles, humid coastal apartments',
    honestCaveat: 'Costs 30–45% more than Sheesham; beware sellers quoting "Teak" at Sheesham prices (often young plantation wood).',
    swatchHex: '#8C5324',
  },
  {
    id: 'bwr-veneer',
    name: 'IS:710 BWP / BWR Marine Ply + Natural Veneer',
    subtitle: 'Engineered dimensional stability for large flat wall panels',
    density: 'Uniform cross-laminated sheets',
    monsoonRating: 'Very High (BWP grade resists boiling water)',
    lifespan: '15 – 25 years',
    priceTier: 'Practical Architectural (₹₹)',
    bestFor: 'Floor-to-ceiling TV walls, tall wardrobe carcasses, wide drawer boxes',
    honestCaveat: 'Not solid wood—and we NEVER pass it off as solid wood. Ideal for large flat spans where solid planks would bow.',
    swatchHex: '#6E4C32',
  },
];

export interface CareGuideArticle {
  id: string;
  title: string;
  category: string;
  readTime: string;
  author: string;
  summary: string;
  takeaways: string[];
  body: string[];
}

export const CARE_GUIDES: CareGuideArticle[] = [
  {
    id: 'sheesham-vs-teak',
    title: 'Sheesham vs. Teak: An Honest Guide for Mumbai & Thane Homes',
    category: 'Materials Mastery',
    readTime: '4 min read',
    author: 'Ramesh Patel · Kasheli Workshop',
    summary:
      'How to decide where solid Teak genuinely earns its 35% premium—and where seasoned Sheesham gives you better value.',
    takeaways: [
      'Choose CP/Burma Teak for living room sofas, dining tables, and homes with direct coastal humidity.',
      'Choose kiln-seasoned Sheesham for beds, study desks, and heavy frames where hardness and warm grain shine.',
      'Always ask to inspect the raw unsanded wood before polish is applied—sapwood streaks are easy to hide under dark stain.',
    ],
    body: [
      'Most buyers walk into Bhiwandi showrooms hearing only one word: "Sagwan." Yet genuine matured Teak costs significantly more per cubic foot than Sheesham. When a quote sounds strangely cheap for "pure Burma Teak," the frame is almost always mixed with softwood or low-density plantation timber.',
      'At our Kasheli workshop, we recommend a practical split: invest in seasoned Teak for high-touch, humidity-exposed rooms (sofas, dining tables, balcony-facing consoles), and use dense Rajasthani Sheesham for beds and frames that need rock-solid screw-holding strength.',
      'Before we apply a single coat of sealer, you are welcome to visit the workshop—or receive a daylight WhatsApp video of your raw sanded piece—so you verify every plank with your own eyes.',
    ],
  },
  {
    id: 'engineered-wood-honesty',
    title: 'Engineered Wood: When It Is Genuinely Smart, and When to Say No',
    category: 'Buyer Protection',
    readTime: '3 min read',
    author: 'Workshop Quality Desk',
    summary:
      'Particle board and MDF fail fast in Thane monsoons, while IS:710 BWP plywood is actually superior to solid timber for tall wardrobe walls.',
    takeaways: [
      'Reject particle board and low-grade MDF for any structural bed rail, sofa frame, or floor-touching base.',
      'Accept 18mm BWR/BWP marine-grade plywood for wardrobe carcasses, bed storage bottoms, and wide TV wall paneling.',
      'Insist that every material layer—frame, shutter, back panel—is written line-by-line on your estimate.',
    ],
    body: [
      'Public forums rightly warn buyers about Bhiwandi-cluster furniture turning out to be disguised MDF. That distrust hurts honest craftsmen too. The truth about modern woodworking is nuanced: not every engineered board is bad, and not every solid plank belongs in a 9-foot flat door.',
      'For wide flat surfaces like tall wardrobe shutters or floor-to-ceiling TV backings, solid timber expands and contracts across Mumbai summers and monsoons. IS:710 BWP marine-grade plywood faced with natural teak veneer stays arrow-straight for decades—provided it is transparently priced and never sold as solid wood.',
    ],
  },
  {
    id: 'measure-wall-tv-unit',
    title: 'How to Measure Your Wall for a Custom TV Unit or Wardrobe',
    category: 'Measuring Guide',
    readTime: '3 min read',
    author: 'Installation Crew · Shreeji’s Wood',
    summary:
      'Five quick tape-measure checks that prevent blocked switchboards, door collisions, and awkward viewing angles.',
    takeaways: [
      'Measure wall width at three heights (floor, waist, ceiling)—apartment walls are rarely perfectly plumb.',
      'Mark exact distance from left corner to AC drain pipes, power sockets, and Wi-Fi fiber points.',
      'Keep comfortable TV viewing distance at roughly 1.5× to 2× the screen diagonal (e.g., 7–9 ft for a 55" TV).',
    ],
    body: [
      'You do not need an architect’s drawing to get started—a smartphone photo and two rough feet measurements are enough for our 60-second estimator. Once you like the budget range, our carpenter visits your home across Bhiwandi, Thane, Kalyan, or Mira Road at zero cost.',
      'During that free visit we check skirting thickness, wall plaster plumbness, balcony sunlight glare on the screen, and staircase/elevator diagonal clearance so your finished piece arrives smoothly in one visit.',
    ],
  },
  {
    id: 'monsoon-wood-care',
    title: 'Maharashtra Monsoon Wood-Care & Re-Polishing Checklist',
    category: 'Care & Restoration',
    readTime: '4 min read',
    author: 'Polishing Division · Est. 2000',
    summary:
      'Simple quarterly habits to keep Sheesham and Teak furniture luminous through 85% coastal humidity.',
    takeaways: [
      'Wipe surfaces with a barely damp microfiber cloth followed immediately by a dry cotton cloth—never soaking wet mops.',
      'Keep solid wood pieces at least 2 inches away from damp exterior monsoon walls so air circulates freely.',
      'Schedule a light wax buff or satin re-polish every 4–6 years to seal hairline wear before moisture penetrates.',
    ],
    body: [
      'Between June and September, humidity across Bhiwandi, Thane, and Mumbai regularly crosses 85%. Well-seasoned solid wood breathes gently with the season—expanding a fraction of a millimeter in July and settling back in November.',
      'Avoid silicone sprays and harsh glass cleaners that cloud melamine or oil finishes. If an older heirloom piece develops white heat marks or dull tabletop patches, our polishing crew restores it on-site or at our Kasheli bay in 3–5 days.',
    ],
  },
];

export interface LocalityProfile {
  slug: string;
  name: string;
  zoneLabel: string;
  driveFromWorkshop: string;
  measurementFee: string;
  deliveryWindow: string;
  intro: string;
  popularBuilds: string[];
  faqQuestion: string;
  faqAnswer: string;
  pincodeExample: string;
}

export const LOCALITY_PROFILES: LocalityProfile[] = [
  {
    slug: 'bhiwandi',
    name: 'Bhiwandi',
    zoneLabel: 'Home Workshop & Dargah Rd Showroom',
    driveFromWorkshop: '0 – 15 mins',
    measurementFee: 'Free (Same-day / Next-day)',
    deliveryWindow: 'Free workshop delivery & installation',
    intro:
      'Visit us at Dargah Rd or inspect your raw timber directly at our Kasheli workshop. Factory-direct pricing with zero showroom middlemen.',
    popularBuilds: ['Custom Sheesham Double Beds', 'Teak 3+1+1 Sofa Sets', 'On-Site Furniture Polishing', 'Textile Office Workstations'],
    faqQuestion: 'Can I inspect the raw wood in Bhiwandi before polishing?',
    faqAnswer:
      'Yes. We actively encourage Bhiwandi and Kasheli customers to inspect the sanded frame at our workshop before sealing and polish coats are applied.',
    pincodeExample: '421302',
  },
  {
    slug: 'kasheli',
    name: 'Kasheli',
    zoneLabel: 'Primary Workshop Hub',
    driveFromWorkshop: '5 mins',
    measurementFee: 'Free (Priority Slot)',
    deliveryWindow: 'Free doorstep delivery & leveling',
    intro:
      'Buyers come to Kasheli from across Mumbai for wholesale pricing—but leave worried about wood honesty. We publish our timber grades, warranties, and build milestones openly.',
    popularBuilds: ['Full 2BHK Solid-Wood Packages', 'L-Shape Corner Sofas', 'Dining Sets', 'Heirloom Restoration Polishing'],
    faqQuestion: 'How are you different from roadside Kasheli furniture shops?',
    faqAnswer:
      'Every order includes written wood species disclosure, raw-frame inspection before polish, a 5-year structural warranty, and our own installation team.',
    pincodeExample: '421302',
  },
  {
    slug: 'kalher',
    name: 'Kalher',
    zoneLabel: 'NH-3 / Kasheli–Kalher Corridor',
    driveFromWorkshop: '10 mins',
    measurementFee: 'Free',
    deliveryWindow: 'Free delivery & installation',
    intro:
      'Serving new residential towers and independent homes across Kalher with moisture-resistant teak furniture, louvered wardrobes, and custom mattresses.',
    popularBuilds: ['Louvered Moisture-Safe Wardrobes', 'Hydraulic Storage Beds', 'Custom TV Wall Consoles'],
    faqQuestion: 'Do you serve newly handed-over residential towers in Kalher?',
    faqAnswer:
      'Yes—we check service-lift dimensions during our free measurement visit and coordinate society entry timings smoothly.',
    pincodeExample: '421302',
  },
  {
    slug: 'thane',
    name: 'Thane West & Ghodbunder Rd',
    zoneLabel: '25 – 35 mins via Kasheli Bridge',
    driveFromWorkshop: '25 – 35 mins',
    measurementFee: 'Free Doorstep Visit',
    deliveryWindow: 'Scheduled morning/afternoon delivery + install',
    intro:
      'Get Bhiwandi workshop pricing without compromising Mumbai-studio design polish. Popular with Thane homeowners moving into Hiranandani, Majiwada, and Ghodbunder Rd societies.',
    popularBuilds: ['Fluted Teak TV Units', 'Six-Seater Cane Dining Sets', 'King Storage Beds', 'Annual Sofa & Table Polishing'],
    faqQuestion: 'Is delivery and installation included for high-rise apartments in Thane?',
    faqAnswer:
      'Yes. Our crew handles unloading, service-lift transport, assembly, leveling, and packaging cleanup with transparent flat transport pricing for orders below ₹50,000 and free delivery above.',
    pincodeExample: '400607',
  },
  {
    slug: 'kalyan',
    name: 'Kalyan & Dombivli',
    zoneLabel: '30 – 40 mins via Bhiwandi–Kalyan Rd',
    driveFromWorkshop: '30 – 40 mins',
    measurementFee: 'Free Doorstep Visit',
    deliveryWindow: 'Scheduled workshop crew delivery',
    intro:
      'Direct custom solid-wood manufacturing for Kalyan West, Khadakpada, and Dombivli families upgrading from mass-market engineered boards.',
    popularBuilds: ['Solid Sheesham Beds & Mattresses', 'Family Dining Tables', 'Temple / Puja Units', 'Old Teak Re-Polishing'],
    faqQuestion: 'How long does custom furniture take from measurement to Kalyan delivery?',
    faqAnswer:
      'Typical solid-wood pieces take 18 to 26 days including seasoning checks, joinery, hand-rubbed polishing, and final workshop QC photos.',
    pincodeExample: '421301',
  },
  {
    slug: 'mira-road',
    name: 'Mira Road & Mumbai Suburbs',
    zoneLabel: '45 – 60 mins via Ghodbunder Corridor',
    driveFromWorkshop: '45 – 60 mins',
    measurementFee: 'Free (Orders above ₹35,000)',
    deliveryWindow: 'Dedicated padded-van MMR delivery',
    intro:
      'Serving Mira Road, Borivali, Kandivali, and Mulund with bespoke space-saving solid-wood storage beds, fluted wall consoles, and custom sofas.',
    popularBuilds: ['Space-Saving Hydraulic Beds', 'Wall-to-Wall TV Units', 'Compact 4-Seater Teak Dining'],
    faqQuestion: 'Will someone come to Mira Road or Borivali just to take measurements?',
    faqAnswer:
      'Yes. Once you check your range in our Budget Estimator, we schedule a weekend or weekday measurement slot with wood-finish swatches in hand.',
    pincodeExample: '401107',
  },
];

export interface OrderMilestone {
  step: number;
  title: string;
  status: 'completed' | 'current' | 'upcoming';
  date: string;
  foremanNote: string;
  detail: string;
}

export interface DemoOrderRecord {
  orderCode: string;
  customerLabel: string;
  locality: string;
  itemTitle: string;
  woodBatch: string;
  finish: string;
  estimatedInstallDate: string;
  warrantyTerm: string;
  milestones: OrderMilestone[];
}

export const DEMO_ORDERS: DemoOrderRecord[] = [
  {
    orderCode: 'SW-2026-1042',
    customerLabel: 'Deshmukh Residence (Sample Demo Order)',
    locality: 'Majiwada, Thane West',
    itemTitle: 'Slatted Headboard King Bed (6.5 × 6 ft) + 2 Side Tables',
    woodBatch: 'Kiln-Seasoned Solid Sheesham · Batch #SH-114 (10.8% moisture)',
    finish: 'Hand-Rubbed Warm Honey Satin Oil',
    estimatedInstallDate: '12 Dec 2026 · 11:00 AM Slot',
    warrantyTerm: '5-Year Written Structural Frame Warranty',
    milestones: [
      {
        step: 1,
        title: 'Doorstep Measurement & Drawing Sign-Off',
        status: 'completed',
        date: '18 Nov 2026',
        foremanNote: 'Verified 7.2 ft bedroom clearance and 18-inch switchboard height.',
        detail: 'Lift diagonal confirmed at 7.8 ft; split headboard frame approved for clean entry.',
      },
      {
        step: 2,
        title: 'Raw Timber Selection & Moisture Check',
        status: 'completed',
        date: '21 Nov 2026',
        foremanNote: 'Selected heartwood Sheesham planks; daylight photo shared on WhatsApp.',
        detail: 'Moisture meter reading: 10.8%. Zero sapwood soft patches on load rails.',
      },
      {
        step: 3,
        title: 'Precision Milling & Plank Planing',
        status: 'completed',
        date: '25 Nov 2026',
        foremanNote: 'All slats planed to 22mm uniform thickness with chamfered touch edges.',
        detail: '18mm IS:710 BWR marine-grade plywood cut for under-bed hydraulic box.',
      },
      {
        step: 4,
        title: 'Mortise-and-Tenon Joinery Assembly',
        status: 'completed',
        date: '29 Nov 2026',
        foremanNote: 'Dry-fit structural test passed; 125kg gas-lift hydraulics aligned.',
        detail: 'Checked square diagonal tolerance within 1mm across full frame.',
      },
      {
        step: 5,
        title: '4-Stage Sanding & Hand-Rubbed Polishing',
        status: 'current',
        date: 'In Progress · Est. 06 Dec',
        foremanNote: 'Sealer coat cured; second hand-rubbed satin oil coat drying in dust-free bay.',
        detail: 'Final warm linen buffing scheduled before workshop QC inspection.',
      },
      {
        step: 6,
        title: 'Workshop QC Photos & Client Approval',
        status: 'upcoming',
        date: 'Est. 09 Dec 2026',
        foremanNote: 'Daylight photos of finished joints & storage lift sent via WhatsApp.',
        detail: 'Dispatched only after client confirms finish tone matches sample swatch.',
      },
      {
        step: 7,
        title: 'Padded Delivery & White-Glove Installation',
        status: 'upcoming',
        date: 'Est. 12 Dec 2026',
        foremanNote: 'Delivered with written 5-year warranty card and monsoon care sheet.',
        detail: 'Includes full leveling, hardware tightening, and floor-felt pads.',
      },
    ],
  },
  {
    orderCode: 'SW-2026-1088',
    customerLabel: 'Kulkarni Residence (Sample Demo Order)',
    locality: 'Kasheli, Bhiwandi',
    itemTitle: 'Six-Seater Solid Teak Dining Table & Restoration Polish',
    woodBatch: 'CP / Indian Teak · Batch #TK-089 (11.2% moisture)',
    finish: 'Matte Heat-Resistant Satin Melamine',
    estimatedInstallDate: '08 Dec 2026 · 4:00 PM Slot',
    warrantyTerm: '5-Year Written Structural Frame Warranty',
    milestones: [
      {
        step: 1,
        title: 'Doorstep Measurement & Drawing Sign-Off',
        status: 'completed',
        date: '14 Nov 2026',
        foremanNote: 'Measured dining bay and matched cane weave swatch to existing chairs.',
        detail: 'Confirmed 6 ft × 3.5 ft chamfered slab top.',
      },
      {
        step: 2,
        title: 'Raw Timber Selection & Moisture Check',
        status: 'completed',
        date: '17 Nov 2026',
        foremanNote: 'Book-matched 1.5-inch CP Teak planks selected by Ramesh Patel.',
        detail: 'Client inspected raw slabs at Kasheli workshop.',
      },
      {
        step: 3,
        title: 'Precision Milling & Plank Planing',
        status: 'completed',
        date: '21 Nov 2026',
        foremanNote: 'Dovetail battens fitted underneath to keep wide slab arrow-flat.',
        detail: 'Edges hand-eased for comfortable forearm rest.',
      },
      {
        step: 4,
        title: 'Mortise-and-Tenon Joinery Assembly',
        status: 'completed',
        date: '26 Nov 2026',
        foremanNote: 'Plinth base locked and load-tested; cane backrests woven tight.',
        detail: 'Zero wobble check completed on level workshop floor.',
      },
      {
        step: 5,
        title: '4-Stage Sanding & Hand-Rubbed Polishing',
        status: 'completed',
        date: '01 Dec 2026',
        foremanNote: '5 coats of heat-resistant matte melamine cured cleanly.',
        detail: 'Tea-cup heat ring test passed on offcut from identical plank.',
      },
      {
        step: 6,
        title: 'Workshop QC Photos & Client Approval',
        status: 'current',
        date: 'Ready Today · 03 Dec',
        foremanNote: 'Final daylight QC gallery ready—awaiting your confirmation for dispatch.',
        detail: 'Tap WhatsApp below to confirm your 08 Dec delivery window.',
      },
      {
        step: 7,
        title: 'Padded Delivery & White-Glove Installation',
        status: 'upcoming',
        date: 'Est. 08 Dec 2026',
        foremanNote: 'Direct 10-minute workshop van delivery to Kasheli.',
        detail: 'Includes warranty certificate and care kit.',
      },
    ],
  },
];

export const LEGACY_CATALOG_CATEGORIES = [
  {
    name: 'Mattresses, Cushions & Soft Furnishings',
    detail: 'Orthopaedic & bonded foam mattresses, cotton poufs, bolsters, pillows, and quilts (HSN 9404) tailored to custom bed dimensions.',
  },
  {
    name: 'Furniture Handles & Heavy-Duty Table Bases',
    detail: 'Solid brass/matte-metal pulls, hinges, and commercial steel/wood table bases (HSN 9403) supplied retail and wholesale.',
  },
  {
    name: 'Office & Commercial Fit-Outs',
    detail: 'Executive solid-wood desks, conference tables, café seating, and office chairs supplied with GST invoicing across Bhiwandi & MMR.',
  },
];
