import { MonumentId } from "@/data/monumentExpeditions";

export type HeritageTabId =
  | "map"
  | "repatriation"
  | "decoder"
  | "quiz"
  | "equinox"
  | "historian";

export interface BiText {
  km: string;
  en: string;
}

/* =========================================================================
   01. INTERACTIVE KHMER EMPIRE MAP & DYNASTY TIMELINE (802 — 1431 CE)
   ========================================================================= */

export interface EmpireEra {
  id: string;
  year: number;
  yearLabel: BiText;
  king: BiText;
  capital: BiText;
  eraTitle: BiText;
  summary: BiText;
  keyAchievement: BiText;
  /** SVG polygon points in 0..800 x 0..640 mainland SE Asia coordinate space */
  territoryPath: string;
  hospitalsCount: number;
  restHousesCount: number;
  estimatedPopulation: BiText;
  activeSiteIds: string[];
  activeHighwayIds: string[];
}

export interface EmpireSite {
  id: string;
  name: BiText;
  region: BiText;
  yearBuilt: number;
  yearLabel: BiText;
  king: BiText;
  category: "capital" | "temple" | "sacred" | "provincial";
  /** Coordinates on our 800x640 Mainland SE Asia SVG map */
  x: number;
  y: number;
  summary: BiText;
  fact: BiText;
  linkedMonumentId?: MonumentId;
  unesco?: boolean;
}

export interface RoyalHighway {
  id: string;
  name: BiText;
  from: string;
  to: string;
  path: string;
  lengthKm: number;
  restHouses: number;
  minYear: number;
}

export const EMPIRE_SITES: EmpireSite[] = [
  {
    id: "angkor-wat",
    name: { km: "ប្រាសាទអង្គរវត្ត", en: "Angkor Wat" },
    region: { km: "សៀមរាប · កម្ពុជា", en: "Siem Reap · Cambodia" },
    yearBuilt: 1113,
    yearLabel: { km: "គ.ស. ១១១៣–១១៥០", en: "1113–1150 CE" },
    king: { km: "ព្រះបាទសូរ្យវរ្ម័នទី២", en: "Suryavarman II" },
    category: "capital",
    x: 412,
    y: 356,
    summary: {
      km: "សំណង់សាសនាធំបំផុតលើពិភពលោក គ្របដណ្ដប់លើផ្ទៃដី ១៦២,៦ ហិកតា ឧទ្ទិសដល់ព្រះវិស្ណុ និងតម្រៀបតាមក្បួនតារាសាស្ត្រសមរាត្រី។",
      en: "The largest religious monument on Earth spanning 162.6 hectares, dedicated to Vishnu and aligned to the equinox sunrise.",
    },
    fact: {
      km: "ថ្មភក់ប្រមាណ ៥ លានតោន ផ្គុំដោយមិនប្រើបាយអ ជាមួយកសិណទឹកទទឹង ១៩០ ម៉ែត្រ។",
      en: "~5 million tons of mortarless sandstone stabilized by a 190m-wide cosmic moat.",
    },
    linkedMonumentId: "angkor-wat",
    unesco: true,
  },
  {
    id: "bayon",
    name: { km: "ប្រាសាទបាយ័ន (អង្គរធំ)", en: "Bayon · Angkor Thom" },
    region: { km: "សៀមរាប · កម្ពុជា", en: "Siem Reap · Cambodia" },
    yearBuilt: 1181,
    yearLabel: { km: "គ.ស. ១១៨១–១២១៨", en: "1181–1218 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "Jayavarman VII" },
    category: "capital",
    x: 404,
    y: 342,
    summary: {
      km: "ប្រាសាទរដ្ឋនៅចំកណ្តាលក្រុងអង្គរធំ ៩ គ.ម² ដែលមានប្រាង្គ ៥៤ និងព្រះភ័ក្ត្រញញឹម ២១៦ បែរទៅគ្រប់ទិសទី។",
      en: "State temple at the geometric center of 9 km² Angkor Thom, crowned by 54 towers and 216 serene smiling faces.",
    },
    fact: {
      km: "ថែវខាងក្រៅប្រវែង ១,២ គ.ម ឆ្លាក់រូបមនុស្សជាង ១១.០០០ នាក់ រៀបរាប់ពីជីវភាពប្រជារាស្ត្រ និងសង្គ្រាមជើងទឹក។",
      en: "1.2 km outer gallery depicts 11,000+ carved figures of daily Khmer life and naval battles.",
    },
    linkedMonumentId: "bayon",
    unesco: true,
  },
  {
    id: "phnom-kulen",
    name: { km: "ភ្នំគូលែន (មហេន្ទ្របវ៌ត)", en: "Phnom Kulen (Mahendraparvata)" },
    region: { km: "សៀមរាប · កម្ពុជា", en: "Siem Reap · Cambodia" },
    yearBuilt: 802,
    yearLabel: { km: "គ.ស. ៨០២", en: "802 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី២", en: "Jayavarman II" },
    category: "sacred",
    x: 448,
    y: 325,
    summary: {
      km: "ទីតាំងកំណើតចក្រភពខ្មែរ ដែលព្រះបាទជ័យវរ្ម័នទី២ ប្រកាសឯករាជ្យជាចក្រវត្តិន៍ និងជាកន្លែងកាត់ថ្មភក់សម្រាប់សង់អង្គរវត្ត។",
      en: "Birthplace of the Khmer Empire where Jayavarman II proclaimed sovereignty in 802 CE, and the sandstone quarry of Angkor.",
    },
    fact: {
      km: "ស្ទឹងលិង្គមួយពាន់ (ក្បាលស្ពាន) ឆ្លាក់លិង្គរាប់ពាន់នៅបាតស្ទឹង ដើម្បីប្រសិទ្ធីទឹកហូរមកកាន់អង្គរ។",
      en: "River of a Thousand Lingas sanctifies the waters flowing south into Angkor's reservoirs.",
    },
  },
  {
    id: "koh-ker",
    name: { km: "ប្រាសាទកោះកេរ្តិ៍ (ឆោកគគីរ)", en: "Koh Ker (Lingapura)" },
    region: { km: "ព្រះវិហារ · កម្ពុជា", en: "Preah Vihear · Cambodia" },
    yearBuilt: 921,
    yearLabel: { km: "គ.ស. ៩២១–៩៤៤", en: "921–944 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៤", en: "Jayavarman IV" },
    category: "capital",
    x: 506,
    y: 306,
    summary: {
      km: "រាជធានីបុរាណរយៈពេល ២៣ ឆ្នាំ និងជាបេតិកភណ្ឌពិភពលោក UNESCO ដែលល្បីល្បាញដោយប្រាសាទធំរាងពីរ៉ាមីត ៧ ជាន់ កម្ពស់ ៣៦ ម៉ែត្រ។",
      en: "UNESCO World Heritage 10th-century royal capital famed for Prasat Thom, a monumental 36m 7-tiered stepped pyramid.",
    },
    fact: {
      km: "រចនាបថចម្លាក់កោះកេរ្តិ៍មានភាពរស់រវើកអស្ចារ្យ ហើយរូបសំណាកជាច្រើនទើបត្រូវបានបញ្ជូនត្រឡប់មកកម្ពុជាវិញ។",
      en: "Dynamic Koh Ker sculptures are among Cambodia's most celebrated recently repatriated masterpieces.",
    },
    linkedMonumentId: "koh-ker",
    unesco: true,
  },
  {
    id: "banteay-srei",
    name: { km: "ប្រាសាទបន្ទាយស្រី", en: "Banteay Srei" },
    region: { km: "សៀមរាប · កម្ពុជា", en: "Siem Reap · Cambodia" },
    yearBuilt: 967,
    yearLabel: { km: "គ.ស. ៩៦៧", en: "967 CE" },
    king: { km: "ព្រះបាទរាជេន្ទ្រវរ្ម័នទី២", en: "Rajendravarman II" },
    category: "temple",
    x: 432,
    y: 334,
    summary: {
      km: "ត្បូងពេជ្រនៃសិល្បៈខ្មែរ សាងសង់ពីថ្មភក់ពណ៌ផ្កាឈូករឹង ដែលអនុញ្ញាតឱ្យឆ្លាក់ក្បាច់ល្អិតល្អន់ដូចចម្លាក់ឈើ។",
      en: "The 'Jewel of Khmer Art' carved from hard pink sandstone in miniature filigree detail like woodcarving.",
    },
    fact: {
      km: "សាងសង់ដោយព្រាហ្មណ៍យជ្ញវរាហៈ ដែលជាព្រះរាជគ្រូរបស់ព្រះមហាក្សត្រ។",
      en: "Commissioned by royal counselor Yajnavaraha rather than directly by a monarch.",
    },
    unesco: true,
  },
  {
    id: "ta-prohm",
    name: { km: "ប្រាសាទតាព្រហ្ម (រាជវិហារ)", en: "Ta Prohm (Rajavihara)" },
    region: { km: "សៀមរាប · កម្ពុជា", en: "Siem Reap · Cambodia" },
    yearBuilt: 1186,
    yearLabel: { km: "គ.ស. ១១៨៦", en: "1186 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "Jayavarman VII" },
    category: "temple",
    x: 426,
    y: 350,
    summary: {
      km: "មហាវិទ្យាល័យពុទ្ធសាសនា និងវត្តរាជ្យឧទ្ទិសដល់ព្រះមាតា ដែលបច្ចុប្បន្នល្បីល្បាញដោយឫសដើមស្ពុងដ៏ធំឱបក្រសោបប្រាសាទ។",
      en: "Buddhist monastery & university dedicated to Jayavarman VII's mother, now embraced by giant silk-cotton roots.",
    },
    fact: {
      km: "សិលាចារឹកកត់ត្រាថា ធ្លាប់មានមនុស្សជិត ៨០.០០០ នាក់ រួមទាំងសង្ឃ គ្រូ និងនាដការី បម្រើការនៅប្រាសាទនេះ។",
      en: "Its stele records nearly 80,000 people—monks, scholars, and dancers—supporting the monastery.",
    },
    unesco: true,
  },
  {
    id: "preah-vihear",
    name: { km: "ប្រាសាទព្រះវិហារ", en: "Preah Vihear" },
    region: { km: "ជួរភ្នំដងរែក · កម្ពុជា", en: "Dangrek Mountains · Cambodia" },
    yearBuilt: 893,
    yearLabel: { km: "សតវត្សរ៍ទី៩–១២", en: "9th–12th Century CE" },
    king: { km: "ព្រះបាទយសោវរ្ម័នទី១ – សូរ្យវរ្ម័នទី២", en: "Yasovarman I – Suryavarman II" },
    category: "sacred",
    x: 492,
    y: 256,
    summary: {
      km: "មហាប្រាសាទលើកំពូលច្រាំងថ្មកម្ពស់ ៥២៥ ម៉ែត្រ នៃជួរភ្នំដងរែក បែរមុខត្រង់ទៅទិសខាងជើង តាមបណ្ដោយអ័ក្ស ៨០០ ម៉ែត្រ។",
      en: "Dramatic cliff-top UNESCO temple perched 525m atop the Dangrek escarpment along an 800m ceremonial axis.",
    },
    fact: {
      km: "ត្រូវបានដាក់បញ្ចូលជាសម្បត្តិបេតិកភណ្ឌពិភពលោក UNESCO នៅថ្ងៃទី ៧ ខែកក្កដា ឆ្នាំ ២០០៨។",
      en: "Inscribed as a UNESCO World Heritage Site on July 7, 2008.",
    },
    unesco: true,
  },
  {
    id: "sambor-prei-kuk",
    name: { km: "សំបូរព្រៃគុក (ឦសានបុរៈ)", en: "Sambor Prei Kuk (Ishanapura)" },
    region: { km: "កំពង់ធំ · កម្ពុជា", en: "Kampong Thom · Cambodia" },
    yearBuilt: 616,
    yearLabel: { km: "សតវត្សរ៍ទី៧ (មុនអង្គរ)", en: "7th Century (Pre-Angkor)" },
    king: { km: "ព្រះបាទឦសានវរ្ម័នទី១", en: "Ishanavarman I" },
    category: "sacred",
    x: 500,
    y: 408,
    summary: {
      km: "រាជធានីនៃអាណាចក្រចេនឡា និងជាគ្រឹះស្ថាបត្យកម្មប្រាសាទឥដ្ឋប្រាំបីជ្រុងដំបូងគេបង្អស់មុនសម័យអង្គរ។",
      en: "Ancient Chenla capital showcasing octagonal brick sanctuaries that laid the architectural blueprint for Angkor.",
    },
    fact: {
      km: "មានប្រាសាទជាង ១០០ ក្នុងព្រៃធម្មជាតិ ត្រូវបានចុះបញ្ជី UNESCO ក្នុងឆ្នាំ ២០១៧។",
      en: "Over 100 brick temples nestled in serene forest; UNESCO-inscribed in 2017.",
    },
    unesco: true,
  },
  {
    id: "beng-mealea",
    name: { km: "ប្រាសាទបឹងមាលា", en: "Beng Mealea" },
    region: { km: "សៀមរាប · កម្ពុជា", en: "Siem Reap · Cambodia" },
    yearBuilt: 1110,
    yearLabel: { km: "ដើមសតវត្សរ៍ទី១២", en: "Early 12th Century" },
    king: { km: "ព្រះបាទសូរ្យវរ្ម័នទី២", en: "Suryavarman II" },
    category: "temple",
    x: 472,
    y: 356,
    summary: {
      km: "ប្រាសាទថ្មភក់ដ៏ធំសម្បើមនៅតាមផ្លូវបុរាណពីអង្គរទៅព្រះខ័នកំពង់ស្វាយ ដែលគេជឿថាជាគំរូប្លង់មុនសាងសង់អង្គរវត្ត។",
      en: "Vast jungle-draped sandstone temple along the Royal East Highway, believed to be the architectural prototype for Angkor Wat.",
    },
    fact: {
      km: "មានកសិណទឹកប្រវែង ១,២ គ.ម និងថែវកាកបាទស្រដៀងប្រាសាទអង្គរវត្ត។",
      en: "Surrounded by a 1.2 km moat with cruciform galleries mirroring Angkor Wat's blueprint.",
    },
  },
  {
    id: "banteay-chhmar",
    name: { km: "ប្រាសាទបន្ទាយឆ្មារ", en: "Banteay Chhmar" },
    region: { km: "បន្ទាយមានជ័យ · កម្ពុជា", en: "Banteay Meanchey · Cambodia" },
    yearBuilt: 1190,
    yearLabel: { km: "ចុងសតវត្សរ៍ទី១២", en: "Late 12th Century" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "Jayavarman VII" },
    category: "temple",
    x: 332,
    y: 312,
    summary: {
      km: "មហាប្រាសាទភាគពាយ័ព្យដែលមានចម្លាក់ព្រះពោធិសត្វលោកេស្វរៈដៃច្រើនដ៏កម្រ និងរូបចម្លាក់សង្គ្រាមការពារនគរ។",
      en: "Monumental northwest temple complex housing rare multi-armed Avalokiteshvara reliefs along the royal northwest road.",
    },
    fact: {
      km: "សាងសង់ឧទ្ទិសដល់ព្រះរាជបុត្រស្រីន្ទ្រកុមារ និងមេទ័ពវីរជនទាំង ៤ នាក់។",
      en: "Built to honor Prince Srindrakumara and four heroic Khmer generals.",
    },
  },
  {
    id: "phimai",
    name: { km: "ប្រាសាទភិម៉ាយ (វិមាយបុរៈ)", en: "Phimai (Vimayapura)" },
    region: { km: "ខ្ពង់រាបគោរាជ (អតីតខេត្តភាគពាយ័ព្យ)", en: "Khorat Plateau (Imperial Northwest)" },
    yearBuilt: 1108,
    yearLabel: { km: "គ.ស. ១១០៨", en: "1108 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៦ – ជ័យវរ្ម័នទី៧", en: "Jayavarman VI – Jayavarman VII" },
    category: "provincial",
    x: 280,
    y: 214,
    summary: {
      km: "មជ្ឈមណ្ឌលភាគពាយ័ព្យនៃចក្រភពខ្មែរ ដែលតភ្ជាប់ដោយផ្លូវរាជ្យបុរាណប្រវែង ២២៥ គ.ម ត្រង់ពីរាជធានីអង្គរ ជាមួយធម្មសាលា ១៧ កន្លែង។",
      en: "Major imperial hub connected directly to Angkor by a 225 km paved royal highway lined with 17 stone rest houses.",
    },
    fact: {
      km: "បែរមុខទៅទិសអាគ្នេយ៍ត្រង់មកកាន់រាជធានីអង្គរ។",
      en: "Oriented southeast directly along the ancient road leading back to Angkor.",
    },
  },
  {
    id: "wat-phu",
    name: { km: "វត្តភូ (លិង្គបវ៌ត)", en: "Wat Phu (Lingaparvata)" },
    region: { km: "ចម្ប៉ាសាក់ (អតីតភាគឦសានចក្រភព)", en: "Champasak (Imperial Northeast)" },
    yearBuilt: 900,
    yearLabel: { km: "សតវត្សរ៍ទី៦–១២", en: "6th–12th Century CE" },
    king: { km: "សម័យចេនឡា និងអង្គរ", en: "Chenla & Angkor Dynasties" },
    category: "provincial",
    x: 568,
    y: 224,
    summary: {
      km: "ប្រាសាទភ្នំដ៏ពិសិដ្ឋនៅជើងភ្នំលិង្គបវ៌ត តភ្ជាប់ជាមួយអង្គរតាមផ្លូវរាជ្យភាគឦសានឆ្លងកាត់ប្រាសាទព្រះវិហារ។",
      en: "Sacred mountain sanctuary connected to Angkor via the northeastern royal road past Preah Vihear.",
    },
    fact: {
      km: "ជាមជ្ឈមណ្ឌលសាសនាបុរាណមួយក្នុងចំណោមប្រាសាទចំណាស់បំផុតនៃអរិយធម៌ខ្មែរ។",
      en: "One of the oldest sacred sanctuaries linked to early Khmer royal lineage.",
    },
    unesco: true,
  },
];

export const ROYAL_HIGHWAYS: RoyalHighway[] = [
  {
    id: "hw-phimai",
    name: { km: "ផ្លូវរាជ្យពាយ័ព្យ (អង្គរ → ភិម៉ាយ)", en: "Northwest Royal Road (Angkor → Phimai)" },
    from: "angkor-wat",
    to: "phimai",
    path: "M 410 348 Q 368 320 332 312 Q 304 268 280 214",
    lengthKm: 225,
    restHouses: 17,
    minYear: 1113,
  },
  {
    id: "hw-kohker",
    name: { km: "ផ្លូវរាជ្យឦសាន (អង្គរ → កោះកេរ្តិ៍ → វត្តភូ)", en: "Northeast Royal Road (Angkor → Koh Ker → Wat Phu)" },
    from: "angkor-wat",
    to: "wat-phu",
    path: "M 412 350 Q 450 330 472 356 Q 492 332 506 306 Q 500 280 492 256 Q 532 240 568 224",
    lengthKm: 245,
    restHouses: 14,
    minYear: 921,
  },
  {
    id: "hw-sambor",
    name: { km: "ផ្លូវរាជ្យខាងកើត (អង្គរ → បឹងមាលា → សំបូរព្រៃគុក)", en: "Eastern Highway (Angkor → Beng Mealea → Sambor Prei Kuk)" },
    from: "angkor-wat",
    to: "sambor-prei-kuk",
    path: "M 414 356 Q 445 358 472 356 Q 490 382 500 408",
    lengthKm: 168,
    restHouses: 11,
    minYear: 889,
  },
];

export const EMPIRE_ERAS: EmpireEra[] = [
  {
    id: "era-802",
    year: 802,
    yearLabel: { km: "គ.ស. ៨០២", en: "802 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី២", en: "King Jayavarman II" },
    capital: { km: "មហេន្ទ្របវ៌ត (ភ្នំគូលែន)", en: "Mahendraparvata (Phnom Kulen)" },
    eraTitle: { km: "កំណើតចក្រភពខ្មែរ", en: "Birth of the Khmer Empire" },
    summary: {
      km: "ព្រះបាទជ័យវរ្ម័នទី២ បង្រួបបង្រួមចេនឡាទឹក និងចេនឡាគោក ប្រកាសឯករាជ្យពីជ្វាលើកំពូលភ្នំគូលែន និងស្ថាបនាលទ្ធិទេវរាជ។",
      en: "Jayavarman II unifies the Khmer principalities, declares sovereign independence atop Phnom Kulen, and inaugurates the Devaraja (God-King) tradition.",
    },
    keyAchievement: {
      km: "ឯករាជ្យភាពជាតិ និងការបង្រួបបង្រួមដែនដីកម្ពុជទេស",
      en: "National sovereignty & unification of Kambuja-desa",
    },
    territoryPath: "M 365 300 L 495 275 L 555 345 L 545 450 L 455 480 L 360 440 L 340 365 Z",
    hospitalsCount: 0,
    restHousesCount: 4,
    estimatedPopulation: { km: "~៣០០.០០០ នាក់", en: "~300,000" },
    activeSiteIds: ["phnom-kulen", "sambor-prei-kuk"],
    activeHighwayIds: [],
  },
  {
    id: "era-889",
    year: 889,
    yearLabel: { km: "គ.ស. ៨៨៩", en: "889 CE" },
    king: { km: "ព្រះបាទយសោវរ្ម័នទី១", en: "King Yasovarman I" },
    capital: { km: "យសោធរបុរៈ (អង្គរ)", en: "Yasodharapura (First Angkor)" },
    eraTitle: { km: "ការស្ថាបនាក្រុងអង្គរ និងធារាសាស្ត្រ", en: "Founding of Angkor & Hydraulic Mastery" },
    summary: {
      km: "បង្កើតរាជធានីយសោធរបុរៈជុំវិញភ្នំបាខែង ជីកបារាយណ៍ខាងកើតដ៏ធំសម្បើម (៧,៥ គ.ម) និងចាប់ផ្ដើមសង់ប្រាសាទព្រះវិហារ។",
      en: "Establishes Yasodharapura around Phnom Bakheng, excavates the 7.5 km East Baray reservoir, and initiates Preah Vihear.",
    },
    keyAchievement: {
      km: "ប្រព័ន្ធបារាយណ៍ធារាសាស្ត្រ ធ្វើស្រែបាន ២–៣ ដងក្នុងមួយឆ្នាំ",
      en: "Hydraulic baray engineering enabling multi-harvest rice surpluses",
    },
    territoryPath: "M 325 255 L 560 220 L 605 335 L 575 485 L 435 510 L 330 450 L 300 340 Z",
    hospitalsCount: 0,
    restHousesCount: 12,
    estimatedPopulation: { km: "~៥០០.០០០ នាក់", en: "~500,000" },
    activeSiteIds: ["phnom-kulen", "sambor-prei-kuk", "preah-vihear", "wat-phu"],
    activeHighwayIds: ["hw-sambor"],
  },
  {
    id: "era-921",
    year: 921,
    yearLabel: { km: "គ.ស. ៩២១", en: "921 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៤", en: "King Jayavarman IV" },
    capital: { km: "ឆោកគគីរ (កោះកេរ្តិ៍)", en: "Lingapura (Koh Ker)" },
    eraTitle: { km: "រាជធានីពីរ៉ាមីតកោះកេរ្តិ៍", en: "The Pyramid Capital of Koh Ker" },
    summary: {
      km: "ព្រះបាទជ័យវរ្ម័នទី៤ ផ្លាស់រាជធានីមកកោះកេរ្តិ៍ សាងសង់ប្រាសាទធំរាងពីរ៉ាមីត ៧ ជាន់ កម្ពស់ ៣៦ ម៉ែត្រ និងបង្កើតសិល្បៈចម្លាក់កោះកេរ្តិ៍ដ៏រស់រវើក។",
      en: "Jayavarman IV moves the royal capital to Koh Ker, constructing the 36m 7-tier Prasat Thom pyramid and pioneering hyper-dynamic Khmer sculpture.",
    },
    keyAchievement: {
      km: "ប្រាសាទធំ ៧ ជាន់ និងរូបចម្លាក់កោះកេរ្តិ៍ដ៏ល្បីល្បាញទូទាំងពិភពលោក",
      en: "7-tiered Prasat Thom & monumental dynamic Koh Ker sculpture",
    },
    territoryPath: "M 305 235 L 580 205 L 615 335 L 580 495 L 430 518 L 320 455 L 285 330 Z",
    hospitalsCount: 0,
    restHousesCount: 18,
    estimatedPopulation: { km: "~៦០០.០០០ នាក់", en: "~600,000" },
    activeSiteIds: ["phnom-kulen", "sambor-prei-kuk", "preah-vihear", "wat-phu", "koh-ker", "banteay-srei"],
    activeHighwayIds: ["hw-sambor", "hw-kohker"],
  },
  {
    id: "era-1113",
    year: 1113,
    yearLabel: { km: "គ.ស. ១១១៣", en: "1113 CE" },
    king: { km: "ព្រះបាទសូរ្យវរ្ម័នទី២", en: "King Suryavarman II" },
    capital: { km: "មហានគរ (អង្គរវត្ត)", en: "Angkor (Angkor Wat)" },
    eraTitle: { km: "យុគមាសស្ថាបត្យកម្មអង្គរវត្ត", en: "Golden Age of Angkor Wat" },
    summary: {
      km: "កសាងមហាប្រាសាទអង្គរវត្តជាកំពូលសិល្បៈពិភពលោក ពង្រីកដែនដីដល់ខ្ពង់រាបគោរាជ និងតភ្ជាប់ផ្លូវរាជ្យទៅកាន់ប្រាសាទភិម៉ាយ។",
      en: "Constructs Angkor Wat—the zenith of classical Khmer architecture—while expanding imperial influence across the Khorat Plateau and Chao Phraya basin.",
    },
    keyAchievement: {
      km: "ប្រាសាទអង្គរវត្ត ១៦២,៦ ហិកតា និងផ្លូវរាជ្យពាយ័ព្យ",
      en: "Angkor Wat (162.6 ha) & Northwest Imperial Highway",
    },
    territoryPath: "M 225 185 L 595 170 L 645 330 L 600 520 L 420 538 L 285 480 L 210 345 Z",
    hospitalsCount: 0,
    restHousesCount: 45,
    estimatedPopulation: { km: "~៧៥០.០០០ នាក់", en: "~750,000 (Greater Angkor)" },
    activeSiteIds: ["angkor-wat", "phnom-kulen", "koh-ker", "banteay-srei", "preah-vihear", "sambor-prei-kuk", "beng-mealea", "phimai", "wat-phu"],
    activeHighwayIds: ["hw-sambor", "hw-kohker", "hw-phimai"],
  },
  {
    id: "era-1181",
    year: 1181,
    yearLabel: { km: "គ.ស. ១១៨១", en: "1181 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "King Jayavarman VII" },
    capital: { km: "អង្គរធំ (ប្រាសាទបាយ័ន)", en: "Angkor Thom (The Bayon)" },
    eraTitle: { km: "ចក្រភពមហាអំណាចដល់កម្រិតកំពូល", en: "Zenith of the Khmer Empire" },
    summary: {
      km: "រំដោះនគរពីការឈ្លានពាន ស្ថាបនាអង្គរធំ បាយ័ន តាព្រហ្ម បន្ទាយឆ្មារ ព្រមទាំងកសាងមន្ទីរពេទ្យ ១០២ កន្លែង និងធម្មសាលា ១២១ ទូទាំងចក្រភព។",
      en: "Liberates Angkor, builds Angkor Thom, Bayon, Ta Prohm & Banteay Chhmar, and establishes 102 public hospitals and 121 highway rest houses across Southeast Asia.",
    },
    keyAchievement: {
      km: "មន្ទីរពេទ្យ ១០២ (អរោគ្យសាលា) · ធម្មសាលា ១២១ · ដែនដីធំបំផុតក្នុងប្រវត្តិសាស្ត្រ",
      en: "102 public hospitals · 121 rest houses · Greatest territorial extent",
    },
    territoryPath: "M 165 135 L 625 135 L 690 325 L 625 548 L 415 562 L 245 505 L 155 340 Z",
    hospitalsCount: 102,
    restHousesCount: 121,
    estimatedPopulation: { km: "ជិត ១ លាននាក់", en: "~900,000 – 1,000,000" },
    activeSiteIds: EMPIRE_SITES.map((s) => s.id),
    activeHighwayIds: ["hw-sambor", "hw-kohker", "hw-phimai"],
  },
  {
    id: "era-1431",
    year: 1431,
    yearLabel: { km: "គ.ស. ១៤៣១", en: "1431 CE" },
    king: { km: "ព្រះបាទពញាយ៉ាត", en: "King Ponhea Yat" },
    capital: { km: "ប្តូររាជធានីទៅចតុមុខ (ភ្នំពេញ)", en: "Transition to Chaktomuk (Phnom Penh)" },
    eraTitle: { km: "ការផ្លាស់ប្តូរយុគសម័យ និងកេរដំណែលអមតៈ", en: "Transition & Eternal Legacy" },
    summary: {
      km: "ដោយសារការប្រែប្រួលអាកាសធាតុមូសុង ការផ្លាស់ប្តូរផ្លូវពាណិជ្ជកម្មសមុទ្រ និងសង្គ្រាម រាជធានីត្រូវបានផ្លាស់មកតំបន់ទន្លេចតុមុខ ប៉ុន្តែអង្គរវត្តនៅតែជាទីសក្ការៈមិនដែលបោះបង់ចោលឡើយ។",
      en: "Driven by extreme monsoon droughts, shifting maritime trade, and warfare, the royal court moves south to Phnom Penh—yet Angkor Wat remains a living sacred sanctuary.",
    },
    keyAchievement: {
      km: "កេរដំណែលស្ថាបត្យកម្ម និងអត្តសញ្ញាណជាតិខ្មែររហូតដល់បច្ចុប្បន្ន",
      en: "Unbroken spiritual sanctuary & eternal symbol of Cambodian identity",
    },
    territoryPath: "M 340 285 L 545 270 L 585 385 L 540 505 L 415 515 L 330 455 L 315 355 Z",
    hospitalsCount: 18,
    restHousesCount: 34,
    estimatedPopulation: { km: "ផ្លាស់មជ្ឈមណ្ឌលមកទន្លេបួនមុខ", en: "Court shifts to Four Rivers (Phnom Penh)" },
    activeSiteIds: ["angkor-wat", "bayon", "koh-ker", "preah-vihear", "sambor-prei-kuk"],
    activeHighwayIds: ["hw-sambor"],
  },
];

/* =========================================================================
   02. "RETURNING HOME" — REPATRIATED KHMER TREASURES GALLERY
   ========================================================================= */

export interface RepatriatedArtifact {
  id: string;
  title: BiText;
  originTemple: BiText;
  era: BiText;
  material: BiText;
  lootedPeriod: BiText;
  heldAt: BiText;
  returnedYear: number;
  image: string;
  /** World map SVG coords (0..720 x 0..340) for Journey Home arc */
  fromCoords: { x: number; y: number; city: BiText };
  story: BiText;
  reunificationNote: BiText;
  category: "koh-ker" | "angkor-gold" | "sacred-deity";
}

export const PHNOM_PENH_WORLD_COORDS = { x: 556, y: 186 };

export const REPATRIATED_TREASURES: RepatriatedArtifact[] = [
  {
    id: "duryodhana-bhima",
    title: { km: "រូបសំណាកទុរយោធន៍ និងភីមៈ (ប្រាសាទចិន)", en: "Duryodhana & Bhima Warriors (Prasat Chen)" },
    originTemple: { km: "ប្រាសាទចិន · កោះកេរ្តិ៍", en: "Prasat Chen · Koh Ker" },
    era: { km: "សតវត្សរ៍ទី១០ (គ.ស. ៩២១–៩៤៤)", en: "10th Century (921–944 CE)" },
    material: { km: "ថ្មភក់កោះកេរ្តិ៍", en: "Koh Ker Sandstone" },
    lootedPeriod: { km: "ទសវត្សរ៍ឆ្នាំ ១៩៧០", en: "1970s Civil War" },
    heldAt: { km: "ញូវយ៉ក & ដេនវើរ · សហរដ្ឋអាមេរិក", en: "New York & Denver · USA" },
    returnedYear: 2014,
    image: "/assets/heritage/repatriated-koh-ker-warriors.jpg",
    fromCoords: { x: 205, y: 112, city: { km: "ញូវយ៉ក (USA)", en: "New York, USA" } },
    story: {
      km: "រូបសំណាកអ្នកចម្បាំងមហាភារតៈទាំងនេះត្រូវបានក្រុមជួញដូរអារកាត់ចេញពីជើងទម្រនៅប្រាសាទចិន កោះកេរ្តិ៍ ក្នុងសម័យសង្គ្រាម ហើយត្រូវបានរដ្ឋាភិបាលកម្ពុជា និងអង្គការអន្តរជាតិទាមទារត្រឡប់មកវិញដោយជោគជ័យ។",
      en: "Sawed off their sandstone ankles at Koh Ker's Prasat Chen during the 1970s conflict, these monumental Mahabharata warriors sparked Cambodia's landmark international repatriation movement.",
    },
    reunificationNote: {
      km: "បាតជើងដើមដែលនៅជាប់នឹងជើងទម្រថ្មនៅកោះកេរ្តិ៍ ត្រូវគ្នាយ៉ាងល្អិតល្អន់នឹងស្នាមកាត់លើរូបសំណាកដែលត្រឡប់មកវិញ។",
      en: "Original severed feet still anchored at Koh Ker's pedestal matched the returned statues' fractures to the millimeter.",
    },
    category: "koh-ker",
  },
  {
    id: "skanda-peacock",
    title: { km: "ព្រះស្កន្ទគង់លើក្ងោក (Skanda on Peacock)", en: "Skanda Riding a Peacock" },
    originTemple: { km: "ប្រាសាទក្រចាប់ · កោះកេរ្តិ៍", en: "Prasat Krachap · Koh Ker" },
    era: { km: "សតវត្សរ៍ទី១០ · រចនាបថកោះកេរ្តិ៍", en: "10th Century · Koh Ker Style" },
    material: { km: "ថ្មភក់ឆ្លាក់វិចិត្រ", en: "Carved Sandstone" },
    lootedPeriod: { km: "ទសវត្សរ៍ឆ្នាំ ១៩៩០", en: "1990s" },
    heldAt: { km: "ការប្រមូលផ្ដុំឯកជន · អង់គ្លេស/អាមេរិក", en: "Private Collection · UK / USA" },
    returnedYear: 2021,
    image: "/assets/heritage/repatriated-royal-gold.jpg",
    fromCoords: { x: 348, y: 86, city: { km: "ឡុងដ៍ (UK)", en: "London, UK" } },
    story: {
      km: "ជាស្នាដៃឯកដ៏កម្របង្ហាញពីព្រះស្កន្ទ (ទេពនៃសង្គ្រាម) គង់លើសត្វក្ងោក ត្រឡប់មកដល់មាតុភូមិវិញក្រោយកិច្ចព្រមព្រៀងប្រគល់សម្បត្តិវប្បធម៌ពីគ្រួសារ Douglas Latchford។",
      en: "A breathtaking Koh Ker masterpiece depicting the warrior deity Skanda astride a peacock, returned following the historic Latchford estate repatriation agreement.",
    },
    reunificationNote: {
      km: "បច្ចុប្បន្នត្រូវបានថែរក្សា និងដាក់តាំងបង្ហាញជូនប្រជាជនខ្មែរទស្សនានៅសារមន្ទីរជាតិភ្នំពេញ។",
      en: "Now conserved and proudly exhibited for the public at the National Museum of Cambodia in Phnom Penh.",
    },
    category: "koh-ker",
  },
  {
    id: "angkor-royal-gold",
    title: { km: "គ្រឿងអលង្ការមាសរាជវង្សអង្គរ (៧៧ ឈុត)", en: "Angkorian Crown & Royal Gold Regalia (77 Pieces)" },
    originTemple: { km: "តំបន់អង្គរ និងកោះកេរ្តិ៍", en: "Angkor & Koh Ker Royal Sanctuaries" },
    era: { km: "សតវត្សរ៍ទី៧ ដល់ទី១២", en: "7th – 12th Century CE" },
    material: { km: "មាសសុទ្ធ និងត្បូងមានតម្លៃ", en: "Hammered Gold & Precious Gems" },
    lootedPeriod: { km: "ទសវត្សរ៍ឆ្នាំ ១៩៧០–១៩៩០", en: "1970s – 1990s" },
    heldAt: { km: "ទីក្រុងឡុងដ៍ · ចក្រភពអង់គ្លេស", en: "London · United Kingdom" },
    returnedYear: 2023,
    image: "/assets/heritage/repatriated-royal-gold.jpg",
    fromCoords: { x: 354, y: 92, city: { km: "ឡុងដ៍ (UK)", en: "London, UK" } },
    story: {
      km: "មកុដមាស ក្រវិល ខ្សែក ខ្សែក្រវាត់ និងអលង្ការមាសសម័យមុនអង្គរ និងអង្គរចំនួន ៧៧ គ្រឿង ដែលគេធ្លាប់ឃើញតែលើចម្លាក់ថ្មអប្សរា ត្រូវបានដង្ហែត្រឡប់មកកម្ពុជាវិញ។",
      en: "77 extraordinary gold crowns, anklets, earrings, and pectorals—previously known only from Angkor Wat's stone Apsara carvings—returned safely from London to Phnom Penh.",
    },
    reunificationNote: {
      km: "បញ្ជាក់ឱ្យឃើញថា ក្បាច់មកុដ និងគ្រឿងអលង្ការលើចម្លាក់ថ្មអង្គរវត្ត គឺជារបស់ពិតប្រាកដដែលព្រះមហាក្សត្រខ្មែរធ្លាប់ប្រើប្រាស់។",
      en: "Proves that the intricate crowns carved on Angkor Wat's stone devatas mirrored real royal Khmer goldwork.",
    },
    category: "angkor-gold",
  },
  {
    id: "met-prajnaparamita",
    title: { km: "ព្រះពោធិសត្វ និងរតនសម្បត្តិពីសារមន្ទីរ The Met (១៤ អង្គ)", en: "The Met Repatriation (14 Angkor Masterworks)" },
    originTemple: { km: "ប្រាសាទបាយ័ន កោះកេរ្តិ៍ និងអង្គរ", en: "Bayon, Koh Ker & Greater Angkor" },
    era: { km: "សតវត្សរ៍ទី៩ ដល់ទី១៤", en: "9th – 14th Century CE" },
    material: { km: "សំរឹទ្ធ និងថ្មភក់", en: "Bronze & Sandstone" },
    lootedPeriod: { km: "ទសវត្សរ៍ឆ្នាំ ១៩៧០–១៩៨០", en: "1970s – 1980s" },
    heldAt: { km: "The Metropolitan Museum of Art · ញូវយ៉ក", en: "The Met · New York, USA" },
    returnedYear: 2024,
    image: "/assets/paintings/apsara-dancers.jpg",
    fromCoords: { x: 208, y: 118, city: { km: "ញូវយ៉ក (USA)", en: "New York, USA" } },
    story: {
      km: "សារមន្ទីរ Metropolitan Museum of Art ទីក្រុងញូវយ៉ក បានប្រគល់វត្ថុបុរាណខ្មែរដ៏មានតម្លៃចំនួន ១៤ អង្គ រួមទាំងព្រះពោធិសត្វអវលោកិតេស្វរៈសំរឹទ្ធដ៏ធំ មកឱ្យកម្ពុជាវិញ។",
      en: "Following deep provenance research, New York's Metropolitan Museum voluntarily returned 14 extraordinary bronze and stone Khmer sculptures back to Cambodia.",
    },
    reunificationNote: {
      km: "ជាជ័យជម្នះប្រវត្តិសាស្ត្រនៃការទូតវប្បធម៌ និងការព្យាបាលរបួសប្រវត្តិសាស្ត្ររបស់ជាតិខ្មែរ។",
      en: "Celebrated globally as a watershed triumph for cultural diplomacy and national healing.",
    },
    category: "sacred-deity",
  },
  {
    id: "phnom-kulen-divine-couple",
    title: { km: "គូទេពសម័យដើមអង្គរ និងព្រះព្រហ្ម (៧៤ រតនសម្បត្តិ)", en: "Early Angkor Divine Couples & Brahma Head (74 Pieces)" },
    originTemple: { km: "ភ្នំគូលែន និងកោះកេរ្តិ៍", en: "Phnom Kulen & Koh Ker" },
    era: { km: "សតវត្សរ៍ទី៩–១០", en: "9th – 10th Century CE" },
    material: { km: "ថ្មភក់បុរាណ", en: "Ancient Sandstone" },
    lootedPeriod: { km: "ទសវត្សរ៍ឆ្នាំ ១៩៨០–១៩៩០", en: "1980s – 1990s" },
    heldAt: { km: "សហរដ្ឋអាមេរិក និងអឺរ៉ុប", en: "USA & Europe" },
    returnedYear: 2024,
    image: "/assets/heritage/repatriated-koh-ker-warriors.jpg",
    fromCoords: { x: 118, y: 124, city: { km: "សាន់ហ្វ្រាន់ស៊ីស្កូ (USA)", en: "San Francisco, USA" } },
    story: {
      km: "ការបញ្ជូនត្រឡប់ដ៏ធំបំផុតមួយក្នុងឆ្នាំ ២០២៤–២០២៥ ដែលនាំយកព្រះសិរព្រះព្រហ្ម យក្សការពារប្រាសាទ និងគូទេពភ្នំគូលែន វិលមកកាន់សារមន្ទីរជាតិកម្ពុជា។",
      en: "One of the largest single homecomings of Khmer heritage, restoring sacred Kulen divine couples, a monumental Brahma head, and temple yakshas to Cambodia.",
    },
    reunificationNote: {
      km: "គិតចាប់ពីឆ្នាំ ១៩៩៦ មក កម្ពុជាបានទទួលរតនសម្បត្តិបុរាណត្រឡប់មកវិញជាង ២.២០០ វត្ថុហើយ។",
      en: "Brings Cambodia's total repatriated cultural treasures since 1996 to well over 2,200 artifacts.",
    },
    category: "sacred-deity",
  },
];

/* =========================================================================
   03. "THEN VS. NOW" TIME-WINDOW & BAS-RELIEF STORY DECODER
   ========================================================================= */

export interface TimeWindowScene {
  id: MonumentId;
  name: BiText;
  thenYear: BiText;
  nowLabel: BiText;
  thenImage: string;
  nowImage: string;
  thenCaption: BiText;
  nowCaption: BiText;
  facts: BiText[];
}

export const TIME_WINDOW_SCENES: TimeWindowScene[] = [
  {
    id: "angkor-wat",
    name: { km: "ប្រាសាទអង្គរវត្ត", en: "Angkor Wat" },
    thenYear: { km: "គ.ស. ១១៥០ · យុគមាសដ៏រុងរឿង", en: "1150 CE · Living Golden Peak" },
    nowLabel: { km: "បច្ចុប្បន្ន · សម្បត្តិបេតិកភណ្ឌពិភពលោក", en: "Today · Timeless Sandstone Sanctuary" },
    thenImage: "/assets/heritage/angkor-living-1150.jpg",
    nowImage: "/assets/crystals/angkor-wat-diorama.jpg",
    thenCaption: {
      km: "កំពូលប្រាង្គផ្កាឈូកធ្លាប់ស្រោបមាសភ្លឺចែងចាំង ដំបូលឈើក្បឿងពណ៌ក្រហម និងទូករាជ្យអណ្តែតលើកសិណទឹកឈូក។",
      en: "Gilded central lotus towers, vibrant timber galleries, and royal wooden barges gliding across the lotus moat.",
    },
    nowCaption: {
      km: "ជាង ៩០០ ឆ្នាំក្រោយមក ថ្មភក់អង្គរវត្តនៅតែឈរយ៉ាងមាំមួនជាបេះដូងនៃប្រជាជាតិខ្មែរ។",
      en: "Over 900 years later, weathered golden sandstone stands eternal as the living heart of Cambodia.",
    },
    facts: [
      {
        km: "ការស្រាវជ្រាវសារធាតុពណ៌រកឃើញដានពណ៌ក្រហម ខ្មៅ និងមាសលើជញ្ជាំងថ្មអង្គរវត្ត។",
        en: "Pigment analysis reveals ancient traces of vermilion red, black lacquer, and gold leaf on Angkor Wat's walls.",
      },
      {
        km: "ទូកឈើ និងទីផ្សារជុំវិញកសិណធ្លាប់មានប្រជាជនរាប់ម៉ឺននាក់រស់នៅក្នុងក្រុងធារាសាស្ត្រដ៏ធំ។",
        en: "LiDAR mapping proved a dense wooden metropolis of hundreds of thousands surrounded the stone temple core.",
      },
    ],
  },
  {
    id: "bayon",
    name: { km: "ប្រាសាទបាយ័ន", en: "The Bayon Temple" },
    thenYear: { km: "គ.ស. ១២១៨ · រាជធានីអង្គរធំដ៏មមាញឹក", en: "1218 CE · Bustling Heart of Angkor Thom" },
    nowLabel: { km: "បច្ចុប្បន្ន · ព្រៃប្រាង្គព្រះភ័ក្ត្រញញឹម", en: "Today · Forest of 216 Smiling Faces" },
    thenImage: "/assets/heritage/bayon-living-1218.jpg",
    nowImage: "/assets/crystals/bayon-diorama.jpg",
    thenCaption: {
      km: "អ្នកដំណើរចិន ជីវ តាក្វាន់ (១២៩៦) កត់ត្រាថា ប្រាង្គមាសកណ្តាលបាយ័នចាំងពន្លឺភ្លឺដូចមាសសុទ្ធកណ្តាលក្បួនដង្ហែដំរី។",
      en: "Chinese envoy Zhou Daguan (1296 CE) described Bayon's central tower gleaming like pure gold amid royal elephant processions.",
    },
    nowCaption: {
      km: "ព្រះភ័ក្ត្រញញឹម ២១៦ ឆ្លាក់លើថ្មភក់ស្លែបុរាណ បង្ហាញពីមេត្តាធម៌ និងសន្តិភាពអមតៈ។",
      en: "216 moss-kissed sandstone faces radiate timeless serenity across the quiet canopy of Angkor Thom.",
    },
    facts: [
      {
        km: "ជីវ តាក្វាន់ ហៅប្រាសាទបាយ័នថា «ប្រាង្គមាស» ដោយសារស្រទាប់មាស និងសំរឹទ្ធស្រោបលើកំពូល។",
        en: "Zhou Daguan called Bayon the 'Tower of Gold' because of its gilded bronze-sheathed central spires.",
      },
      {
        km: "ទីលានជុំវិញបាយ័នធ្លាប់មានដំរីរាជ្យ ក្លស់មាស និងប្រជាជនជួបជុំក្នុងពិធីបុណ្យធំៗ។",
        en: "Its plaza once echoed with royal parades, gilded parasols, and bustling Khmer markets.",
      },
    ],
  },
  {
    id: "koh-ker",
    name: { km: "ប្រាសាទកោះកេរ្តិ៍ (ប្រាសាទធំ)", en: "Koh Ker (Prasat Thom)" },
    thenYear: { km: "គ.ស. ៩៤៤ · រាជធានីឆោកគគីរ", en: "944 CE · Royal Pyramid of Lingapura" },
    nowLabel: { km: "បច្ចុប្បន្ន · បេតិកភណ្ឌពិភពលោក UNESCO", en: "Today · UNESCO Jungle Pyramid" },
    thenImage: "/assets/heritage/koh-ker-living-944.jpg",
    nowImage: "/assets/stages/koh-ker-stage-2.webp",
    thenCaption: {
      km: "សិវលិង្គ «ត្រិភុវនេស្វរៈ» ដ៏មហិមាឈរលើកំពូលពីរ៉ាមីត ៧ ជាន់ កម្ពស់ ៣៦ ម៉ែត្រ អមដោយភ្លើងគប់ពិធីបុណ្យ។",
      en: "The monumental Tribhuvanesvara Shiva Linga crowned the 36m 7-tier pyramid above torch-lit ceremonial steps.",
    },
    nowCaption: {
      km: "ប្រាសាទរាងពីរ៉ាមីតដ៏អស្ចារ្យតែមួយគត់នៅអាស៊ីអាគ្នេយ៍ ដែលទើបចុះបញ្ជី UNESCO ឆ្នាំ ២០២៣។",
      en: "Southeast Asia's most dramatic stepped temple-pyramid, inscribed as a UNESCO World Heritage Site in 2023.",
    },
    facts: [
      {
        km: "ជាប្រាសាទខ្មែរដ៏កម្រដែលមានរាងពីរ៉ាមីត ៧ ថ្នាក់ការ៉េដាច់ដោយឡែកពីគេ និងអណ្តូងបញ្ឈរចំកណ្តាល។",
        en: "Unique 7-tiered stepped pyramid geometry with a mysterious vertical shaft plunging through its core.",
      },
      {
        km: "នៅកំពូលប្រាសាទ អ្នកទេសចរអាចគយគន់ព្រៃព្រឹក្សា និងបារាយណ៍រហាលដ៏ធំល្វឹងល្វើយ ៣៦០ ដឺក្រេ។",
        en: "Its 36m summit offers panoramic 360° views across the ancient Rahal reservoir and jungle canopy.",
      },
    ],
  },
];

export interface BasReliefHotspot {
  id: string;
  x: number; // % 0..100
  y: number; // % 0..100
  title: BiText;
  detail: BiText;
}

export interface BasReliefScene {
  id: string;
  title: BiText;
  location: BiText;
  image: string;
  overview: BiText;
  hotspots: BasReliefHotspot[];
}

export const BAS_RELIEF_SCENES: BasReliefScene[] = [
  {
    id: "ocean-of-milk",
    title: { km: "កូរសមុទ្រទឹកដោះ (ថែវខាងកើត អង្គរវត្ត)", en: "Churning of the Ocean of Milk (Angkor Wat)" },
    location: { km: "ថែវជាន់ទី១ ទិសខាងកើត · ប្រវែង ៤៩ ម៉ែត្រ", en: "East Gallery · 49 Meters Long" },
    image: "/assets/paintings/ocean-of-milk.jpg",
    overview: {
      km: "ចម្លាក់លៀនល្បីល្បាញបំផុតលើពិភពលោក៖ ទេវតា ៨៨ អង្គ និងអសុរៈ ៩២ អង្គ រួមគ្នាទាញនាគវាសុគីអស់រយៈពេល ១.០០០ ឆ្នាំ ដើម្បីផលិតទឹកអម្រឹតអមតៈ។",
      en: "Angkor's most famous bas-relief: 88 Devas and 92 Asuras pull the serpent Vasuki for 1,000 years to churn the elixir of immortality.",
    },
    hotspots: [
      {
        id: "vishnu-axis",
        x: 50,
        y: 44,
        title: { km: "ព្រះវិស្ណុ និងភ្នំមន្ទរៈ (អ័ក្សកណ្តាល)", en: "Vishnu & Mount Mandara Pivot" },
        detail: {
          km: "ព្រះវិស្ណុឈរនៅចំកណ្តាលគ្រប់គ្រងលំនឹងភ្នំមន្ទរៈ ខណៈអវតារអណ្តើក «កូម៌» ទ្របាតភ្នំកុំឱ្យលិចចូលបាតសមុទ្រ។",
          en: "Vishnu stabilizes the churning pivot of Mount Mandara while his tortoise avatar Kurma braces the mountain base beneath the waves.",
        },
      },
      {
        id: "asuras-left",
        x: 24,
        y: 56,
        title: { km: "ក្រុមអសុរៈ ៩២ អង្គ (ខាងក្បាលនាគ)", en: "92 Asuras (Serpent Head)" },
        detail: {
          km: "អសុរៈមានមកុដក្បាច់ និងទឹកមុខមាំមួន ទាញខាងក្បាលនាគវាសុគី ដែលបញ្ចេញចំហាយភ្លើងក្ដៅ។",
          en: "Fierce crowned Asuras grip the fiery multi-headed end of Vasuki, bracing their feet in rhythmic synchronization.",
        },
      },
      {
        id: "devas-right",
        x: 78,
        y: 55,
        title: { km: "ក្រុមទេវតា ៨៨ អង្គ (ខាងកន្ទុយនាគ)", en: "88 Devas (Serpent Tail)" },
        detail: {
          km: "ទេវតាពាក់មកុដស្រួច ទឹកមុខស្ងប់ស្ងាត់ ទាញខាងកន្ទុយនាគដោយសុខដុមរមនា ក្រោមការជួយជ្រោមជ្រែងរបស់ហនុមាន។",
          en: "Serene conical-crowned Devas pull the tail end of Vasuki, aided by the monkey hero Hanuman.",
        },
      },
      {
        id: "apsaras-birth",
        x: 52,
        y: 22,
        title: { km: "កំណើតទេពអប្សរាពីពពុះទឹកដោះ", en: "Birth of the Celestial Apsaras" },
        detail: {
          km: "ពីពពុះសមុទ្រទឹកដោះ ទេពអប្សរារាប់ពាន់អង្គបានហោះរាំឡើងលើមេឃា ជានិមិត្តរូបនៃសិរីមង្គល និងសិល្បៈខ្មែរ។",
          en: "From the glowing ocean foam, thousands of celestial Apsaras rise dancing into heaven—eternal emblem of Khmer grace.",
        },
      },
    ],
  },
  {
    id: "tonle-sap-naval",
    title: { km: "សង្គ្រាមជើងទឹកបឹងទន្លេសាប (ប្រាសាទបាយ័ន)", en: "Naval Battle of Tonle Sap (Bayon Temple)" },
    location: { km: "ថែវខាងត្បូង ប្រាសាទបាយ័ន · គ.ស. ១១៧៧–១១៨១", en: "South Gallery, Bayon · 1177–1181 CE" },
    image: "/assets/paintings/tonle-sap-barges.jpg",
    overview: {
      km: "ចម្លាក់ប្រវត្តិសាស្ត្រពិតបង្ហាញពីកងទ័ពជើងទឹកខ្មែររបស់ព្រះបាទជ័យវរ្ម័នទី៧ វាយរំដោះរាជធានីអង្គរវិញលើផ្ទៃបឹងទន្លេសាប។",
      en: "Real historical chronicle depicting Jayavarman VII's Khmer war fleets reclaiming Angkor on the waters of the Great Lake Tonle Sap.",
    },
    hotspots: [
      {
        id: "khmer-prow",
        x: 34,
        y: 52,
        title: { km: "ទូកចម្បាំងក្បាលនាគ និងគ្រុឌខ្មែរ", en: "Khmer Naga & Garuda War Barge" },
        detail: {
          km: "ទាហានខ្មែរមានសក់ខ្លី និងត្រចៀកវែង អុំទូកឈើដ៏លឿនដាំក្បាច់នាគ ដែលជាប្រភពដើមនៃពិធីបុណ្យអុំទូកបច្ចុប្បន្ន។",
          en: "Short-haired Khmer marines row sleek dragon-prowed warships—the historical inspiration behind Cambodia's modern Water Festival (Bon Om Touk) boat races.",
        },
      },
      {
        id: "river-life",
        x: 68,
        y: 74,
        title: { km: "ត្រី និងក្រពើបឹងទន្លេសាប", en: "Tonle Sap Wildlife Beneath the Keels" },
        detail: {
          km: "ជាងចម្លាក់ខ្មែរបានឆ្លាក់ត្រីធំៗ អណ្តើក និងក្រពើនៅក្រោមផ្ទៃទឹក បញ្ជាក់ពីប្រព័ន្ធអេកូឡូស៊ីដ៏សម្បូរបែបនៃបឹងទន្លេសាប។",
          en: "Carvers filled the waterline with native giant fish, turtles, and crocodiles, anchoring the battle unmistakably in Lake Tonle Sap.",
        },
      },
      {
        id: "naval-archers",
        x: 62,
        y: 38,
        title: { km: "យុទ្ធសាស្ត្រព្រួញ និងដំបងចម្បាំង", en: "Tactical Archers & Boarding Pikes" },
        detail: {
          km: "មេទ័ពឈរលើក្បាលទូកបញ្ជាក្បួនវាយឡោមព័ទ្ធ រហូតទទួលបានជ័យជម្នះ និងឈានទៅសាងសង់ក្រុងអង្គរធំ។",
          en: "Commanders direct flanking maneuvers from elevated prows, securing the victory that ushered in Angkor Thom's Golden Age.",
        },
      },
    ],
  },
  {
    id: "war-elephants",
    title: { km: "ក្បួនទ័ពដំរីរាជ្យព្រះបាទសូរ្យវរ្ម័នទី២", en: "Royal War Elephants of Suryavarman II" },
    location: { km: "ថែវខាងត្បូង ប្រាសាទអង្គរវត្ត", en: "South Gallery · Angkor Wat" },
    image: "/assets/paintings/war-elephants.jpg",
    overview: {
      km: "ក្បួនដង្ហែរាជ្យ និងកងទ័ពដំរីដ៏អស្ចារ្យប្រវែង ៩៤ ម៉ែត្រ បង្ហាញពីអំណាច និងរបៀបរៀបរយរបស់កងទ័ពចក្រភពខ្មែរ។",
      en: "A sweeping 94-meter royal procession displaying Khmer commanders mounted on armored war elephants beneath ceremonial parasols.",
    },
    hotspots: [
      {
        id: "royal-parasols",
        x: 46,
        y: 26,
        title: { km: "ក្លស់រាជ្យ ១៥ និងផ្លិតស្លាបក្ងោក", en: "15 Royal Parasols & Peacock Fans" },
        detail: {
          km: "ចំនួនក្លស់បង្ហាញពីឋានន្តរសក្តិ៖ ព្រះមហាក្សត្រមានក្លស់ ១៥ រីឯមេទ័ពធំៗមានក្លស់តិចជាងតាមលំដាប់ថ្នាក់។",
          en: "The exact number of carved parasols denotes rank—King Suryavarman II is shaded by 15 royal umbrellas, signaling supreme authority.",
        },
      },
      {
        id: "war-elephant",
        x: 56,
        y: 58,
        title: { km: "កងទ័ពដំរីសឹកខ្មែរ", en: "Armored Khmer War Elephants" },
        detail: {
          km: "ដំរីត្រូវបានបំពាក់ដោយគ្រឿងតុបតែងមាស កណ្តឹង និងគ្រោងអង្គុយចម្បាំង ដើរតួទាំងក្នុងសមរភូមិ និងការទាញដុំថ្មសង់ប្រាសាទ។",
          en: "Adorned with bronze bells and battle howdahs, royal elephants served as both imperial cavalry and heavy-lifting engineers.",
        },
      },
      {
        id: "sacred-fire",
        x: 24,
        y: 62,
        title: { km: "ភ្លើងពិសិដ្ឋនាំមុខក្បួនទ័ព", en: "Sacred Fire & Brahmin Priests" },
        detail: {
          km: "ព្រាហ្មណ៍បុរោហិតសែងភ្លើងពិសិដ្ឋ និងផ្លុំស័ង្ខ ដើម្បីនាំជ័យជម្នះ និងសិរីមង្គលដល់កងទ័ព។",
          en: "Brahmin priests carry the sacred flame and sound conch shells ahead of the march to invoke divine protection.",
        },
      },
    ],
  },
  {
    id: "apsara-dancers",
    title: { km: "ទេពអប្សរា និងសិល្បៈរបាំព្រះរាជទ្រព្យ", en: "Celestial Apsaras & Royal Classical Dance" },
    location: { km: "រូបចម្លាក់អប្សរាជាង ៣.០០០ អង្គ · អង្គរវត្ត", en: "3,000+ Unique Apsara Carvings · Angkor Wat" },
    image: "/assets/paintings/apsara-dancers.jpg",
    overview: {
      km: "ក្នុងចំណោមរូបចម្លាក់អប្សរា និងទេវតាជាង ៣.០០០ អង្គនៅអង្គរវត្ត គ្មានពីរអង្គណាដែលមានម៉ូដសក់ ៣៧ ប្រភេទ និងទឹកមុខដូចគ្នាបេះបិទឡើយ។",
      en: "Among over 3,000 devatas and Apsaras carved across Angkor Wat, no two are identical—featuring 37 distinct hairstyles and intricate silk patterns.",
    },
    hotspots: [
      {
        id: "mudra-hands",
        x: 52,
        y: 48,
        title: { km: "កាយវិការជីបដៃ (កាយវិការរបាំក្បាច់បុរាណ)", en: "Sacred Hand Gestures (Kbach)" },
        detail: {
          km: "កាយវិការម្រាមដៃកោងទន់ភ្លន់ តំណាងឱ្យផ្កា ស្លឹក និងផ្លែឈើ ដែលនៅតែបន្តរស់រានក្នុងរបាំព្រះរាជទ្រព្យខ្មែរបច្ចុប្បន្ន។",
          en: "Gracefully arched fingers symbolize budding leaves, blooms, and fruit—preserved unbroken in UNESCO-listed Royal Ballet of Cambodia.",
        },
      },
      {
        id: "headdress",
        x: 48,
        y: 22,
        title: { km: "មកុដ និងម៉ូដសក់ ៣៧ បែប", en: "37 Distinct Angkorian Headdresses" },
        detail: {
          km: "ផ្កាឈូក មកុដមាស និងគ្រឿងអលង្ការទាំងនេះ ត្រូវបានបញ្ជាក់ភាពពិតតាមរយៈគ្រឿងអលង្ការមាសអង្គរដែលទើបត្រឡប់មកកម្ពុជា។",
          en: "Lotus diadems and floral hairpins mirror the real Angkorian gold jewelry recently repatriated to Phnom Penh.",
        },
      },
      {
        id: "silk-sampot",
        x: 54,
        y: 76,
        title: { km: "សំពត់ហូល និងក្បាច់តម្បាញសូត្រខ្មែរ", en: "Woven Silk Sampot & Floral Motifs" },
        detail: {
          km: "លំនាំផ្កាលើសំពត់ថ្មបង្ហាញពីឧស្សាហកម្មតម្បាញសូត្រដ៏រុងរឿងរបស់ស្ត្រីខ្មែរសម័យអង្គរ។",
          en: "Finely incised floral textiles preserve ancient Khmer silk-weaving patterns worn in the royal court.",
        },
      },
    ],
  },
];

/* =========================================================================
   04. BAC II HISTORY CHALLENGE & VIRAL SHAREABLE HERITAGE CARD
   ========================================================================= */

export interface BacIIQuestion {
  id: number;
  topic: BiText;
  question: BiText;
  options: BiText[];
  correctIndex: number;
  explanation: BiText;
}

export const BAC_II_QUESTIONS: BacIIQuestion[] = [
  {
    id: 1,
    topic: { km: "កំណើតចក្រភព", en: "Empire Founding" },
    question: {
      km: "តើព្រះមហាក្សត្រអង្គណាជាស្ថាបនិកចក្រភពអង្គរ នៅឆ្នាំ គ.ស. ៨០២ លើកំពូលភ្នំគូលែន?",
      en: "Which monarch founded the Angkor Khmer Empire in 802 CE atop Phnom Kulen?",
    },
    options: [
      { km: "ព្រះបាទជ័យវរ្ម័នទី២", en: "King Jayavarman II" },
      { km: "ព្រះបាទសូរ្យវរ្ម័នទី២", en: "King Suryavarman II" },
      { km: "ព្រះបាទយសោវរ្ម័នទី១", en: "King Yasovarman I" },
      { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "King Jayavarman VII" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ព្រះបាទជ័យវរ្ម័នទី២ បានប្រារព្ធពិធីទេវរាជលើភ្នំគូលែន (មហេន្ទ្របវ៌ត) នៅឆ្នាំ ៨០២ ដើម្បីប្រកាសឯករាជ្យ និងចាប់ផ្តើមសម័យអង្គរ។",
      en: "Jayavarman II performed the Devaraja ritual on Phnom Kulen (Mahendraparvata) in 802 CE, launching the Angkor era.",
    },
  },
  {
    id: 2,
    topic: { km: "ប្រាសាទអង្គរវត្ត", en: "Angkor Wat" },
    question: {
      km: "ហេតុអ្វីបានជាប្រាសាទអង្គរវត្តបែរមុខទៅទិសខាងលិច ខុសពីប្រាសាទខ្មែរភាគច្រើន?",
      en: "Why does Angkor Wat uniquely face West unlike most Khmer temples?",
    },
    options: [
      { km: "ដោយសារខ្វះផ្ទៃដីនៅទិសខាងកើត", en: "Lack of land to the east" },
      { km: "ដើម្បីឧទ្ទិសដល់ព្រះវិស្ណុ និងជានិមិត្តរូបមហាប្រាសាទរាជ្យ", en: "Dedicated to Vishnu (linked to West) & royal funerary temple" },
      { km: "ដើម្បីគេចពីខ្យល់ព្យុះមូសុង", en: "To block monsoon winds" },
      { km: "ដោយសារផ្លូវដឹកថ្មមកពីទិសខាងលិច", en: "Because sandstone came from the west" },
    ],
    correctIndex: 1,
    explanation: {
      km: "ក្នុងព្រហ្មញ្ញសាសនា ទិសខាងលិចផ្សារភ្ជាប់នឹងព្រះវិស្ណុ ហើយអង្គរវត្តក៏ត្រូវបានសាងសង់ជាមហាប្រាសាទរាជ្យរបស់ព្រះបាទសូរ្យវរ្ម័នទី២ ផងដែរ។",
      en: "In Hindu cosmology, the West is associated with Vishnu, and Angkor Wat also served as Suryavarman II's royal funerary sanctuary.",
    },
  },
  {
    id: 3,
    topic: { km: "ធារាសាស្ត្រអង្គរ", en: "Hydraulic City" },
    question: {
      km: "តើ «បារាយណ៍» (Baray) មានតួនាទីសំខាន់បំផុតអ្វីខ្លះក្នុងសេដ្ឋកិច្ចចក្រភពខ្មែរ?",
      en: "What was the primary role of the massive 'Barays' (reservoirs) in the Khmer Empire?",
    },
    options: [
      { km: "សម្រាប់តែប្រណាំងទូកកម្សាន្តប៉ុណ្ណោះ", en: "Strictly for royal boat racing" },
      { km: "ស្តុកទឹករដូវវស្សា ស្រោចស្រពស្រែចម្ការបាន ២–៣ ដង/ឆ្នាំ និងរក្សាលំនឹងដី", en: "Storing monsoon water for 2–3 rice harvests/year & stabilizing groundwater" },
      { km: "ប្រើសម្រាប់រក្សាទុកដុំថ្មភក់", en: "Storing sandstone blocks" },
      { km: "ធ្វើជាកំពង់ផែនាវាសមុទ្រ", en: "Serving as an ocean harbor" },
    ],
    correctIndex: 1,
    explanation: {
      km: "ប្រព័ន្ធធារាសាស្ត្រ (បារាយណ៍ និងប្រឡាយ) ធ្វើឱ្យអង្គរអាចផលិតស្រូវបានច្រើនរដូវ ចិញ្ចឹមប្រជាជនជិត ១ លាននាក់ និងទ្រទ្រង់គ្រឹះប្រាសាទ។",
      en: "Angkor's hydraulic network enabled year-round rice surpluses supporting ~1 million inhabitants while stabilizing temple foundations.",
    },
  },
  {
    id: 4,
    topic: { km: "ប្រាសាទកោះកេរ្តិ៍", en: "Koh Ker Capital" },
    question: {
      km: "តើប្រាសាទធំ (ពីរ៉ាមីត ៧ ជាន់ កម្ពស់ ៣៦ ម៉ែត្រ) នៅរាជធានីកោះកេរ្តិ៍ សាងសង់ដោយព្រះមហាក្សត្រអង្គណា?",
      en: "Which king built the 7-tiered, 36m Prasat Thom pyramid at the royal capital of Koh Ker?",
    },
    options: [
      { km: "ព្រះបាទជ័យវរ្ម័នទី៤ (គ.ស. ៩២១–៩៤៤)", en: "King Jayavarman IV (921–944 CE)" },
      { km: "ព្រះបាទឥន្ទ្រវរ្ម័នទី១", en: "King Indravarman I" },
      { km: "ព្រះបាទឧទយាទិត្យវរ្ម័នទី២", en: "King Udayadityavarman II" },
      { km: "ព្រះបាទពញាយ៉ាត", en: "King Ponhea Yat" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ព្រះបាទជ័យវរ្ម័នទី៤ បានផ្លាស់រាជធានីមកកោះកេរ្តិ៍ (ឆោកគគីរ) និងសាងសង់ប្រាសាទធំ ៧ ជាន់ ដែលត្រូវបានចុះបញ្ជី UNESCO ក្នុងឆ្នាំ ២០២៣។",
      en: "Jayavarman IV moved the capital to Koh Ker and erected Prasat Thom—inscribed as a UNESCO World Heritage Site in 2023.",
    },
  },
  {
    id: 5,
    topic: { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "Jayavarman VII" },
    question: {
      km: "ក្រៅពីសាងសង់អង្គរធំ និងបាយ័ន តើព្រះបាទជ័យវរ្ម័នទី៧ បានសាងសង់សំណង់សង្គមកិច្ចអ្វីខ្លះទូទាំងចក្រភព?",
      en: "Beyond Angkor Thom and Bayon, what vast public welfare network did Jayavarman VII build?",
    },
    options: [
      { km: "មន្ទីរពេទ្យ ១០២ កន្លែង (អរោគ្យសាលា) និងធម្មសាលា ១២១ កន្លែង", en: "102 public hospitals (Arogyasala) & 121 highway rest houses" },
      { km: "សាលាប្រដាល់ ៥០ កន្លែង", en: "50 martial arenas" },
      { km: "កំពង់ផែសមុទ្រ ៣០ កន្លែង", en: "30 ocean ports" },
      { km: "ប៉មយាមដែក ២០០ កន្លែង", en: "200 iron watchtowers" },
    ],
    correctIndex: 0,
    explanation: {
      km: "សិលាចារឹកតាព្រហ្ម និងព្រះខ័នបញ្ជាក់ថា ព្រះអង្គបានសាងសង់អរោគ្យសាលា (មន្ទីរពេទ្យព្យាបាលដោយមិនគិតថ្លៃ) ១០២ កន្លែង និងធម្មសាលា ១២១ កន្លែង។",
      en: "Stone steles at Ta Prohm and Preah Khan document 102 free hospitals open to all four castes and 121 rest houses along imperial roads.",
    },
  },
  {
    id: 6,
    topic: { km: "តារាសាស្ត្រអង្គរវត្ត", en: "Angkor Astronomy" },
    question: {
      km: "តើបាតុភូតតារាសាស្ត្រអ្វីដែលកើតឡើងនៅប្រាសាទអង្គរវត្ត ក្នុងខែមីនា និងខែកញ្ញា ជារៀងរាល់ឆ្នាំ?",
      en: "What famous astronomical alignment occurs at Angkor Wat every March and September?",
    },
    options: [
      { km: "ព្រះចន្ទលិចចំកសិណទឹក", en: "Moonset inside the moat" },
      { km: "ព្រះអាទិត្យរះចំកំពូលប្រាង្គកណ្តាលអង្គរវត្ត (សមរាត្រី / Equinox)", en: "Sunrise aligns dead-center above the central lotus tower (Equinox)" },
      { km: "ផ្កាយដុះកន្ទុយឆ្លងកាត់ភ្នំគូលែន", en: "Comet crossing Phnom Kulen" },
      { km: "ទឹកកសិណឡើងជន់លិចប្រាសាទ", en: "Moat water overflows the sanctuary" },
    ],
    correctIndex: 1,
    explanation: {
      km: "នៅថ្ងៃសមរាត្រី (ប្រហែល ២១ មីនា និង ២២–២៣ កញ្ញា) ព្រះអាទិត្យរះចំកណ្តាលកំពូលប្រាង្គខ្ពស់បំផុតនៃប្រាសាទអង្គរវត្ត ដោយសារការគណនាធរណីមាត្ររបស់បុព្វបុរសខ្មែរ។",
      en: "Every spring (~Mar 21) and autumn (~Sep 22–23) equinox, the rising sun crowns the exact apex of Angkor Wat's 65m central tower.",
    },
  },
  {
    id: 7,
    topic: { km: "វិស្វកម្មថ្មភក់", en: "Stone Engineering" },
    question: {
      km: "តើដុំថ្មភក់ប្រមាណ ៥ លានតោនសម្រាប់សង់អង្គរវត្ត ត្រូវបានដឹកជញ្ជូនពីភ្នំគូលែនមកដោយវិធីណា?",
      en: "How were ~5 million tons of sandstone transported 40+ km from Phnom Kulen to Angkor Wat?",
    },
    options: [
      { km: "ប្រើរទេះដែកអូសតាមផ្លូវភ្នំ", en: "Iron carts over steep mountains" },
      { km: "បណ្ដែតតាមក្បូនឫស្សីតាមប្រឡាយទឹកបុរាណនៅរដូវវស្សា", en: "Floated on bamboo rafts through engineered monsoon canals" },
      { km: "កាត់ចេញពីដីក្រោមអង្គរវត្តផ្ទាល់", en: "Quarried directly beneath Angkor Wat" },
      { km: "នាំចូលតាមសមុទ្រពីឥណ្ឌា", en: "Shipped by sea from India" },
    ],
    correctIndex: 1,
    explanation: {
      km: "អ្នកបុរាណវិទ្យាបានរកឃើញបណ្តាញប្រឡាយទឹកប្រវែងជាង ៣៥ គ.ម តភ្ជាប់ពីកន្លែងកាត់ថ្មជើងភ្នំគូលែនត្រង់មកកាន់កសិណអង្គរវត្ត។",
      en: "Archaeologists mapped a 35+ km network of ancient canals linking the Kulen quarries straight to Angkor Wat's moat.",
    },
  },
  {
    id: 8,
    topic: { km: "ប្រាសាទបាយ័ន", en: "Bayon Reliefs" },
    question: {
      km: "តើចម្លាក់ថែវខាងក្រៅនៃប្រាសាទបាយ័នមានលក្ខណៈពិសេសខុសពីប្រាសាទអង្គរវត្តត្រង់ណា?",
      en: "How do the outer gallery bas-reliefs of Bayon uniquely differ from Angkor Wat?",
    },
    options: [
      { km: "បាយ័នឆ្លាក់តែរូបផ្កាឈូក", en: "Bayon only carves lotus flowers" },
      { km: "បាយ័នឆ្លាក់ពីជីវភាពរស់នៅប្រចាំថ្ងៃរបស់ប្រជារាស្ត្រ ទីផ្សារ និងសង្គ្រាមជើងទឹកពិតប្រាកដ", en: "Bayon vividly documents everyday Khmer life, markets, and real naval battles" },
      { km: "បាយ័នគ្មានចម្លាក់ជញ្ជាំងទេ", en: "Bayon has blank gallery walls" },
      { km: "បាយ័នសាងសង់ពីឈើទាំងស្រុង", en: "Bayon was built solely of timber" },
    ],
    correctIndex: 1,
    explanation: {
      km: "ខណៈអង្គរវត្តផ្តោតលើរឿងទេវកថា (រាមកេរ្តិ៍ មហាភារតៈ) បាយ័នកត់ត្រាជីវិតពិតរបស់ប្រជាជនខ្មែរ៖ ការលក់ដូរ ការដាំបាយ ការប្រកួត និងទូកចម្បាំង។",
      en: "While Angkor Wat emphasizes Hindu epics, Bayon is a living documentary of ordinary Cambodians—cooking, trading, celebrating, and defending Tonle Sap.",
    },
  },
];

export interface AngkorRole {
  id: string;
  title: BiText;
  khmerRank: string;
  eraBadge: BiText;
  kingPatron: BiText;
  motto: BiText;
  description: BiText;
  sealSymbol: "lotus" | "chakra" | "naga" | "garuda";
}

export const ANGKOR_ROLES: AngkorRole[] = [
  {
    id: "hydraulic-master",
    title: { km: "វិស្វករធារាសាស្ត្រអង្គរ", en: "Master Hydraulic Engineer" },
    khmerRank: "មហាវិស្វករបារាយណ៍",
    eraBadge: { km: "យុគធារាសាស្ត្រ · គ.ស. ៨៨៩–១១៥០", en: "HYDRAULIC ERA · 889–1150 CE" },
    kingPatron: { km: "ព្រះបាទយសោវរ្ម័នទី១ & សូរ្យវរ្ម័នទី២", en: "Yasovarman I & Suryavarman II" },
    motto: { km: "គ្រប់គ្រងទឹក គឺគ្រប់គ្រងជីវិតនៃចក្រភព", en: "Master the waters, sustain an empire." },
    description: {
      km: "អ្នកជាអ្នកគិតប្រកបដោយប្រព័ន្ធ និងចក្ខុវិស័យវែងឆ្ងាយ ដូចវិស្វករដែលជីកបារាយណ៍ និងកសិណទឹក ១៩០ ម៉ែត្រ ទ្រទ្រង់ថ្ម ៥ លានតោន។",
      en: "A strategic systems thinker—like the masterminds who designed Angkor's barays and 190m cosmic moat to hold five million tons of stone.",
    },
    sealSymbol: "naga",
  },
  {
    id: "royal-sculptor",
    title: { km: "មេជាងចម្លាក់ថ្មភក់រាជវាំង", en: "Royal Master Sculptor" },
    khmerRank: "មហាសិល្បករថ្មភក់",
    eraBadge: { km: "យុគសិល្បៈកោះកេរ្តិ៍ & បាយ័ន", en: "KOH KER & BAYON ARTISTRY" },
    kingPatron: { km: "ព្រះបាទជ័យវរ្ម័នទី៤ & ជ័យវរ្ម័នទី៧", en: "Jayavarman IV & Jayavarman VII" },
    motto: { km: "ដកដង្ហើមដាក់ជីវិត និងស្នាមញញឹមលើថ្មភក់អមតៈ", en: "Breathing eternal soul and compassion into living stone." },
    description: {
      km: "អ្នកមានភ្នែកមើលឃើញសោភ័ណភាពល្អិតល្អន់ និងចិត្តអត់ធ្មត់ ដូចជាងឯកដែលឆ្លាក់អប្សរា ៣.០០០ អង្គ និងព្រះភ័ក្ត្រញញឹម ២១៦។",
      en: "Detail-obsessed and soulful—like the artisans who carved 3,000 unique Apsaras and the 216 serene faces of Bayon without mortar.",
    },
    sealSymbol: "lotus",
  },
  {
    id: "temple-astronomer",
    title: { km: "តារាវិទូប្រាសាទភ្នំ", en: "Royal Temple Astronomer" },
    khmerRank: "ព្រាហ្មណ៍តារាសាស្ត្រអង្គរ",
    eraBadge: { km: "អ័ក្សសមរាត្រី · គ.ស. ១១១៣–១១៥០", en: "EQUINOX AXIS · 1113–1150 CE" },
    kingPatron: { km: "ព្រះបាទសូរ្យវរ្ម័នទី២", en: "King Suryavarman II" },
    motto: { km: "ភ្ជាប់ផ្ទៃមេឃ និងផែនដីតាមរយៈធរណីមាត្រពិសិដ្ឋ", en: "Aligning heaven and earth through sacred geometry." },
    description: {
      km: "អ្នកចូលចិត្តភាពជាក់លាក់ វិទ្យាសាស្ត្រ និងអត្ថន័យជ្រាលជ្រៅ ដូចអ្នកប្រាជ្ញដែលគណនាឱ្យព្រះអាទិត្យរះចំកំពូលប្រាង្គកណ្តាលអង្គរវត្ត។",
      en: "Analytical and visionary—like the scholars who calibrated Angkor Wat's dimensions to solar cycles and the equinox sunrise.",
    },
    sealSymbol: "chakra",
  },
  {
    id: "tonle-sap-admiral",
    title: { km: "មេទ័ពការពារចក្រភព", en: "Admiral of Tonle Sap" },
    khmerRank: "មហាសេនាបតីជើងទឹក",
    eraBadge: { km: "យុគរំដោះមហានគរ · គ.ស. ១១៨១", en: "LIBERATION ERA · 1181 CE" },
    kingPatron: { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "King Jayavarman VII" },
    motto: { km: "ភាពក្លាហាន វិន័យ និងសេចក្ដីមេត្តាចំពោះប្រជារាស្ត្រ", en: "Courage in battle, compassion for every citizen." },
    description: {
      km: "អ្នកមានភាពជាអ្នកដឹកនាំម៉ឺងម៉ាត់ និងស្មារតីការពារសហគមន៍ ដូចមេទ័ពជើងទឹកបឹងទន្លេសាបដែលរំដោះអង្គរ និងកសាងសន្តិភាព។",
      en: "Bold, decisive, and protective—like the Tonle Sap naval commanders who unified the empire and guarded the royal highways.",
    },
    sealSymbol: "garuda",
  },
];

/* =========================================================================
   05. SMART SIEM REAP & KOH KER VISITOR COMPANION
   ========================================================================= */

export interface VisitorRoute {
  id: string;
  badge: BiText;
  title: BiText;
  duration: BiText;
  distance: BiText;
  bestFor: BiText;
  stops: {
    time: BiText;
    place: BiText;
    tip: BiText;
    linkedMonumentId?: MonumentId;
  }[];
}

export const VISITOR_ITINERARIES: VisitorRoute[] = [
  {
    id: "small-circuit",
    badge: { km: "ផ្លូវពេញនិយម · ១ ថ្ងៃ", en: "ESSENTIAL · 1 DAY" },
    title: { km: "វង់តូចអង្គរ៖ អង្គរវត្ត · បាយ័ន · តាព្រហ្ម", en: "Classic Small Circuit: Angkor Wat, Bayon & Ta Prohm" },
    duration: { km: "០៥:១៥ ព្រឹក — ០៥:៣០ ល្ងាច", en: "5:15 AM — 5:30 PM" },
    distance: { km: "១៧ គីឡូម៉ែត្រ", en: "17 km loop" },
    bestFor: { km: "ភ្ញៀវមកលើកដំបូង និងការថតរូបពន្លឺថ្ងៃរះ", en: "First-time visitors & sunrise photography" },
    stops: [
      {
        time: { km: "០៥:៣០ ព្រឹក", en: "5:30 AM" },
        place: { km: "ស្រះទឹកខាងជើង ប្រាសាទអង្គរវត្ត", en: "Angkor Wat North Reflection Pond" },
        tip: {
          km: "មកដល់មុនថ្ងៃរះ ៣០ នាទី។ ក្រោយថ្ងៃរះ ចូលមើលថែវកូរសមុទ្រទឹកដោះនៅទិសខាងកើត មុនពេលមានមនុស្សច្រើន។",
          en: "Arrive 30 min before dawn. Immediately explore the East Gallery (Churning of the Ocean of Milk) while crowds eat breakfast.",
        },
        linkedMonumentId: "angkor-wat",
      },
      {
        time: { km: "១០:០០ ព្រឹក", en: "10:00 AM" },
        place: { km: "ខ្លោងទ្វារខាងត្បូង អង្គរធំ និងប្រាសាទបាយ័ន", en: "Angkor Thom South Gate & The Bayon" },
        tip: {
          km: "ឈប់ថតរូបស្ពាននាគកូរសមុទ្រទឹកដោះនៅខ្លោងទ្វារខាងត្បូង រួចដើរមើលថែវជីវភាពប្រជារាស្ត្រជាន់ក្រោមបាយ័ន។",
          en: "Pause at the South Gate Churning bridge, then walk Bayon's outer south gallery to spot the Tonle Sap naval battle.",
        },
        linkedMonumentId: "bayon",
      },
      {
        time: { km: "០២:៣០ រសៀល", en: "2:30 PM" },
        place: { km: "ប្រាសាទតាព្រហ្ម និងបន្ទាយក្ដី", en: "Ta Prohm & Banteay Kdei" },
        tip: {
          km: "ពេលរសៀលមានម្លប់ដើមឈើធំៗត្រជាក់ និងពន្លឺចាំងកាត់ឫសដើមស្ពុងស្អាតបំផុត។",
          en: "Afternoon canopy shade keeps Ta Prohm cooler while warm angled sunlight illuminates the giant silk-cotton roots.",
        },
      },
    ],
  },
  {
    id: "koh-ker-unesco",
    badge: { km: "បេតិកភណ្ឌ UNESCO ថ្មី · ១ ថ្ងៃ", en: "UNESCO EXPEDITION · 1 DAY" },
    title: { km: "ដំណើរផ្សងព្រេង៖ កោះកេរ្តិ៍ & បឹងមាលា", en: "Royal Pyramid Expedition: Koh Ker & Beng Mealea" },
    duration: { km: "០៧:៣០ ព្រឹក — ០៥:០០ ល្ងាច", en: "7:30 AM — 5:00 PM" },
    distance: { km: "១២០ គីឡូម៉ែត្រពីសៀមរាប", en: "120 km northeast of Siem Reap" },
    bestFor: { km: "អ្នកស្រឡាញ់ភាពស្ងប់ស្ងាត់ ប្រាសាទពីរ៉ាមីត និងធម្មជាតិ", en: "Quiet explorers, photographers & UNESCO collectors" },
    stops: [
      {
        time: { km: "០៩:០០ ព្រឹក", en: "9:00 AM" },
        place: { km: "ប្រាសាទបឹងមាលា", en: "Beng Mealea" },
        tip: {
          km: "ដើរលើស្ពានឈើកាត់ប្រាសាទព្រៃដែលជាគំរូប្លង់ដំបូងនៃប្រាសាទអង្គរវត្ត (ប្រើសំបុត្រអង្គរ Pass បាន)។",
          en: "Walk the elevated wooden walkways through the moss-draped prototype of Angkor Wat (included with Angkor Pass).",
        },
      },
      {
        time: { km: "១១:៣០ ព្រឹក", en: "11:30 AM" },
        place: { km: "ប្រាសាទធំ (ពីរ៉ាមីត ៧ ជាន់ កោះកេរ្តិ៍)", en: "Prasat Thom 7-Tier Pyramid · Koh Ker" },
        tip: {
          km: "ឡើងជណ្តើរឈើសុវត្ថិភាពដល់កំពូល ៣៦ ម៉ែត្រ ដើម្បីមើលទេសភាពព្រៃ ៣៦០° និងបារាយណ៍រហាល (សំបុត្រកោះកេរ្តិ៍ដាច់ដោយឡែក $15)។",
          en: "Ascend the safe timber staircase to the 36m summit for panoramic jungle views (separate Koh Ker pass).",
        },
        linkedMonumentId: "koh-ker",
      },
      {
        time: { km: "០២:០០ រសៀល", en: "2:00 PM" },
        place: { km: "ប្រាសាទប្រាំ និងប្រាសាទចិន", en: "Prasat Pram & Prasat Chen" },
        tip: {
          km: "ទស្សនាប្រាសាទប្រាំដែលដើមជ្រៃដុះគ្របដណ្តប់ និងជើងទម្រដើមនៃរូបសំណាកទុរយោធន៍ដែលទើបត្រឡប់មកកម្ពុជា។",
          en: "See strangler-fig wrapped Prasat Pram and the original pedestals of the repatriated Prasat Chen warriors.",
        },
      },
    ],
  },
  {
    id: "grand-banteay-srei",
    badge: { km: "សិល្បៈ & ធារាសាស្ត្រ · ១ ថ្ងៃ", en: "ART & WATER · 1 DAY" },
    title: { km: "វង់ធំ៖ ព្រះខ័ន · នាគព័ន្ធ · បន្ទាយស្រី", en: "Grand Circuit: Preah Khan, Neak Pean & Banteay Srei" },
    duration: { km: "០៧:៣០ ព្រឹក — ០៤:៣០ ល្ងាច", en: "7:30 AM — 4:30 PM" },
    distance: { km: "៧៥ គីឡូម៉ែត្រ", en: "75 km round-trip" },
    bestFor: { km: "អ្នកស្រឡាញ់ចម្លាក់ល្អិត និងប្រវត្តិមន្ទីរពេទ្យបុរាណ", en: "Carving lovers & ancient medical heritage" },
    stops: [
      {
        time: { km: "០៨:១៥ ព្រឹក", en: "8:15 AM" },
        place: { km: "ប្រាសាទបន្ទាយស្រី (ថ្មភក់ផ្កាឈូក)", en: "Banteay Srei (Pink Sandstone)" },
        tip: {
          km: "ទៅព្រឹកព្រលឹម ដើម្បីឱ្យពន្លឺព្រះអាទិត្យចាំងពណ៌ផ្កាឈូកលើថ្មភក់ដ៏ស្រស់ស្អាត និងមិនទាន់ក្ដៅ។",
          en: "Morning sunlight makes the pink sandstone glow richly before tour buses arrive around 10 AM.",
        },
      },
      {
        time: { km: "១១:០០ ព្រឹក", en: "11:00 AM" },
        place: { km: "ប្រាសាទនាគព័ន្ធ (កោះមន្ទីរពេទ្យបុរាណ)", en: "Neak Pean (Island Healing Sanctuary)" },
        tip: {
          km: "ដើរឆ្លងស្ពានឈើលើបារាយណ៍ជ័យតដាក ទៅកាន់កោះព្យាបាលជំងឺដោយទឹកពិសិដ្ឋរបស់ព្រះបាទជ័យវរ្ម័នទី៧។",
          en: "Cross the boardwalk over Jayatataka Baray to Jayavarman VII's symbolic hydrotherapy island temple.",
        },
      },
      {
        time: { km: "០២:៣០ រសៀល", en: "2:30 PM" },
        place: { km: "ប្រាសាទព្រះខ័ន", en: "Preah Khan" },
        tip: {
          km: "ប្រាសាទឧទ្ទិសដល់ព្រះបិតារបស់ព្រះបាទជ័យវរ្ម័នទី៧ ដែលមានសសរមូល ២ ជាន់ដ៏កម្រក្នុងស្ថាបត្យកម្មខ្មែរ។",
          en: "Dedicated to Jayavarman VII's father; don't miss the rare two-story round-columned pavilion.",
        },
      },
    ],
  },
];

/* =========================================================================
   06. KHMER HISTORIAN KNOWLEDGE ENGINE (BILINGUAL Q&A)
   ========================================================================= */

export interface HistorianEntry {
  id: string;
  keywords: string[];
  question: BiText;
  answer: BiText;
  keyFacts: BiText[];
  action?: {
    label: BiText;
    tab?: HeritageTabId;
    monumentId?: MonumentId;
  };
}

export const HISTORIAN_KB: HistorianEntry[] = [
  {
    id: "west-facing",
    keywords: ["west", "face", "facing", "vishnu", "លិច", "ទិស", "បែរមុខ", "អង្គរវត្ត", "វិស្ណុ"],
    question: {
      km: "ហេតុអ្វីប្រាសាទអង្គរវត្តបែរមុខទៅទិសខាងលិច?",
      en: "Why does Angkor Wat face West?",
    },
    answer: {
      km: "ប្រាសាទអង្គរវត្តបែរមុខទៅទិសខាងលិចដោយសារមូលហេតុសំខាន់ ៣៖ (១) ឧទ្ទិសដល់ព្រះវិស្ណុ ដែលក្នុងទេវកថាផ្សារភ្ជាប់នឹងទិសខាងលិច (២) សាងសង់ជាមហាប្រាសាទរាជ្យ និងទីតម្កល់ព្រះបរមអដ្ឋិធាតុរបស់ព្រះបាទសូរ្យវរ្ម័នទី២ និង (៣) ដើម្បីឱ្យទស្សនិកជនដើរចូលពីទិសខាងលិចអាចមើលឃើញព្រះអាទិត្យរះចំកំពូលប្រាង្គកណ្តាលនៅថ្ងៃសមរាត្រី។",
      en: "Angkor Wat faces West for three interwoven reasons: (1) it was dedicated to Vishnu, whose cardinal direction is the West; (2) it doubled as Suryavarman II's grand royal funerary temple; and (3) approaching from the West frames the rising Equinox sun directly atop the 65m central lotus tower.",
    },
    keyFacts: [
      { km: "ចម្លាក់ថែវជាន់ទី១ ត្រូវដើរទស្សនាបញ្ច្រាសទ្រនិចនាឡិកា (Prasavya) តាមពិធីបុណ្យរាជ្យ។", en: "Its bas-reliefs are read counter-clockwise (prasavya), reinforcing its royal funerary purpose." },
      { km: "ព្រះអាទិត្យលិចចាំងពន្លឺពណ៌មាសពេញខ្លោងទ្វារខាងលិច និងកំពូលប្រាង្គទាំង ៥ យ៉ាងអស្ចារ្យ។", en: "Golden afternoon sunlight illuminates the entire western facade and five lotus towers." },
    ],
    action: {
      label: { km: "សាកល្បងកម្មវិធីព្រះអាទិត្យរះសមរាត្រី", en: "Try Equinox Sun Simulator" },
      tab: "equinox",
    },
  },
  {
    id: "bac-ii-essay",
    keywords: ["bac", "exam", "essay", "grade 12", "បាក់ឌុប", "ប្រឡង", "តែងសេចក្ដី", "ប្រៀបធៀប", "សូរ្យវរ្ម័ន", "ជ័យវរ្ម័ន"],
    question: {
      km: "សង្ខេបសំខាន់ៗសម្រាប់ត្រៀមប្រឡងបាក់ឌុប៖ ប្រៀបធៀបស្នាដៃព្រះបាទសូរ្យវរ្ម័នទី២ និងជ័យវរ្ម័នទី៧",
      en: "Bac II Study Outline: Compare Suryavarman II vs. Jayavarman VII",
    },
    answer: {
      km: "សម្រាប់តែងសេចក្ដីបាក់ឌុប ត្រូវបែងចែកជា ៣ ចំណុចធំៗ៖\n• សាសនា៖ ព្រះបាទសូរ្យវរ្ម័នទី២ (១១១៣–១១៥០) កាន់ព្រហ្មញ្ញសាសនា (វិស្ណុនិយម) រីឯព្រះបាទជ័យវរ្ម័នទី៧ (១១៨១–១២១៩) កាន់ព្រះពុទ្ធសាសនាមហាយាន។\n• ស្ថាបត្យកម្ម៖ សូរ្យវរ្ម័នទី២ កសាងអង្គរវត្ត បឹងមាលា ធម្មនន្ទ ចៅសាយទេវតា។ ជ័យវរ្ម័នទី៧ កសាងក្រុងអង្គរធំ បាយ័ន តាព្រហ្ម ព្រះខ័ន បន្ទាយឆ្មារ។\n• សង្គមកិច្ច៖ ជ័យវរ្ម័នទី៧ លេចធ្លោខ្លាំងខាងសង្គមកិច្ច ដោយសាងសង់មន្ទីរពេទ្យ ១០២ កន្លែង (អរោគ្យសាលា) និងធម្មសាលា ១២១ តាមផ្លូវរាជ្យ។",
      en: "For Grade 12 Bac II essays, structure around 3 pillars:\n• Religion: Suryavarman II (1113–1150) championed Vaishnavite Hinduism; Jayavarman VII (1181–1219) established Mahayana Buddhism emphasizing compassion.\n• Architecture: Suryavarman II built Angkor Wat & Beng Mealea; Jayavarman VII built Angkor Thom, Bayon, Ta Prohm, Preah Khan & Banteay Chhmar.\n• Public Welfare: Jayavarman VII pioneered social infrastructure with 102 free hospitals (Arogyasala) and 121 highway rest houses.",
    },
    keyFacts: [
      { km: "កុំភ្លេចកត់ត្រាឆ្នាំកំណើតអង្គរ (៨០២) ឆ្នាំឡើងសោយរាជ្យ (១១១៣ / ១១៨១) និងឆ្នាំផ្លាស់រាជធានី (១៤៣១)។", en: "Key exam dates: 802 CE (Founding), 1113 CE (Suryavarman II), 1181 CE (Jayavarman VII), 1431 CE (Court shift)." },
    ],
    action: {
      label: { km: "សាកល្បងល្បងប្រាជ្ញាបាក់ឌុប", en: "Take Bac II History Quiz" },
      tab: "quiz",
    },
  },
  {
    id: "hydraulic-engineering",
    keywords: ["water", "baray", "moat", "hydraulic", "sand", "foundation", "ទឹក", "កសិណ", "បារាយណ៍", "ធារាសាស្ត្រ", "គ្រឹះ"],
    question: {
      km: "តើប្រព័ន្ធធារាសាស្ត្រអង្គរ និងកសិណទឹកដំណើរការយ៉ាងដូចម្ដេច?",
      en: "How did Angkor's hydraulic engineering & moats work?",
    },
    answer: {
      km: "អង្គរគឺជា «ទីក្រុងធារាសាស្ត្រ» ដ៏ធំបំផុតក្នុងពិភពលោកមុនសម័យឧស្សាហកម្ម។ វិស្វករខ្មែរជីកបារាយណ៍ធំៗ (បារាយណ៍ទឹកថ្លាប្រវែង ៨ គ.ម) ដើម្បីស្តុកទឹកភ្លៀងមូសុង និងបង្ហូរចូលប្រឡាយស្រោចស្រពស្រែបាន ២–៣ ដងក្នុងមួយឆ្នាំ។ ជាពិសេស កសិណទឹកទទឹង ១៩០ ម៉ែត្រជុំវិញអង្គរវត្ត ជួយរក្សាកម្រិតទឹកក្រោមដីឱ្យថេរ ការពារគ្រឹះដីខ្សាច់មិនឱ្យស្រុតក្រោមទម្ងន់ថ្ម ៥ លានតោន។",
      en: "Angkor was the pre-industrial world's largest hydraulic city. Giant reservoirs like the 8 km West Baray harvested monsoon runoff for year-round rice irrigation. Crucially, Angkor Wat's 190m-wide moat kept the sandy subsoil uniformly saturated year-round so its 5-million-ton sandstone towers would never sink or crack.",
    },
    keyFacts: [
      { km: "បណ្តាញប្រឡាយក៏ត្រូវបានប្រើសម្រាប់បណ្ដែតក្បូនដឹកដុំថ្មភក់ពីភ្នំគូលែនចម្ងាយជាង ៤០ គ.ម ផងដែរ។", en: "Canals doubled as heavy-freight waterways floating sandstone blocks 40+ km from Phnom Kulen." },
    ],
    action: {
      label: { km: "ទស្សនាវីដេអូ 3D ការសាងសង់អង្គរវត្ត", en: "Watch Angkor Wat 3D Build" },
      monumentId: "angkor-wat",
    },
  },
  {
    id: "koh-ker-story",
    keywords: ["koh ker", "pyramid", "prasat thom", "jayavarman iv", "កោះកេរ្តិ៍", "ប្រាសាទធំ", "ពីរ៉ាមីត", "ជ័យវរ្ម័នទី៤"],
    question: {
      km: "ហេតុអ្វីប្រាសាទកោះកេរ្តិ៍មានរាងពីរ៉ាមីត ៧ ជាន់ និងល្បីល្បាញខាងចម្លាក់?",
      en: "What makes Koh Ker's 7-tier pyramid & statues so unique?",
    },
    answer: {
      km: "នៅឆ្នាំ គ.ស. ៩២១ ព្រះបាទជ័យវរ្ម័នទី៤ បានផ្លាស់រាជធានីទៅកោះកេរ្តិ៍រយៈពេល ២៣ ឆ្នាំ។ ព្រះអង្គបានបង្កើតស្ថាបត្យកម្មដ៏ក្លាហានប្លែកពីគេ គឺប្រាសាទធំរាងពីរ៉ាមីត ៧ ជាន់ កម្ពស់ ៣៦ ម៉ែត្រ ដែលធ្លាប់តម្កល់សិវលិង្គត្រិភុវនេស្វរៈនៅលើកំពូល។ រចនាបថចម្លាក់កោះកេរ្តិ៍មានទំហំធំ និងចលនារស់រវើកដូចមនុស្សពិត ហើយកោះកេរ្តិ៍ត្រូវបានចុះបញ្ជីបេតិកភណ្ឌពិភពលោក UNESCO នៅឆ្នាំ ២០២៣។",
      en: "In 921 CE, Jayavarman IV shifted the imperial capital to Koh Ker for 23 bold years. He erected Prasat Thom—a singular 36m 7-tiered stepped pyramid crowned by the giant Tribhuvanesvara Shiva Linga—and ushered in dynamic, life-sized sandstone sculpture. Koh Ker became a UNESCO World Heritage Site in 2023.",
    },
    keyFacts: [
      { km: "នៅចំកណ្តាលប្រាសាទធំមានអណ្តូងបញ្ឈរដ៏អាថ៌កំបាំងចុះពីកំពូលដល់បាតគ្រឹះ។", en: "A mysterious vertical shaft runs straight down the heart of the 36m pyramid." },
    ],
    action: {
      label: { km: "ទស្សនាវីដេអូ 3D ការសាងសង់កោះកេរ្តិ៍", en: "Watch Koh Ker 3D Build" },
      monumentId: "koh-ker",
    },
  },
  {
    id: "repatriation-story",
    keywords: ["loot", "stolen", "return", "repatriat", "statue", "museum", "gold", "វិលត្រឡប់", "រតនសម្បត្តិ", "សារមន្ទីរ", "លួច", "មាស"],
    question: {
      km: "តើកម្ពុជាបានទទួលរតនសម្បត្តិបុរាណត្រឡប់មកវិញប៉ុន្មានហើយ?",
      en: "How many looted Khmer treasures have returned home to Cambodia?",
    },
    answer: {
      km: "ចាប់ពីឆ្នាំ ១៩៩៦ រហូតមកដល់បច្ចុប្បន្ន កម្ពុជាបានទទួលរតនសម្បត្តិវប្បធម៌ជាតិត្រឡប់មកមាតុភូមិវិញជាង ២.២០០ វត្ថុ រួមមានរូបសំណាកអ្នកចម្បាំងកោះកេរ្តិ៍ (ទុរយោធន៍ ភីមៈ ព្រះស្កន្ទគង់លើក្ងោក) គ្រឿងអលង្ការមាសរាជវង្សអង្គរ ៧៧ ឈុត និងរូបសំណាកពីសារមន្ទីរ The Met ញូវយ៉ក។ វត្ថុទាំងនេះកំពុងត្រូវបានថែរក្សា និងដាក់តាំងនៅសារមន្ទីរជាតិភ្នំពេញ។",
      en: "Since 1996, Cambodia has successfully repatriated over 2,200 looted treasures—including Koh Ker's Mahabharata warriors (Duryodhana & Bhima), Skanda on Peacock, 77 royal Angkorian gold jewels, and 14 masterworks from The Met. Many have been physically matched to their original temple pedestals and are displayed at the National Museum in Phnom Penh.",
    },
    keyFacts: [
      { km: "ការត្រឡប់មកវិញនៃរូបសំណាកទាំងនេះ គឺជាយុត្តិធម៌វប្បធម៌ និងមោទនភាពដ៏ធំធេងសម្រាប់យុវជនខ្មែរ។", en: "These homecomings represent cultural justice, healing, and renewed national pride." },
    ],
    action: {
      label: { km: "បើកវិចិត្រសាលរតនសម្បត្តិវិលត្រឡប់", en: "Open Returning Home Gallery" },
      tab: "repatriation",
    },
  },
  {
    id: "decline-1431",
    keywords: ["decline", "fall", "1431", "abandon", "climate", "drought", "ធ្លាក់ចុះ", "១៤៣១", "បោះបង់", "ភ្នំពេញ", "ពញាយ៉ាត"],
    question: {
      km: "ហេតុអ្វីបានជាព្រះមហាក្សត្រខ្មែរផ្លាស់រាជធានីចេញពីអង្គរនៅឆ្នាំ ១៤៣១?",
      en: "Why did the Khmer royal court shift south from Angkor around 1431 CE?",
    },
    answer: {
      km: "អ្នកប្រវត្តិសាស្ត្រសម័យទំនើបរកឃើញថា មិនមែនដោយសារតែសង្គ្រាមមួយមុខឡើយ ប៉ុន្តែជាការរួមផ្សំនៃកត្តា ៣៖ (១) ការប្រែប្រួលអាកាសធាតុខ្លាំង (គ្រោះរាំងស្ងួតដ៏យូរ ឆ្លាស់គ្នានឹងទឹកជំនន់ធំបំផ្លាញប្រព័ន្ធបារាយណ៍) (២) ការកើនឡើងនៃពាណិជ្ជកម្មតាមផ្លូវសមុទ្រ ដែលធ្វើឱ្យតំបន់ទន្លេចតុមុខ (ភ្នំពេញ) មានអំណោយផលសេដ្ឋកិច្ចជាង និង (៣) សម្ពាធសង្គ្រាមពីនគរជិតខាង។ ទោះជាយ៉ាងណា អង្គរវត្តមិនដែលត្រូវបានបោះបង់ចោលឡើយ ព្រះសង្ឃ និងប្រជាជនខ្មែរតែងថែរក្សាជានិច្ច។",
      en: "Modern archaeology reveals a three-part transformation rather than sudden collapse: (1) megadroughts alternating with extreme monsoons damaged Angkor's intricate hydraulic network; (2) booming maritime trade favored river-port capitals like Chaktomuk (Phnom Penh); and (3) regional military pressure. Crucially, Angkor Wat itself was never abandoned—Cambodian monks and pilgrims cared for it continuously.",
    },
    keyFacts: [
      { km: "ការសិក្សាវង់ដើមឈើបុរាណបង្ហាញពីគ្រោះរាំងស្ងួតធ្ងន់ធ្ងរនៅសតវត្សរ៍ទី១៤–១៥។", en: "Tree-ring paleoclimate records confirm severe decades-long megadroughts in the 14th–15th centuries." },
    ],
    action: {
      label: { km: "មើលផែនទីចក្រភព ៨០២–១៤៣១", en: "Explore Empire Map 802–1431" },
      tab: "map",
    },
  },
];
