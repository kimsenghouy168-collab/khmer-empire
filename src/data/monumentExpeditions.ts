export type MonumentId = "angkor-wat" | "bayon" | "koh-ker";

export interface ConstructionStage {
  stage: number; // 0..5
  year: string;
  phaseLabel: string;
  title: string;
  /** Spoken aloud by the documentary narrator & shown as sleek museum subtitles */
  narration: string;
  /** Deep archival explanation shown when user pauses or clicks "SEE MORE" */
  description: string;
  engineeringNote: string;
  /** Target build height fraction (0..1) on the photorealistic 3D monument */
  buildLevel: number;
  /** Dedicated chronological 3D construction-stage diorama image matching this chapter's narration */
  stageImage: string;
  /** Photorealistic AI-generated chronological construction time-lapse MP4 synced to this chapter */
  stageVideo?: string;
  /** Whether this chapter's video loops gently (true for ambient activity stages, false for A->B build transitions) */
  videoLoop?: boolean;
  /** Optional lower completed foundation image kept solid underneath rising upper-tier stages */
  stageBaseImage?: string;
  /** Vertical clip height (0..1) for upper-tier rising stages (1.0 for standalone full-stage renders) */
  stageClip: number;
  /** Cinematic camera angle for this stage: [yawDeg, pitchDeg, zoom, panX, panY] */
  cameraView: { yaw: number; pitch: number; zoom: number; panX: number; panY: number };
  metrics: { label: string; value: string }[];
  plateImage: string;
}

export interface ArchitecturalHotspot {
  id: string;
  label: string;
  category: string;
  /** Exact normalized UV position on the photorealistic 3D monument mesh (u: 0..1 left-right, v: 0..1 bottom-top) */
  uv: [number, number];
  minStage: number;
  summary: string;
  detail: string;
  image: string;
  focusCamera: { yaw: number; pitch: number; zoom: number; panX: number; panY: number };
}

export interface MonumentExpedition {
  id: MonumentId;
  name: string;
  khmerName: string;
  era: string;
  sovereign: string;
  location: string;
  totalDuration: string;
  workforce: string;
  peakHeight: string;
  footprint: string;
  sculptImage: string;
  planeW: number;
  planeH: number;
  depthScale: number;
  overview: string;
  stages: ConstructionStage[];
  hotspots: ArchitecturalHotspot[];
}

export const MONUMENT_EXPEDITIONS: Record<MonumentId, MonumentExpedition> = {
  "angkor-wat": {
    id: "angkor-wat",
    name: "ANGKOR WAT",
    khmerName: "ប្រាសាទអង្គរវត្ត",
    era: "1113 — 1150 CE",
    sovereign: "King Suryavarman II",
    location: "13° 24′ 45″ N · 103° 52′ 00″ E · Siem Reap",
    totalDuration: "~37 Years",
    workforce: "300,000 Artisans & 6,000 Elephants",
    peakHeight: "65 Meters (213 ft)",
    footprint: "162.6 Hectares (402 Acres)",
    sculptImage: "/assets/monuments/angkor-wat-sculpt.png",
    planeW: 7.8,
    planeH: 4.26,
    depthScale: 0.52,
    overview:
      "Conceived as an earthly mirror of Mount Meru, Angkor Wat united hydraulic science, 40-kilometer canal flotillas, and zero-mortar masonry to raise over five million tons of hand-carved sandstone in under four decades.",
    stages: [
      {
        stage: 0,
        year: "1113 CE",
        phaseLabel: "CHAPTER 01 · HYDRAULIC FOUNDATION",
        title: "The Cosmic Moat & Laterite Raft",
        narration:
          "1113 CE. Before a single sandstone tower rises, Suryavarman's engineers dig a 190-meter cosmic moat—locking groundwater beneath deep sand-and-laterite trenches so five million tons of stone will never sink.",
        description:
          "Excavating 1.5 million cubic meters of earth, Khmer hydrologists created a 5.6-kilometer water ring that kept the alluvial foundation saturated year-round, preventing clay heave across monsoon and dry seasons.",
        engineeringNote:
          "Iron-rich laterite was cut soft from the earth and hardened irreversibly into iron-strong foundation blocks on contact with air.",
        buildLevel: 0.24,
        stageImage: "/assets/stages/angkor-wat-stage-0.webp",
        stageVideo: "/videos/stages/angkor-wat-stage-0.mp4",
        videoLoop: true,
        stageClip: 1.0,
        cameraView: { yaw: -12, pitch: 8, zoom: 6.4, panX: 0, panY: -0.55 },
        metrics: [
          { label: "MOAT WIDTH", value: "190–200 m" },
          { label: "EARTH MOVED", value: "1.5M m³" },
          { label: "FOUNDATION", value: "Sand & Laterite" },
        ],
        plateImage: "/assets/crystals/angkor-wat-diorama.jpg",
      },
      {
        stage: 1,
        year: "1118 CE",
        phaseLabel: "CHAPTER 02 · PHNOM KULEN CANALS",
        title: "Floating Millions of Sandstone Blocks",
        narration:
          "1118 CE. Forty kilometers away at sacred Phnom Kulen, workers quarry five to ten million sandstone blocks—floating one-and-a-half-ton stones on bamboo rafts down engineered monsoon canals straight to Angkor.",
        description:
          "Modern airborne LiDAR mapped over 35 kilometers of ancient straight transport canals linking the Phnom Kulen foothills to the Siem Reap river basin, drastically cutting overland elephant hauling.",
        engineeringNote:
          "Over 6,000 trained elephants and 300,000 artisans coordinated quarrying, canal barging, and precision stone dressing simultaneously.",
        buildLevel: 0.4,
        stageImage: "/assets/stages/angkor-wat-stage-1.webp",
        stageVideo: "/videos/stages/angkor-wat-stage-1.mp4",
        videoLoop: false,
        stageClip: 1.0,
        cameraView: { yaw: 14, pitch: 5, zoom: 6.0, panX: -0.45, panY: -0.35 },
        metrics: [
          { label: "QUARRY ROUTE", value: "40–50 km Canals" },
          { label: "BLOCK WEIGHT", value: "0.7 – 1.5 Tons" },
          { label: "WORKFORCE", value: "300,000 Builders" },
        ],
        plateImage: "/assets/reveal/angkor-colonnade.jpg",
      },
      {
        stage: 2,
        year: "1125 CE",
        phaseLabel: "CHAPTER 03 · ZERO-MORTAR GALLERIES",
        title: "Outer Colonnade & 800m Bas-Reliefs",
        narration:
          "1125 CE. Master masons lock the outer colonnaded galleries together without a single drop of mortar—polishing stones smooth against each other, then chiseling 800 meters of epic bas-reliefs directly into the standing walls.",
        description:
          "Using inward-stepping corbelled vaults and hidden mortise-and-tenon notches, the outer perimeter frames the world's longest continuous stone narrative—culminating in the Churning of the Ocean of Milk.",
        engineeringNote:
          "Blocks were suspended on timber frames and rubbed with wet sand until joints vanished to a razor's edge.",
        buildLevel: 0.56,
        stageImage: "/assets/stages/angkor-wat-stage-2.webp",
        stageVideo: "/videos/stages/angkor-wat-stage-2.mp4",
        videoLoop: false,
        stageClip: 1.0,
        cameraView: { yaw: -16, pitch: 2, zoom: 5.5, panX: 0.5, panY: -0.15 },
        metrics: [
          { label: "BAS-RELIEF SPAN", value: "800 Meters" },
          { label: "MORTAR USED", value: "Zero (Dry-Stack)" },
          { label: "ROOF SYSTEM", value: "Corbelled Vault" },
        ],
        plateImage: "/assets/paintings/ocean-of-milk.jpg",
      },
      {
        stage: 3,
        year: "1133 CE",
        phaseLabel: "CHAPTER 04 · SACRED GEOMETRY",
        title: "Preah Poan Cloister & Inner Terraces",
        narration:
          "1133 CE. Tier by tier, the cruciform cloister and second gallery rise over red laterite cores clad in golden sandstone—linked by vaulted corridors carved with over three thousand celestial Apsara dancers.",
        description:
          "Four sunken stone purification pools sit within the cross-shaped Hall of a Thousand Buddhas, collecting sacred monsoon rainwater channeled from the upper temple roofs.",
        engineeringNote:
          "No two of Angkor Wat's 3,000+ carved Apsaras share the exact same hairstyle, crown, or hand gesture.",
        buildLevel: 0.72,
        stageImage: "/assets/stages/angkor-wat-stage-3.webp",
        stageVideo: "/videos/stages/angkor-wat-stage-3.mp4",
        videoLoop: false,
        stageClip: 1.0,
        cameraView: { yaw: 11, pitch: -2, zoom: 5.6, panX: -0.25, panY: 0.1 },
        metrics: [
          { label: "APSARA CARVINGS", value: "3,000+ Unique" },
          { label: "INNER BASINS", value: "4 Sacred Pools" },
          { label: "CORE STRUCTURE", value: "Clad Laterite" },
        ],
        plateImage: "/assets/reveal/angkor-gallery.jpg",
      },
      {
        stage: 4,
        year: "1142 CE",
        phaseLabel: "CHAPTER 05 · COSMIC ASCENT",
        title: "The Bakan Pyramid & Steep Stairways",
        narration:
          "1142 CE. Vast timber scaffolding and elephant pulleys hoist massive sandstone blocks up to the steep Bakan sanctuary—its near-vertical seventy-degree stairs reminding every pilgrim that reaching heaven demands devotion.",
        description:
          "Each ascending tier shrinks in deliberate mathematical ratios, creating forced perspective so the central sanctuary appears even more monumental from the western causeway.",
        engineeringNote:
          "Uniquely facing West toward the setting sun and Lord Vishnu, Angkor Wat served as both state temple and royal funerary monument.",
        buildLevel: 0.86,
        stageImage: "/assets/stages/angkor-wat-stage-4.webp",
        stageVideo: "/videos/stages/angkor-wat-stage-4.mp4",
        videoLoop: false,
        stageClip: 1.0,
        cameraView: { yaw: -8, pitch: -5, zoom: 5.4, panX: 0.15, panY: 0.35 },
        metrics: [
          { label: "STAIR PITCH", value: "~70° Ascent" },
          { label: "TERRACE TIERS", value: "3 Rising Levels" },
          { label: "ORIENTATION", value: "Sacred West Axis" },
        ],
        plateImage: "/assets/reveal/apsara-carving.jpg",
      },
      {
        stage: 5,
        year: "1150 CE",
        phaseLabel: "CHAPTER 06 · CROWN OF MOUNT MERU",
        title: "Five Quincunx Lotus Towers (65 Meters)",
        narration:
          "1150 CE. After thirty-seven years, five sculpted lotus-bud towers crown the summit sixty-five meters above the plain—aligned so the spring equinox sun rises directly over the central peak of Mount Meru.",
        description:
          "Originally shimmering with gold leaf and vermilion lacquer, Angkor Wat stands nine centuries later as the largest religious monument ever created by human hands.",
        engineeringNote:
          "The five towers form a sacred quincunx mirroring the five cosmic peaks of Mount Meru, home of the gods.",
        buildLevel: 1.0,
        stageImage: "/assets/monuments/angkor-wat-sculpt.png",
        stageVideo: "/videos/stages/angkor-wat-stage-5.mp4",
        videoLoop: false,
        stageClip: 1.0,
        cameraView: { yaw: 0, pitch: 0, zoom: 6.75, panX: 0, panY: 0.08 },
        metrics: [
          { label: "CENTRAL SPIRE", value: "65 Meters High" },
          { label: "SANDSTONE MASS", value: "~5 Million Tons" },
          { label: "SOLAR ALIGNMENT", value: "Spring Equinox" },
        ],
        plateImage: "/assets/reveal/angkor-towers-sunlit.jpg",
      },
    ],
    hotspots: [
      {
        id: "aw-central-tower",
        label: "65m Mount Meru Spire",
        category: "COSMIC SUMMIT",
        uv: [0.5, 0.72],
        minStage: 5,
        summary: "Five-peaked lotus quincunx aligned to the spring equinox sunrise.",
        detail:
          "Built from tapering courses of mortarless corbelled sandstone rising 65 meters (213 ft) above the surrounding floodplain, originally gilded in gold leaf.",
        image: "/assets/reveal/angkor-towers-sunlit.jpg",
        focusCamera: { yaw: 0, pitch: -6, zoom: 4.9, panX: 0, panY: 0.65 },
      },
      {
        id: "aw-outer-gallery",
        label: "800m Bas-Relief Colonnade",
        category: "ZERO-MORTAR MASONRY",
        uv: [0.33, 0.36],
        minStage: 2,
        summary: "World's longest continuous stone narrative carved without mortar.",
        detail:
          "Stones were ground flush using wet sand until seams disappeared, then chiseled in situ with the Churning of the Ocean of Milk and royal armies.",
        image: "/assets/paintings/ocean-of-milk.jpg",
        focusCamera: { yaw: 14, pitch: 4, zoom: 4.8, panX: -0.95, panY: -0.3 },
      },
      {
        id: "aw-eastern-wing",
        label: "Preah Poan Cloister",
        category: "SACRED GEOMETRY",
        uv: [0.68, 0.44],
        minStage: 3,
        summary: "Cruciform pillared galleries & four sunken purification pools.",
        detail:
          "Monolithic sandstone piers support corbelled vaults adorned with over 3,000 uniquely carved celestial Apsaras and Devatas.",
        image: "/assets/reveal/angkor-gallery.jpg",
        focusCamera: { yaw: -14, pitch: 2, zoom: 4.9, panX: 0.95, panY: -0.1 },
      },
    ],
  },

  bayon: {
    id: "bayon",
    name: "BAYON TEMPLE",
    khmerName: "ប្រាសាទបាយ័ន",
    era: "1181 — 1218 CE",
    sovereign: "King Jayavarman VII",
    location: "13° 26′ 28″ N · 103° 51′ 32″ E · Angkor Thom",
    totalDuration: "3 Rapid Phases (~37 Years)",
    workforce: "Imperial Guilds of Angkor Thom",
    peakHeight: "43 Meters (141 ft)",
    footprint: "Heart of 9 km² Angkor Thom",
    sculptImage: "/assets/monuments/bayon-sculpt.png",
    planeW: 7.7,
    planeH: 4.36,
    depthScale: 0.54,
    overview:
      "Built in three urgent architectural waves at the geometric center of Angkor Thom, Bayon breaks from classical symmetry to raise a haunting forest of 54 stone towers and 216 serene smiling faces.",
    stages: [
      {
        stage: 0,
        year: "1181 CE",
        phaseLabel: "CHAPTER 01 · CAPITAL REBIRTH",
        title: "Exact Crossroads of Angkor Thom",
        narration:
          "1181 CE. After repelling the Cham invasion, King Jayavarman the Seventh founds the walled megacity of Angkor Thom—anchoring the Bayon at its exact crossroads on a mighty laterite terrace.",
        description:
          "Four grand cardinal avenues radiated outward from this exact sanctuary to the colossal face-gates of the 9-square-kilometer fortified capital.",
        engineeringNote:
          "Unlike west-facing Angkor Wat, Bayon opens East toward the rising sun and the Royal Terrace of the Elephants.",
        buildLevel: 0.24,
        stageImage: "/assets/stages/bayon-stage-0.webp",
        stageVideo: "/videos/stages/bayon-stage-0.mp4",
        videoLoop: true,
        stageClip: 1.0,
        cameraView: { yaw: 12, pitch: 8, zoom: 6.4, panX: 0, panY: -0.5 },
        metrics: [
          { label: "CITY WALLS", value: "9.0 km² Grid" },
          { label: "ORIENTATION", value: "Sacred East" },
          { label: "FOUNDATION", value: "Laterite Podium" },
        ],
        plateImage: "/assets/crystals/bayon-diorama.jpg",
      },
      {
        stage: 1,
        year: "1187 CE",
        phaseLabel: "CHAPTER 02 · PHASE I CORE",
        title: "The Buried Cruciform Sanctuary",
        narration:
          "1187 CE. Unlike Angkor Wat's single blueprint, Bayon begins as a compact Mahayana Buddhist shrine with sixteen vaulted chapels—an inner sanctuary that later expansions will dramatically build right over.",
        description:
          "Archaeological excavations uncovered the original cruciform passages buried deep inside the raised podium, proving Bayon evolved organically across three bold architectural visions.",
        engineeringNote:
          "Taking the throne late in life, Jayavarman VII prioritized rapid imperial construction across dozens of hospitals, roads, and temples.",
        buildLevel: 0.4,
        stageImage: "/assets/stages/bayon-stage-1.webp",
        stageVideo: "/videos/stages/bayon-stage-1.mp4",
        videoLoop: false,
        stageClip: 1.0,
        cameraView: { yaw: -14, pitch: 5, zoom: 5.9, panX: 0.4, panY: -0.25 },
        metrics: [
          { label: "PHASE I PLAN", value: "Cruciform Core" },
          { label: "INNER CHAPELS", value: "16 Vaulted Halls" },
          { label: "DEDICATION", value: "Avalokiteshvara" },
        ],
        plateImage: "/assets/reveal/sanctuary-corridor.jpg",
      },
      {
        stage: 2,
        year: "1196 CE",
        phaseLabel: "CHAPTER 03 · 1.2 KM LIVING CHRONICLE",
        title: "Outer Gallery of Battles & Daily Life",
        narration:
          "1196 CE. Along 1.2 kilometers of outer colonnaded walls, sculptors chisel over eleven thousand human figures—immortalizing the great naval battle on the Tonlé Sap alongside bustling markets, cooks, and fishermen.",
        description:
          "Whereas earlier Khmer temples depicted mythic gods, Bayon's outer bas-reliefs preserve an unparalleled living window into ordinary 13th-century Cambodian society.",
        engineeringNote:
          "The southern gallery depicts Khmer war canoes clashing with Cham fleets while crocodiles wait beneath the waves.",
        buildLevel: 0.56,
        stageImage: "/assets/stages/bayon-stage-2.webp",
        stageVideo: "/videos/stages/bayon-stage-2.mp4",
        videoLoop: false,
        stageClip: 1.0,
        cameraView: { yaw: 15, pitch: 2, zoom: 5.5, panX: -0.45, panY: -0.1 },
        metrics: [
          { label: "GALLERY SPAN", value: "1,200 Meters" },
          { label: "CARVED FIGURES", value: "11,000+ People" },
          { label: "FAMOUS PANEL", value: "Tonlé Sap War" },
        ],
        plateImage: "/assets/paintings/tonle-sap-barges.jpg",
      },
      {
        stage: 3,
        year: "1204 CE",
        phaseLabel: "CHAPTER 04 · PHASE II LABYRINTH",
        title: "Raised Terrace & Compressed Corridors",
        narration:
          "1204 CE. In a second sweeping build wave, masons fill earlier courtyards with compacted laterite to lift a massive upper stone terrace—creating Bayon's haunting maze of shadowed corbelled corridors.",
        description:
          "Compressed vertical levels stack closely inward, transforming the temple into a surreal mountain of carved sandstone galleries.",
        engineeringNote:
          "Stepped corbel arches interlock without true keystones, braced by dense sandstone crossbeams.",
        buildLevel: 0.72,
        stageImage: "/assets/monuments/bayon-sculpt.png",
        stageVideo: "/videos/stages/bayon-stage-3.mp4",
        videoLoop: false,
        stageBaseImage: "/assets/stages/bayon-stage-2.webp",
        stageClip: 0.58,
        cameraView: { yaw: -11, pitch: -1, zoom: 5.4, panX: 0.2, panY: 0.12 },
        metrics: [
          { label: "TERRACE TIERS", value: "3 Stacked Levels" },
          { label: "DESIGN STYLE", value: "Baroque Mountain" },
          { label: "JOINERY", value: "Dry-Stack Stone" },
        ],
        plateImage: "/assets/reveal/bayon-collage.jpg",
      },
      {
        stage: 4,
        year: "1212 CE",
        phaseLabel: "CHAPTER 05 · 54 FACE-TOWERS",
        title: "216 Serene Faces Carved Across Seams",
        narration:
          "1212 CE. Master sculptors erect fifty-four towers across the upper terrace and carve four colossal smiling faces onto every single tower—each visage spanning fifteen stacked blocks to watch over the provinces of the empire.",
        description:
          "Blending the Bodhisattva of Compassion with the portrait of Jayavarman VII himself, the famous 'Bayon Smile' radiates calm omniscience in all four cardinal directions.",
        engineeringNote:
          "Towers were stacked rough first, then master carvers sculpted eyes, noses, and serene smiles seamlessly right across dry-stacked block joints.",
        buildLevel: 0.88,
        stageImage: "/assets/monuments/bayon-sculpt.png",
        stageVideo: "/videos/stages/bayon-stage-4.mp4",
        videoLoop: false,
        stageBaseImage: "/assets/stages/bayon-stage-2.webp",
        stageClip: 0.84,
        cameraView: { yaw: 8, pitch: -4, zoom: 5.2, panX: -0.1, panY: 0.32 },
        metrics: [
          { label: "FACE TOWERS", value: "54 Towers" },
          { label: "GIANT FACES", value: "216 Cardinal Faces" },
          { label: "FACE HEIGHT", value: "Up to 2.4 Meters" },
        ],
        plateImage: "/assets/crystals/bayon-diorama.jpg",
      },
      {
        stage: 5,
        year: "1218 CE",
        phaseLabel: "CHAPTER 06 · THE CIRCULAR SUMMIT",
        title: "43m Central Sanctuary Crowned",
        narration:
          "1218 CE. At the dense heart of the forest of faces rises a rare circular central tower forty-three meters high—enshrining the sacred Naga-sheltered Buddha gazing in serene harmony across the entire Khmer world.",
        description:
          "Completed at the close of Jayavarman VII's reign, the Bayon endures as one of the most psychologically powerful monuments of ancient civilization.",
        engineeringNote:
          "A 3.6-meter stone Buddha sheltered by the serpent king Muchalinda was rediscovered deep in the central shaft in 1933.",
        buildLevel: 1.0,
        stageImage: "/assets/monuments/bayon-sculpt.png",
        stageVideo: "/videos/stages/bayon-stage-5.mp4",
        videoLoop: true,
        stageClip: 1.0,
        cameraView: { yaw: 0, pitch: 0, zoom: 6.7, panX: 0, panY: 0.08 },
        metrics: [
          { label: "CENTRAL SPIRE", value: "43 Meters High" },
          { label: "SANCTUM PLAN", value: "Rare Circular Core" },
          { label: "TOTAL BUILD", value: "3 Rapid Phases" },
        ],
        plateImage: "/assets/monuments/bayon-sculpt.png",
      },
    ],
    hotspots: [
      {
        id: "by-faces-peak",
        label: "216 Smiling Faces",
        category: "CROSS-JOINT SCULPTURE",
        uv: [0.5, 0.65],
        minStage: 4,
        summary: "Four 2.4-meter faces carved across stacked seams on each of 54 towers.",
        detail:
          "Fusing the compassionate Bodhisattva Avalokiteshvara with King Jayavarman VII, their tranquil gaze watches across all provinces of the empire.",
        image: "/assets/crystals/bayon-diorama.jpg",
        focusCamera: { yaw: 0, pitch: -5, zoom: 4.7, panX: 0, panY: 0.5 },
      },
      {
        id: "by-naval-gallery",
        label: "1.2 km Historical Reliefs",
        category: "LIVING HISTORY",
        uv: [0.34, 0.36],
        minStage: 2,
        summary: "11,000+ figures depicting the Tonlé Sap naval war & everyday Khmer life.",
        detail:
          "Bustling markets, cooks roasting pigs, chess games, midwives, and dramatic war barges make Bayon the greatest visual chronicle of medieval Southeast Asia.",
        image: "/assets/paintings/tonle-sap-barges.jpg",
        focusCamera: { yaw: 14, pitch: 3, zoom: 4.8, panX: -0.9, panY: -0.3 },
      },
      {
        id: "by-upper-forest",
        label: "54-Tower Forest Terrace",
        category: "3-PHASE ARCHITECTURE",
        uv: [0.66, 0.52],
        minStage: 4,
        summary: "Dense upper sanctuary built over buried Phase I cruciform chapels.",
        detail:
          "Stepping onto this elevated stone forest places visitors eye-to-eye with dozens of giant serene sandstone faces from every angle.",
        image: "/assets/reveal/sanctuary-corridor.jpg",
        focusCamera: { yaw: -14, pitch: -2, zoom: 4.8, panX: 0.85, panY: 0.15 },
      },
    ],
  },

  "koh-ker": {
    id: "koh-ker",
    name: "KOH KER · PRASAT THOM",
    khmerName: "ប្រាសាទកោះកេរ្តិ៍ · ប្រាង្គប្រាំពីរជាន់",
    era: "921 — 944 CE",
    sovereign: "King Jayavarman IV",
    location: "13° 46′ 59″ N · 104° 32′ 14″ E · Preah Vihear",
    totalDuration: "~23 Years (Breakaway Capital)",
    workforce: "Royal Builders of Lingapura",
    peakHeight: "36 Meters (118 ft · 7 Tiers)",
    footprint: "62m × 62m Base · 180+ Sanctuaries",
    sculptImage: "/assets/monuments/koh-ker-sculpt.png",
    planeW: 7.6,
    planeH: 4.4,
    depthScale: 0.55,
    overview:
      "Inscribed as a UNESCO World Heritage Site in September 2023, Koh Ker was King Jayavarman IV's bold northern capital—crowned by Prasat Prang, Cambodia's only monumental seven-tiered stepped pyramid.",
    stages: [
      {
        stage: 0,
        year: "921 CE",
        phaseLabel: "CHAPTER 01 · THE REBEL CAPITAL",
        title: "Lingapura & The Rock-Cut Rahal Baray",
        narration:
          "921 CE. Breaking away from Angkor, King Jayavarman the Fourth establishes a daring new imperial capital deep in the northern jungle—carving the massive 1.2-kilometer Rahal reservoir directly into sloping bedrock.",
        description:
          "Over 180 sanctuaries were mapped across ancient Lingapura (Chok Gargyar), sustained by rock-cut hydraulic basins engineered to harvest monsoon runoff.",
        engineeringNote:
          "A Sanskrit inscription at Prasat Thom records the consecration of the capital's supreme deity, Tribhuvaneshvara, in 921 CE.",
        buildLevel: 0.24,
        stageImage: "/assets/stages/koh-ker-stage-0.webp",
        stageVideo: "/videos/stages/koh-ker-stage-0.mp4",
        videoLoop: true,
        stageClip: 1.0,
        cameraView: { yaw: -12, pitch: 8, zoom: 6.4, panX: 0, panY: -0.55 },
        metrics: [
          { label: "RAHAL BARAY", value: "1.2 km × 550 m" },
          { label: "SHRINES BUILT", value: "180+ Sanctuaries" },
          { label: "UNESCO LISTED", value: "September 2023" },
        ],
        plateImage: "/assets/monuments/koh-ker-sculpt.png",
      },
      {
        stage: 1,
        year: "925 CE",
        phaseLabel: "CHAPTER 02 · GARUDA THRESHOLD",
        title: "Eastern Entrance Gopura & Sanctuary",
        narration:
          "925 CE. Builders frame the eastern ceremonial approach with red laterite walls and a dramatic carved sandstone entrance gopura—introducing the bold, muscular Koh Ker sculptural style guarded by mythic Garudas.",
        description:
          "Koh Ker art broke free from stiff frontality into explosive three-dimensional motion, producing some of the finest monumental bronze and stone statues in Khmer history.",
        engineeringNote:
          "The eastern pavilion serves as the ritual threshold uniting Prasat Thom's inner courtyard with the steep pyramid ascent.",
        buildLevel: 0.4,
        stageImage: "/assets/stages/koh-ker-stage-1.webp",
        stageVideo: "/videos/stages/koh-ker-stage-1.mp4",
        videoLoop: false,
        stageClip: 1.0,
        cameraView: { yaw: 14, pitch: 4, zoom: 5.8, panX: 0.45, panY: -0.35 },
        metrics: [
          { label: "APPROACH AXIS", value: "300m East Path" },
          { label: "ARTISTIC ERA", value: "Koh Ker Style" },
          { label: "GUARDIAN", value: "Colossal Garudas" },
        ],
        plateImage: "/assets/monuments/koh-ker-sculpt.png",
      },
      {
        stage: 2,
        year: "928 CE",
        phaseLabel: "CHAPTER 03 · 62M MONOLITHIC BASE",
        title: "Square Pyramid Base & Hollow Axis Shaft",
        narration:
          "928 CE. Rejecting flat Angkorian galleries, royal architects lay a colossal sixty-two-meter square base of red laterite clad in fitted sandstone—leaving a mysterious hollow vertical shaft plunging right down the center.",
        description:
          "This deep vertical Axis Mundi shaft pierced straight through the monument's heart, symbolically linking the heavenly summit, the earthly realm, and the subterranean underworld.",
        engineeringNote:
          "Interlocking red laterite core blocks carried immense compressive weight while dressed sandstone armored every visible face.",
        buildLevel: 0.56,
        stageImage: "/assets/stages/koh-ker-stage-2.webp",
        stageVideo: "/videos/stages/koh-ker-stage-2.mp4",
        videoLoop: false,
        stageClip: 1.0,
        cameraView: { yaw: -14, pitch: 2, zoom: 5.5, panX: -0.35, panY: -0.15 },
        metrics: [
          { label: "BASE WIDTH", value: "62 m × 62 m" },
          { label: "INTERNAL CORE", value: "Hollow Axis Shaft" },
          { label: "CORE STONE", value: "Red Laterite" },
        ],
        plateImage: "/assets/monuments/koh-ker-sculpt.png",
      },
      {
        stage: 3,
        year: "933 CE",
        phaseLabel: "CHAPTER 04 · STEPPED GEOMETRY",
        title: "Rising Through Four Monolithic Tiers",
        narration:
          "933 CE. Massive dry-fitted sandstone blocks climb sharply tier by tier—each five-meter stepped ledge trimmed with crisp horizontal moldings that transform the pyramid into an unmistakable cosmic mountain.",
        description:
          "Stepped load-bearing tiers allowed Prasat Prang to ascend far more steeply than traditional Khmer gallery-terraces without collapsing under tropical monsoons.",
        engineeringNote:
          "Each horizontal cornice was precision-chiseled to shed heavy rainwater away from the dry-stacked sandstone seams below.",
        buildLevel: 0.72,
        stageImage: "/assets/monuments/koh-ker-sculpt.png",
        stageVideo: "/videos/stages/koh-ker-stage-3.mp4",
        videoLoop: false,
        stageBaseImage: "/assets/stages/koh-ker-stage-2.webp",
        stageClip: 0.62,
        cameraView: { yaw: 12, pitch: -1, zoom: 5.4, panX: -0.2, panY: 0.12 },
        metrics: [
          { label: "AVG TIER RISE", value: "~5 Meters Each" },
          { label: "MASONRY", value: "Dry-Fit Sandstone" },
          { label: "SILHOUETTE", value: "Unique in Cambodia" },
        ],
        plateImage: "/assets/monuments/koh-ker-sculpt.png",
      },
      {
        stage: 4,
        year: "938 CE",
        phaseLabel: "CHAPTER 05 · SEVEN TIERS HIGH",
        title: "Upper Tiers & Monumental Axial Stairway",
        narration:
          "938 CE. The fifth, sixth, and seventh tiers soar thirty-six meters above the jungle floor—pierced on the eastern face by a single dramatic stone staircase climbing straight toward the sky.",
        description:
          "Aligned due east toward the rising sun, the steep monumental staircase led royal priests uninterrupted from the Garuda gopura all the way to the seventh-tier platform.",
        engineeringNote:
          "Rising 118 feet straight out of the forest, the summit commands a 360-degree view across northern Preah Vihear.",
        buildLevel: 0.88,
        stageImage: "/assets/monuments/koh-ker-sculpt.png",
        stageVideo: "/videos/stages/koh-ker-stage-4.mp4",
        videoLoop: false,
        stageBaseImage: "/assets/stages/koh-ker-stage-2.webp",
        stageClip: 0.88,
        cameraView: { yaw: -8, pitch: -4, zoom: 5.2, panX: 0.15, panY: 0.35 },
        metrics: [
          { label: "TOTAL TIERS", value: "7 Stepped Levels" },
          { label: "TOTAL HEIGHT", value: "36 Meters (118 ft)" },
          { label: "STAIRWAY", value: "Eastern Axial Ascent" },
        ],
        plateImage: "/assets/monuments/koh-ker-sculpt.png",
      },
      {
        stage: 5,
        year: "944 CE",
        phaseLabel: "CHAPTER 06 · LORD OF THREE WORLDS",
        title: "Summit Sanctum & Tribhuvaneshvara",
        narration:
          "944 CE. Crowning the thirty-six-meter apex stood a colossal monolithic Shiva Linga—Tribhuvaneshvara, Lord of the Threefold World—elevating Jayavarman's cosmic throne high above the emerald canopy.",
        description:
          "Recognized by UNESCO in 2023 for its daring urban vision and unique seven-tiered geometry, Koh Ker remains one of the Khmer Empire's most awe-inspiring feats of engineering.",
        engineeringNote:
          "Standing atop the seventh tier aligned the supreme Shiva Linga directly above the deep vertical shaft piercing the pyramid's core.",
        buildLevel: 1.0,
        stageImage: "/assets/monuments/koh-ker-sculpt.png",
        stageVideo: "/videos/stages/koh-ker-stage-5.mp4",
        videoLoop: true,
        stageClip: 1.0,
        cameraView: { yaw: 0, pitch: 0, zoom: 6.7, panX: 0, panY: 0.08 },
        metrics: [
          { label: "SUMMIT DEITY", value: "Tribhuvaneshvara" },
          { label: "ELEVATION", value: "36m Above Canopy" },
          { label: "CAPITAL ERA", value: "928 — 944 CE" },
        ],
        plateImage: "/assets/monuments/koh-ker-sculpt.png",
      },
    ],
    hotspots: [
      {
        id: "kk-summit-shaft",
        label: "36m Summit & Axis Shaft",
        category: "COSMIC AXIS",
        uv: [0.49, 0.78],
        minStage: 5,
        summary: "Ruined Tribhuvaneshvara sanctum over a hollow vertical shaft.",
        detail:
          "Perched 36 meters above the jungle floor directly over an enigmatic hollow pit piercing straight down through the core of the seven-tiered pyramid.",
        image: "/assets/monuments/koh-ker-sculpt.png",
        focusCamera: { yaw: 0, pitch: -6, zoom: 4.8, panX: 0, panY: 0.72 },
      },
      {
        id: "kk-axial-staircase",
        label: "Eastern Axial Stairway",
        category: "SEVEN-TIER ASCENT",
        uv: [0.56, 0.52],
        minStage: 4,
        summary: "Monumental sandstone staircase climbing all seven stepped tiers.",
        detail:
          "Aligned due east from the Garuda entrance pavilion straight to the seventh-tier summit sanctum.",
        image: "/assets/monuments/koh-ker-sculpt.png",
        focusCamera: { yaw: -12, pitch: -2, zoom: 4.8, panX: 0.45, panY: 0.1 },
      },
      {
        id: "kk-gopura-portal",
        label: "Carved Garuda Gopura",
        category: "KOH KER STYLE",
        uv: [0.62, 0.28],
        minStage: 1,
        summary: "Ornate sandstone entrance pavilion at the base of the 62m pyramid.",
        detail:
          "Showcases the dynamic 10th-century Koh Ker architectural relief style flanked by red laterite precinct walls.",
        image: "/assets/monuments/koh-ker-sculpt.png",
        focusCamera: { yaw: -14, pitch: 5, zoom: 4.9, panX: 0.85, panY: -0.45 },
      },
    ],
  },
};
