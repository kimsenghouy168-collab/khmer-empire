export interface HeroPainting {
  id: string;
  title: string;
  khmerTitle: string;
  era: string;
  description: string;
  image: string;
  side: "left" | "right";
  slot: "top" | "bottom";
  parallaxX: number;
  parallaxY: number;
  rotateFactor: number;
  lerpSpeed: number;
  floatAmp: number;
  floatPhase: number;
}

export interface RealmDetail {
  id: "angkor-wat" | "bayon";
  indexLabel: string;
  chapterTitle: string;
  name: string;
  khmerName: string;
  era: string;
  sovereign: string;
  coordinates: string;
  calloutText: string;
  summary: string;
  dioramaImage: string;
  palette: {
    bgCenter: string;
    bgEdge: string;
    accent: string;
    crystalTint: string;
  };
  revealPlates: {
    image: string;
    caption: string;
    x: number;
    y: number;
    w: number;
    h: number;
    rotate: number;
  }[];
  essay: {
    lead: string;
    paragraphs: string[];
    stats: { label: string; value: string }[];
    highlights: { title: string; detail: string; image: string }[];
  };
}

export interface MonumentItem {
  id: "angkor-wat" | "bayon" | "koh-ker";
  index: string;
  name: string;
  khmerName: string;
  subtitle: string;
  era: string;
  coordinates: string;
  description: string;
  accentHex: string;
}

export const HERO_PAINTINGS: HeroPainting[] = [
  {
    id: "war-elephants",
    title: "Royal Procession of Suryavarman II",
    khmerTitle: "ក្បួនដង្ហែដំរីសឹក",
    era: "c. 1130 CE",
    description:
      "Armored war elephants and royal parasols marching through the mist of Yasodharapura.",
    image: "/assets/paintings/war-elephants.jpg",
    side: "left",
    slot: "top",
    parallaxX: 28,
    parallaxY: 20,
    rotateFactor: 4.2,
    lerpSpeed: 0.055,
    floatAmp: 6,
    floatPhase: 0.2,
  },
  {
    id: "ocean-of-milk",
    title: "Churning of the Ocean of Milk",
    khmerTitle: "កូរសមុទ្រទឹកដោះ",
    era: "c. 1140 CE",
    description:
      "Samudra Manthan — 88 Asuras and 92 Devas pulling the serpent Vasuki to release the elixir of immortality.",
    image: "/assets/paintings/ocean-of-milk.jpg",
    side: "left",
    slot: "bottom",
    parallaxX: 40,
    parallaxY: 28,
    rotateFactor: 5.5,
    lerpSpeed: 0.042,
    floatAmp: 8,
    floatPhase: 1.8,
  },
  {
    id: "apsara-dancers",
    title: "Celestial Apsaras of Angkor",
    khmerTitle: "របាំអប្សរាទេវតា",
    era: "12th Century",
    description:
      "Over 1,800 unique heavenly nymphs carved into golden sandstone, guardians of sacred dance and grace.",
    image: "/assets/paintings/apsara-dancers.jpg",
    side: "right",
    slot: "top",
    parallaxX: 34,
    parallaxY: 24,
    rotateFactor: -4.8,
    lerpSpeed: 0.048,
    floatAmp: 7,
    floatPhase: 3.1,
  },
  {
    id: "tonle-sap-barges",
    title: "Royal Armada of the Tonlé Sap",
    khmerTitle: "កងទ័ពជើងទឹកបឹងទន្លេសាប",
    era: "c. 1177 CE",
    description:
      "Makara-prowed war canoes and gilded state barges navigating the Great Lake, lifeblood of the Khmer hydraulic empire.",
    image: "/assets/paintings/tonle-sap-barges.jpg",
    side: "right",
    slot: "bottom",
    parallaxX: 44,
    parallaxY: 32,
    rotateFactor: -6.0,
    lerpSpeed: 0.038,
    floatAmp: 9,
    floatPhase: 4.5,
  },
];

export const REALMS: RealmDetail[] = [
  {
    id: "angkor-wat",
    indexLabel: "01 / 04",
    chapterTitle: "01 — THE TEMPLE MOUNTAIN",
    name: "ANGKOR WAT",
    khmerName: "ប្រាសាទអង្គរវត្ត",
    era: "1113 — 1150 CE · SURYAVARMAN II",
    sovereign: "King Suryavarman II",
    coordinates: "13° 24′ 45″ N · 103° 52′ 00″ E",
    calloutText: "SACRED MOUNT MERU · 162.6 HECTARES",
    summary:
      "Carved from golden sandstone as an earthly mirror of heaven, rising in serene symmetry above its lotus moat.",
    dioramaImage: "/assets/crystals/angkor-wat-diorama.jpg",
    palette: {
      bgCenter: "#2a2218",
      bgEdge: "#0b0907",
      accent: "#d6ab62",
      crystalTint: "#e2b874",
    },
    revealPlates: [
      {
        image: "/assets/reveal/apsara-carving.jpg",
        caption: "Celestial Apsara Bas-Reliefs · Gallery of Devatas",
        x: 4,
        y: 12,
        w: 24,
        h: 36,
        rotate: -1.2,
      },
      {
        image: "/assets/reveal/angkor-colonnade.jpg",
        caption: "Outer Sandstone Colonnade · West Entrance",
        x: 30,
        y: 8,
        w: 36,
        h: 34,
        rotate: 0.5,
      },
      {
        image: "/assets/reveal/angkor-towers-sunlit.jpg",
        caption: "Five Quincunx Lotus-Bud Towers · Mount Meru",
        x: 54,
        y: 48,
        w: 32,
        h: 34,
        rotate: -0.6,
      },
      {
        image: "/assets/reveal/angkor-gallery.jpg",
        caption: "Inner Cloister · Sunlit Pillared Gallery",
        x: 70,
        y: 16,
        w: 27,
        h: 36,
        rotate: 1.0,
      },
      {
        image: "/assets/paintings/ocean-of-milk.jpg",
        caption: "Churning of the Ocean of Milk · East Gallery",
        x: 10,
        y: 54,
        w: 34,
        h: 34,
        rotate: 0.8,
      },
    ],
    essay: {
      lead: "Constructed in the early twelfth century by King Suryavarman II, Angkor Wat remains the largest religious monument ever built—a cosmic diagram etched into five million tons of hand-fitted sandstone.",
      paragraphs: [
        "Unlike earlier Khmer state temples facing east, Angkor Wat opens toward the setting sun in the west, aligning with Vishnu and the funerary passage of kings. Its 190-meter-wide moat symbolizes the primordial cosmic ocean encircling Mount Meru, while five central lotus-bud towers ascend 65 meters into the Cambodian sky.",
        "Every sandstone block was quarried from Mount Kulen over 40 kilometers away, floated along engineered canals, and ground seamlessly together without mortar. Along its outer gallery stretches 800 meters of continuous narrative bas-reliefs—culminating in the transcendent Churning of the Ocean of Milk.",
      ],
      stats: [
        { label: "CONSECRATED", value: "c. 1150 CE" },
        { label: "TOTAL ENCLOSURE", value: "162.6 Hectares" },
        { label: "SANDSTONE MASS", value: "~5 Million Tons" },
        { label: "BAS-RELIEF SPAN", value: "800 Meters" },
      ],
      highlights: [
        {
          title: "The Five Lotus Towers",
          detail: "Arranged in a sacred quincunx mirroring the five peaks of Mount Meru, home of the gods.",
          image: "/assets/crystals/angkor-wat-diorama.jpg",
        },
        {
          title: "Hall of a Thousand Galleries",
          detail: "Vaulted sandstone corridors catching slanting monsoon light across carved Apsara columns.",
          image: "/assets/reveal/sanctuary-corridor.jpg",
        },
        {
          title: "The Eternal Bas-Reliefs",
          detail: "Mythological epics and royal processions chiseled in luminous millimeter-deep relief.",
          image: "/assets/paintings/ocean-of-milk.jpg",
        },
      ],
    },
  },
  {
    id: "bayon",
    indexLabel: "02 / 04",
    chapterTitle: "02 — ANGKOR THOM · THE GREAT CITY",
    name: "THE BAYON",
    khmerName: "ប្រាសាទបាយ័ន",
    era: "1181 — 1218 CE · JAYAVARMAN VII",
    sovereign: "King Jayavarman VII",
    coordinates: "13° 26′ 28″ N · 103° 51′ 32″ E",
    calloutText: "216 SERENE FACES OF AVALOKITESHVARA",
    summary:
      "A monumental temple mountain at the heart of Angkor Thom, famed for its forest of giant smiling stone faces gazing across the empire.",
    dioramaImage: "/assets/crystals/bayon-diorama.jpg",
    palette: {
      bgCenter: "#1f2720",
      bgEdge: "#090c0a",
      accent: "#c5b57e",
      crystalTint: "#9eb8a0",
    },
    revealPlates: [
      {
        image: "/assets/crystals/bayon-diorama.jpg",
        caption: "Monumental Face Towers · Compassion in Stone",
        x: 6,
        y: 12,
        w: 26,
        h: 40,
        rotate: -0.9,
      },
      {
        image: "/assets/reveal/sanctuary-corridor.jpg",
        caption: "Inner Labyrinth of Angkor Thom",
        x: 34,
        y: 10,
        w: 34,
        h: 32,
        rotate: 0.7,
      },
      {
        image: "/assets/paintings/tonle-sap-barges.jpg",
        caption: "Naval Victory on the Tonlé Sap · Outer Relief",
        x: 66,
        y: 14,
        w: 29,
        h: 36,
        rotate: 1.1,
      },
      {
        image: "/assets/paintings/war-elephants.jpg",
        caption: "Imperial Cavalry & Elephants of Angkor Thom",
        x: 12,
        y: 55,
        w: 30,
        h: 33,
        rotate: 0.6,
      },
      {
        image: "/assets/reveal/angkor-gallery.jpg",
        caption: "Weathered Laterite & Moss Galleries",
        x: 56,
        y: 52,
        w: 34,
        h: 34,
        rotate: -0.8,
      },
    ],
    essay: {
      lead: "Raised at the exact geometric center of the walled capital Angkor Thom by Jayavarman VII, the Bayon stands as the spiritual apex of Khmer Mahayana Buddhism—where stone itself radiates quiet compassion.",
      paragraphs: [
        "Fifty-four gothic-like sandstone towers crowd the upper terrace, each bearing four colossal carved faces oriented to the cardinal directions. Bearing the half-closed eyes and gentle smile of Bodhisattva Avalokiteshvara—and unmistakably echoing the visage of Jayavarman VII himself—they watch endlessly over every corner of the kingdom.",
        "Beneath the serene gaze of the towers, the Bayon’s outer galleries depart from pure mythology to chronicle living twelfth-century Cambodia: bustling river markets, fishermen casting nets, childbirth, chess players, and the epic naval clash on the Tonlé Sap.",
      ],
      stats: [
        { label: "CONSTRUCTED", value: "Late 12th Century" },
        { label: "FACE TOWERS", value: "54 Towers · 216 Faces" },
        { label: "CAPITAL AREA", value: "9 km² Walled City" },
        { label: "PATRON KING", value: "Jayavarman VII" },
      ],
      highlights: [
        {
          title: "The Smile of Angkor",
          detail: "216 enigmatic stone visages unifying royal sovereignty with boundless Buddhist compassion.",
          image: "/assets/crystals/bayon-diorama.jpg",
        },
        {
          title: "Chronicles of Daily Life",
          detail: "Unique historical reliefs depicting Khmer merchants, naval battles, and riverside festivals.",
          image: "/assets/paintings/tonle-sap-barges.jpg",
        },
        {
          title: "The Great Walled Capital",
          detail: "Surrounded by a 12-kilometer laterite rampart entered via Naga bridges pulled by gods and demons.",
          image: "/assets/paintings/war-elephants.jpg",
        },
      ],
    },
  },
];

export const MONUMENTS: MonumentItem[] = [
  {
    id: "angkor-wat",
    index: "01",
    name: "ANGKOR WAT",
    khmerName: "ប្រាសាទអង្គរវត្ត",
    subtitle: "THE SUPREME TEMPLE MOUNTAIN · 12TH CENTURY",
    era: "1113 — 1150 CE",
    coordinates: "13° 24′ 45″ N · 103° 52′ 00″ E",
    description:
      "Five tiered lotus-bud towers rising above concentric galleries and a cosmic moat—the crowning masterpiece of classical Khmer architecture.",
    accentHex: "#d6ab62",
  },
  {
    id: "bayon",
    index: "02",
    name: "BAYON TEMPLE",
    khmerName: "ប្រាសាទបាយ័ន",
    subtitle: "THE 216 SERENE FACES · ANGKOR THOM",
    era: "1181 — 1218 CE",
    coordinates: "13° 26′ 28″ N · 103° 51′ 32″ E",
    description:
      "A dense mountain of 54 carved face-towers watching over the four quarters of the Great City in eternal meditative stillness.",
    accentHex: "#b8c49e",
  },
  {
    id: "koh-ker",
    index: "03",
    name: "KOH KER",
    khmerName: "ប្រាសាទកោះកេរ្តិ៍",
    subtitle: "THE SEVEN-TIERED PYRAMID · PRASAT THOM · 10TH CENTURY",
    era: "928 — 944 CE · JAYAVARMAN IV",
    coordinates: "13° 46′ 59″ N · 104° 32′ 14″ E",
    description:
      "The monumental 36-meter, seven-tiered stepped sandstone pyramid of Prasat Thom—former imperial capital of ancient Lingapura and UNESCO World Heritage site.",
    accentHex: "#d6a468",
  },
];
