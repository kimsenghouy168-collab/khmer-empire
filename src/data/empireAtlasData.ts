import { MonumentId } from "@/data/monumentExpeditions";
import { ERA_TERRITORY_GEO } from "@/data/empireAtlasGeo";

export interface BiText {
  km: string;
  en: string;
}

export interface AtlasSite {
  id: string;
  name: BiText;
  region: BiText;
  yearBuilt: number;
  yearLabel: BiText;
  king: BiText;
  category: "capital" | "temple" | "sacred" | "provincial" | "outpost";
  /** Real WGS84 [longitude, latitude] coordinates */
  coords: [number, number];
  coordsDisplay: string;
  photo?: string;
  summary: BiText;
  fact: BiText;
  linkedMonumentId?: MonumentId;
  unesco?: boolean;
  isGreaterAngkor?: boolean;
  /** Secondary archaeological outpost on the imperial frontier */
  isOutpost?: boolean;
  /** Label priority (higher = shown first during collision decluttering) */
  labelPriority?: number;
  /** Preferred label offset direction at regional zoom to prevent crowding */
  labelPlacement?: "top" | "bottom" | "left" | "right";
}

export interface AtlasRegionLabel {
  id: string;
  name: BiText;
  subtitle: BiText;
  coords: [number, number];
  tier: "heartland" | "province" | "vassal";
}

export interface AtlasEra {
  id: string;
  year: number;
  yearLabel: BiText;
  king: BiText;
  capital: BiText;
  eraTitle: BiText;
  summary: BiText;
  areaLabel: BiText;
  hospitalsCount: number;
  restHousesCount: number;
  /** 10m-coastline-clipped Direct Imperial Administration ring [lng, lat][] */
  territoryRing: [number, number][];
  /** 10m-coastline-clipped Outer Mandala Vassal & Tributary Sphere ring [lng, lat][] */
  mandalaRing: [number, number][];
  activeSiteIds: string[];
  activeHighwayIds: string[];
  activeRegionIds: string[];
}

export interface AtlasHighway {
  id: string;
  name: BiText;
  shortName: BiText;
  lengthKm: number;
  restHouses: number;
  /** Route type: paved raised-earth royal highway vs. navigable hydraulic/maritime artery */
  kind: "imperial-road" | "hydraulic-corridor";
  coordinates: [number, number][];
  /** Key archaeological waystations (dharmasalas, bridges, mountain passes) */
  stations: { coords: [number, number]; name: BiText }[];
}

export const ATLAS_SITES: AtlasSite[] = [
  {
    id: "angkor-wat",
    name: { km: "ប្រាសាទអង្គរវត្ត", en: "Angkor Wat" },
    region: { km: "សៀមរាប · កម្ពុជា", en: "Siem Reap, Cambodia" },
    yearBuilt: 1113,
    yearLabel: { km: "គ.ស. ១១១៣–១១៥០", en: "1113–1150 CE" },
    king: { km: "ព្រះបាទសូរ្យវរ្ម័នទី២", en: "King Suryavarman II" },
    category: "capital",
    coords: [103.867, 13.4125],
    coordsDisplay: "13.4125° N, 103.8670° E",
    photo: "/assets/temples/angkor-wat.jpg",
    summary: {
      km: "សំណង់សាសនាធំបំផុតលើពិភពលោក គ្របដណ្ដប់លើផ្ទៃដី ១៦២,៦ ហិកតា ឧទ្ទិសដល់ព្រះវិស្ណុ និងគណនាតាមតារាសាស្ត្រឱ្យព្រះអាទិត្យរះចំកំពូលប្រាង្គកណ្តាលនៅថ្ងៃសមរាត្រី។",
      en: "The largest religious monument on Earth spanning 162.6 hectares, dedicated to Vishnu and engineered so the equinox sunrise crowns its 65-meter central lotus tower.",
    },
    fact: {
      km: "ថ្មភក់ប្រមាណ ៥ លានតោន ផ្គុំដោយមិនប្រើបាយអ ទ្រទ្រង់ដោយកសិណទឹកទទឹង ១៩០ ម៉ែត្រ។",
      en: "~5 million tons of mortarless sandstone stabilized year-round by a 190m-wide cosmic moat.",
    },
    linkedMonumentId: "angkor-wat",
    unesco: true,
    isGreaterAngkor: true,
    labelPriority: 100,
    labelPlacement: "bottom",
  },
  {
    id: "bayon",
    name: { km: "ប្រាសាទបាយ័ន (អង្គរធំ)", en: "Bayon · Angkor Thom" },
    region: { km: "សៀមរាប · កម្ពុជា", en: "Siem Reap, Cambodia" },
    yearBuilt: 1181,
    yearLabel: { km: "គ.ស. ១១៨១–១២១៨", en: "1181–1218 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "King Jayavarman VII" },
    category: "capital",
    coords: [103.8589, 13.4412],
    coordsDisplay: "13.4412° N, 103.8589° E",
    photo: "/assets/temples/bayon.jpg",
    summary: {
      km: "ប្រាសាទរដ្ឋនៅចំកណ្តាលរាជធានីអង្គរធំ ៩ គ.ម² ដែលមានប្រាង្គ ៥៤ និងព្រះភ័ក្ត្រញញឹម ២១៦ បែរទតមើលទូទាំងចក្រភពខ្មែរ។",
      en: "State temple at the geometric center of walled 9 km² Angkor Thom, crowned by 54 towers and 216 serene smiling faces gazing across the empire.",
    },
    fact: {
      km: "ថែវខាងក្រៅប្រវែង ១,២ គ.ម ឆ្លាក់រូបមនុស្សជាង ១១.០០០ នាក់ រៀបរាប់ពីជីវភាពប្រជារាស្ត្រ និងសង្គ្រាមជើងទឹកបឹងទន្លេសាប។",
      en: "Its 1.2 km outer gallery carves 11,000+ figures of daily Khmer market life and the Tonle Sap naval victory.",
    },
    linkedMonumentId: "bayon",
    unesco: true,
    isGreaterAngkor: true,
    labelPriority: 95,
    labelPlacement: "top",
  },
  {
    id: "koh-ker",
    name: { km: "ប្រាសាទកោះកេរ្តិ៍ (ប្រាសាទធំ)", en: "Koh Ker · Prasat Thom" },
    region: { km: "ព្រះវិហារ · កម្ពុជា", en: "Preah Vihear, Cambodia" },
    yearBuilt: 921,
    yearLabel: { km: "គ.ស. ៩២១–៩៤៤", en: "921–944 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៤", en: "King Jayavarman IV" },
    category: "capital",
    coords: [104.5364, 13.783],
    coordsDisplay: "13.7830° N, 104.5364° E",
    photo: "/assets/temples/koh-ker.jpg",
    summary: {
      km: "រាជធានីបុរាណរយៈពេល ២៣ ឆ្នាំ និងជាបេតិកភណ្ឌពិភពលោក UNESCO (២០២៣) ដែលល្បីល្បាញដោយប្រាសាទធំរាងពីរ៉ាមីត ៧ ជាន់ កម្ពស់ ៣៦ ម៉ែត្រ។",
      en: "UNESCO-inscribed (2023) 10th-century royal capital famed for Prasat Thom, Southeast Asia's monumental 36-meter 7-tiered stepped pyramid.",
    },
    fact: {
      km: "រចនាបថចម្លាក់កោះកេរ្តិ៍មានចលនារស់រវើកអស្ចារ្យ ហើយរូបសំណាកជាច្រើនទើបត្រូវបានបញ្ជូនត្រឡប់មកកម្ពុជាវិញ។",
      en: "Dynamic life-sized Koh Ker sandstone sculptures lead Cambodia's historic international repatriations.",
    },
    linkedMonumentId: "koh-ker",
    unesco: true,
    labelPriority: 72,
    labelPlacement: "right",
  },
  {
    id: "phnom-kulen",
    name: { km: "ភ្នំគូលែន (មហេន្ទ្របវ៌ត)", en: "Phnom Kulen · Kbal Spean" },
    region: { km: "សៀមរាប · កម្ពុជា", en: "Siem Reap, Cambodia" },
    yearBuilt: 802,
    yearLabel: { km: "គ.ស. ៨០២", en: "802 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី២", en: "King Jayavarman II" },
    category: "sacred",
    coords: [104.1112, 13.5675],
    coordsDisplay: "13.5675° N, 104.1112° E",
    photo: "/assets/temples/phnom-kulen.jpg",
    summary: {
      km: "ទីតាំងកំណើតចក្រភពខ្មែរ ដែលព្រះបាទជ័យវរ្ម័នទី២ ប្រកាសឯករាជ្យជាចក្រវត្តិន៍ និងជាជួរភ្នំកាត់ដុំថ្មភក់សម្រាប់សាងសង់ប្រាសាទអង្គរវត្ត។",
      en: "Sacred birthplace of the Khmer Empire where Jayavarman II proclaimed sovereignty in 802 CE, and the sandstone quarry supplying Angkor.",
    },
    fact: {
      km: "ស្ទឹងលិង្គមួយពាន់ឆ្លាក់រូបលិង្គ និងទេវរូបនៅបាតស្ទឹងថ្ម ដើម្បីប្រសិទ្ធីទឹកហូរមកកាន់បារាយណ៍អង្គរ។",
      en: "The River of a Thousand Lingas sanctifies waters flowing directly south into Angkor's reservoirs.",
    },
    isGreaterAngkor: true,
    labelPriority: 70,
    labelPlacement: "top",
  },
  {
    id: "banteay-srei",
    name: { km: "ប្រាសាទបន្ទាយស្រី", en: "Banteay Srei" },
    region: { km: "សៀមរាប · កម្ពុជា", en: "Siem Reap, Cambodia" },
    yearBuilt: 967,
    yearLabel: { km: "គ.ស. ៩៦៧", en: "967 CE" },
    king: { km: "ព្រះបាទរាជេន្ទ្រវរ្ម័នទី២", en: "King Rajendravarman II" },
    category: "temple",
    coords: [103.9631, 13.5989],
    coordsDisplay: "13.5989° N, 103.9631° E",
    photo: "/assets/temples/banteay-srei.jpg",
    summary: {
      km: "ត្បូងពេជ្រនៃសិល្បៈខ្មែរ ឆ្លាក់លើថ្មភក់ពណ៌ផ្កាឈូករឹងល្អិតល្អន់បីដូចចម្លាក់ឈើ និងជាប្រាសាទដែលថែរក្សាក្បាច់ហោជាងបានល្អបំផុត។",
      en: "The 'Jewel of Khmer Art,' carved in fine hard pink sandstone with intricate deep-relief pediments rivaling miniature woodcarving.",
    },
    fact: {
      km: "សាងសង់ដោយព្រាហ្មណ៍យជ្ញវរាហៈ ជាព្រះរាជគ្រូរបស់ព្រះមហាក្សត្រ ឧទ្ទិសដល់ព្រះសិវៈ។",
      en: "Commissioned by royal scholar Yajnavaraha rather than directly by a monarch.",
    },
    unesco: true,
    isGreaterAngkor: true,
    labelPriority: 60,
    labelPlacement: "top",
  },
  {
    id: "ta-prohm",
    name: { km: "ប្រាសាទតាព្រហ្ម (រាជវិហារ)", en: "Ta Prohm · Rajavihara" },
    region: { km: "សៀមរាប · កម្ពុជា", en: "Siem Reap, Cambodia" },
    yearBuilt: 1186,
    yearLabel: { km: "គ.ស. ១១៨៦", en: "1186 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "King Jayavarman VII" },
    category: "temple",
    coords: [103.8891, 13.4348],
    coordsDisplay: "13.4348° N, 103.8891° E",
    photo: "/assets/temples/ta-prohm.jpg",
    summary: {
      km: "មហាវិទ្យាល័យពុទ្ធសាសនា និងវត្តរាជ្យឧទ្ទិសដល់ព្រះមាតា ដែលបច្ចុប្បន្នល្បីល្បាញទូទាំងពិភពលោកដោយឫសដើមស្ពុងធំៗឱបក្រសោបប្រាសាទ។",
      en: "Royal Buddhist monastery and university dedicated to Jayavarman VII's mother, famously embraced by colossal silk-cotton tree roots.",
    },
    fact: {
      km: "សិលាចារឹកតាព្រហ្មកត់ត្រាថា ធ្លាប់មានមនុស្សជិត ៨០.០០០ នាក់ រួមទាំងសង្ឃ គ្រូ និងនាដការីបម្រើការ។",
      en: "Its Sanskrit stele records 79,365 people—monks, scholars, and 615 dancers—supporting the sanctuary.",
    },
    unesco: true,
    isGreaterAngkor: true,
    labelPriority: 62,
    labelPlacement: "right",
  },
  {
    id: "preah-vihear",
    name: { km: "ប្រាសាទព្រះវិហារ", en: "Preah Vihear Temple" },
    region: { km: "ជួរភ្នំដងរែក · កម្ពុជា", en: "Dangrek Escarpment, Cambodia" },
    yearBuilt: 893,
    yearLabel: { km: "សតវត្សរ៍ទី៩–១២", en: "9th–12th Century CE" },
    king: { km: "ព្រះបាទយសោវរ្ម័នទី១ – សូរ្យវរ្ម័នទី២", en: "Yasovarman I – Suryavarman II" },
    category: "sacred",
    coords: [104.6803, 14.391],
    coordsDisplay: "14.3910° N, 104.6803° E",
    photo: "/assets/temples/preah-vihear.jpg",
    summary: {
      km: "មហាប្រាសាទលើកំពូលច្រាំងថ្មកម្ពស់ ៥២៥ ម៉ែត្រ នៃជួរភ្នំដងរែក លាតសន្ធឹងតាមអ័ក្សពិសិដ្ឋប្រវែង ៨០០ ម៉ែត្រ មើលឃើញវាលទំនាបកម្ពុជាដាច់កន្ទុយភ្នែក។",
      en: "Dramatic cliff-top UNESCO sanctuary perched 525m atop the Dangrek Mountains along an 800-meter stepped ceremonial axis.",
    },
    fact: {
      km: "ត្រូវបានចុះបញ្ជីជាសម្បត្តិបេតិកភណ្ឌពិភពលោក UNESCO នៅថ្ងៃទី ៧ ខែកក្កដា ឆ្នាំ ២០០៨។",
      en: "Inscribed as a UNESCO World Heritage Site on July 7, 2008.",
    },
    unesco: true,
    labelPriority: 84,
    labelPlacement: "top",
  },
  {
    id: "sambor-prei-kuk",
    name: { km: "សំបូរព្រៃគុក (ឦសានបុរៈ)", en: "Sambor Prei Kuk" },
    region: { km: "កំពង់ធំ · កម្ពុជា", en: "Kampong Thom, Cambodia" },
    yearBuilt: 616,
    yearLabel: { km: "សតវត្សរ៍ទី៧ (មុនអង្គរ)", en: "7th Century (Pre-Angkor)" },
    king: { km: "ព្រះបាទឦសានវរ្ម័នទី១", en: "King Ishanavarman I" },
    category: "sacred",
    coords: [105.0439, 12.8686],
    coordsDisplay: "12.8686° N, 105.0439° E",
    photo: "/assets/temples/sambor-prei-kuk.jpg",
    summary: {
      km: "រាជធានីនៃអាណាចក្រចេនឡា និងជាគ្រឹះស្ថាបត្យកម្មប្រាសាទឥដ្ឋប្រាំបីជ្រុងដំបូងគេបង្អស់មុនសម័យអង្គរ។",
      en: "Ancient Chenla capital preserving over 100 octagonal brick sanctuaries that laid the architectural blueprint for Angkor.",
    },
    fact: {
      km: "ចុះបញ្ជីជាបេតិកភណ្ឌពិភពលោក UNESCO ក្នុងឆ្នាំ ២០១៧។",
      en: "Inscribed as a UNESCO World Heritage Site in 2017.",
    },
    unesco: true,
    labelPriority: 82,
    labelPlacement: "bottom",
  },
  {
    id: "beng-mealea",
    name: { km: "ប្រាសាទបឹងមាលា", en: "Beng Mealea" },
    region: { km: "សៀមរាប · កម្ពុជា", en: "Siem Reap, Cambodia" },
    yearBuilt: 1110,
    yearLabel: { km: "ដើមសតវត្សរ៍ទី១២", en: "Early 12th Century" },
    king: { km: "ព្រះបាទសូរ្យវរ្ម័នទី២", en: "King Suryavarman II" },
    category: "temple",
    coords: [104.2378, 13.4767],
    coordsDisplay: "13.4767° N, 104.2378° E",
    photo: "/assets/temples/beng-mealea.jpg",
    summary: {
      km: "ប្រាសាទថ្មភក់ដ៏ធំសម្បើមនៅតាមផ្លូវរាជ្យខាងកើត ដែលអ្នកបុរាណវិទ្យាជឿថាជាគំរូប្លង់ដំបូងមុនសាងសង់ប្រាសាទអង្គរវត្ត។",
      en: "Vast jungle-draped sandstone temple on the Royal East Highway, widely considered the architectural prototype for Angkor Wat.",
    },
    fact: {
      km: "ព័ទ្ធជុំវិញដោយកសិណទឹកប្រវែង ១,២ គ.ម និងថែវកាកបាទស្រដៀងអង្គរវត្ត។",
      en: "Framed by a 1.2 km moat with cruciform galleries mirroring Angkor Wat's plan.",
    },
    labelPriority: 58,
    labelPlacement: "right",
  },
  {
    id: "banteay-chhmar",
    name: { km: "ប្រាសាទបន្ទាយឆ្មារ", en: "Banteay Chhmar" },
    region: { km: "បន្ទាយមានជ័យ · កម្ពុជា", en: "Banteay Meanchey, Cambodia" },
    yearBuilt: 1190,
    yearLabel: { km: "ចុងសតវត្សរ៍ទី១២", en: "Late 12th Century" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "King Jayavarman VII" },
    category: "temple",
    coords: [103.0992, 14.0706],
    coordsDisplay: "14.0706° N, 103.0992° E",
    photo: "/assets/temples/banteay-chhmar.jpg",
    summary: {
      km: "មហាប្រាសាទភាគពាយ័ព្យដែលល្បីល្បាញដោយចម្លាក់ព្រះពោធិសត្វលោកេស្វរៈដៃច្រើនដ៏កម្រ និងរឿងរ៉ាវសង្គ្រាមការពារនគរ។",
      en: "Monumental northwest imperial temple complex preserving rare multi-armed Avalokiteshvara reliefs along the royal northwest road.",
    },
    fact: {
      km: "សាងសង់ឧទ្ទិសដល់ព្រះរាជបុត្រស្រីន្ទ្រកុមារ និងមេទ័ពវីរជនទាំង ៤ អង្គ។",
      en: "Dedicated to Prince Srindrakumara and four heroic Khmer generals.",
    },
    labelPriority: 68,
    labelPlacement: "left",
  },
  {
    id: "phimai",
    name: { km: "ប្រាសាទភិម៉ាយ (វិមាយបុរៈ)", en: "Phimai · Vimayapura" },
    region: { km: "ខ្ពង់រាបគោរាជ (អតីតពាយ័ព្យចក្រភព)", en: "Khorat Plateau (Imperial Northwest)" },
    yearBuilt: 1108,
    yearLabel: { km: "គ.ស. ១១០៨", en: "1108 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៦ – ជ័យវរ្ម័នទី៧", en: "Jayavarman VI – Jayavarman VII" },
    category: "provincial",
    coords: [102.4939, 15.2208],
    coordsDisplay: "15.2208° N, 102.4939° E",
    photo: "/assets/temples/phimai.jpg",
    summary: {
      km: "មជ្ឈមណ្ឌលភាគពាយ័ព្យនៃចក្រភពខ្មែរ ដែលតភ្ជាប់ត្រង់ជាមួយអង្គរដោយផ្លូវរាជ្យប្រវែង ២២៥ គ.ម អមដោយធម្មសាលា ១៧ កន្លែង។",
      en: "Major imperial northwest sanctuary linked straight to Angkor via a 225 km paved royal highway dotted with 17 stone rest houses.",
    },
    fact: {
      km: "បែរមុខទៅទិសអាគ្នេយ៍តម្រង់ត្រង់មកកាន់រាជធានីអង្គរ។",
      en: "Uniquely oriented southeast directly down the imperial road toward Angkor.",
    },
    labelPriority: 90,
    labelPlacement: "top",
  },
  {
    id: "wat-phu",
    name: { km: "វត្តភូ (លិង្គបវ៌ត)", en: "Wat Phu · Lingaparvata" },
    region: { km: "ចម្ប៉ាសាក់ (អតីតឦសានចក្រភព)", en: "Champasak (Imperial Northeast)" },
    yearBuilt: 900,
    yearLabel: { km: "សតវត្សរ៍ទី៦–១២", en: "6th–12th Century CE" },
    king: { km: "សម័យចេនឡា និងអង្គរ", en: "Chenla & Angkor Dynasties" },
    category: "provincial",
    coords: [105.815, 14.8482],
    coordsDisplay: "14.8482° N, 105.8150° E",
    photo: "/assets/temples/wat-phu.jpg",
    summary: {
      km: "ប្រាសាទភ្នំដ៏ពិសិដ្ឋនៅជើងភ្នំលិង្គបវ៌ត តភ្ជាប់ជាមួយអង្គរតាមផ្លូវរាជ្យភាគឦសានឆ្លងកាត់កោះកេរ្តិ៍ និងប្រាសាទព្រះវិហារ។",
      en: "Ancient sacred mountain sanctuary linked to Angkor via the northeastern imperial highway through Koh Ker and Preah Vihear.",
    },
    fact: {
      km: "ចុះបញ្ជីជាសម្បត្តិបេតិកភណ្ឌពិភពលោក UNESCO ក្នុងឆ្នាំ ២០០១។",
      en: "UNESCO World Heritage monument rooted in early Khmer royal cosmology.",
    },
    unesco: true,
    labelPriority: 88,
    labelPlacement: "right",
  },

  // === 8 HISTORICALLY DOCUMENTED IMPERIAL FRONTIER OUTPOSTS & PROVINCIAL CAPITALS ===
  {
    id: "muang-singh",
    name: { km: "ប្រាសាទមឿងសិង្ហ (ស្រីជ័យសិង្ហបុរី)", en: "Prasat Muang Singh" },
    region: { km: "កញ្ជនបុរី · ព្រំដែនខាងលិចបំផុត", en: "Kanchanaburi · Westernmost Frontier" },
    yearBuilt: 1190,
    yearLabel: { km: "គ.ស. ១១៨១–១២១៨", en: "1181–1218 CE (Bayon Style)" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "King Jayavarman VII" },
    category: "outpost",
    coords: [99.2414, 14.0403],
    coordsDisplay: "14.0403° N, 99.2414° E",
    summary: {
      km: "បន្ទាយថ្មបាយក្រៀម និងទីប្រជុំជនព្រំដែនខាងលិចបំផុតនៃចក្រភពខ្មែរ នៅតាមដងទន្លេខ្វែណយ ដែលការពារច្រកភ្នំតាណាវស្រី និងផ្លូវពាណិជ្ជកម្មទៅសមុទ្រអាន់ដាម៉ាន់។",
      en: "Westernmost Bayon-style laterite garrison citadel of the Khmer Empire along the Khwae Noi River, guarding the Tenasserim passes and Andaman trade routes.",
    },
    fact: {
      km: "ត្រូវបានកត់ត្រាក្នុងសិលាចារឹកព្រះខ័ន (K.908) ក្រោមព្រះនាម «ស្រីជ័យសិង្ហបុរី» ដោយមានចម្លាក់ព្រះពោធិសត្វលោកេស្វរៈ។",
      en: "Identified in the Preah Khan Stele (K.908) as Srijayasimhapura, preserving Bayon-era Avalokiteshvara statues.",
    },
    isOutpost: true,
    labelPriority: 86,
    labelPlacement: "left",
  },
  {
    id: "lopburi",
    name: { km: "លវបុរៈ (ប្រាង្គសាមយ៉ត)", en: "Lopburi · Lavapura" },
    region: { km: "វាលទំនាបចៅព្រះយ៉ា · មជ្ឈមណ្ឌលខាងលិច", en: "Chao Phraya Basin · Western Capital" },
    yearBuilt: 1020,
    yearLabel: { km: "សតវត្សរ៍ទី១១–១៣", en: "11th–13th Century CE" },
    king: { km: "ព្រះបាទសូរ្យវរ្ម័នទី១ – ជ័យវរ្ម័នទី៧", en: "Suryavarman I – Jayavarman VII" },
    category: "outpost",
    coords: [100.6141, 14.8029],
    coordsDisplay: "14.8029° N, 100.6141° E",
    summary: {
      km: "រាជធានីភូមិភាគខាងលិចដ៏សំខាន់បំផុតរបស់ចក្រភពខ្មែរ ដែលគ្រប់គ្រងវាលទំនាបទន្លេចៅព្រះយ៉ា និងល្បីល្បាញដោយប្រាសាទប្រាង្គសាមយ៉តរចនាបថបាយ័ន។",
      en: "Premier Khmer provincial viceroyalty governing the fertile Chao Phraya plain, anchored by the triple-towered Bayon-style sanctuary of Phra Prang Sam Yot.",
    },
    fact: {
      km: "ក្បួនទ័ពលវបុរៈត្រូវបានឆ្លាក់បង្ហាញយ៉ាងច្បាស់លើថែវភាគខាងត្បូងនៃប្រាសាទអង្គរវត្ត។",
      en: "The royal contingent of Lavapura (Lavo) is famously depicted marching in King Suryavarman II's Angkor Wat bas-reliefs.",
    },
    isOutpost: true,
    labelPriority: 88,
    labelPlacement: "top",
  },
  {
    id: "phanom-rung",
    name: { km: "ប្រាសាទភ្នំរុង", en: "Prasat Phanom Rung" },
    region: { km: "ជួរភ្នំដងរែក · ផ្លូវរាជ្យពាយ័ព្យ", en: "Buriram · Northwest Imperial Road" },
    yearBuilt: 1120,
    yearLabel: { km: "សតវត្សរ៍ទី១០–១៣", en: "10th–13th Century CE" },
    king: { km: "ព្រះបាទសូរ្យវរ្ម័នទី២ – ជ័យវរ្ម័នទី៧", en: "Suryavarman II – Jayavarman VII" },
    category: "outpost",
    coords: [102.9423, 14.5319],
    coordsDisplay: "14.5319° N, 102.9423° E",
    summary: {
      km: "មហាប្រាសាទថ្មភក់ពណ៌ផ្កាឈូកសាងសង់លើមាត់ភ្នំភ្លើងរលត់កម្ពស់ ៤០២ ម៉ែត្រ ជាចំណុចស្នូលលើផ្លូវរាជ្យពីអង្គរទៅភិម៉ាយ។",
      en: "Pink sandstone Shiva sanctuary crowning an extinct 402m volcano along the Angkor–Phimai highway, engineered so sunrise shines through all 15 doorways four times a year.",
    },
    fact: {
      km: "ស្ពាននាគ និងផ្លូវដង្ហែថ្មភក់តំណាងឱ្យភ្នំកៃលាស ជាទីគង់ប្រថាប់របស់ព្រះសិវៈ។",
      en: "Its ceremonial Naga bridges and axial causeway symbolize Mount Kailasa, sacred abode of Shiva.",
    },
    isOutpost: true,
    labelPriority: 64,
    labelPlacement: "left",
  },
  {
    id: "preah-khan-ks",
    name: { km: "ព្រះខ័នកំពង់ស្វាយ (បាកាន)", en: "Preah Khan of Kompong Svay" },
    region: { km: "ព្រះវិហារ · មជ្ឈមណ្ឌលស្លដែកអង្គរ", en: "Preah Vihear · Imperial Iron Capital" },
    yearBuilt: 1010,
    yearLabel: { km: "សតវត្សរ៍ទី១១–១២", en: "11th–12th Century CE" },
    king: { km: "ព្រះបាទសូរ្យវរ្ម័នទី១ – ជ័យវរ្ម័នទី៧", en: "Suryavarman I – Jayavarman VII" },
    category: "outpost",
    coords: [104.781, 13.4005],
    coordsDisplay: "13.4005° N, 104.7810° E",
    summary: {
      km: "បរិវេណប្រាសាទធំជាងគេបំផុតក្នុងប្រវត្តិសាស្ត្រខ្មែរ (២២ គ.ម²) និងជាមជ្ឈមណ្ឌលឧស្សាហកម្មស្លដែកដ៏ធំសម្បើមនៅចុងផ្លូវរាជ្យខាងកើត។",
      en: "The largest single religious enclosure ever constructed in Cambodia (22 km²), serving as Angkor's industrial iron-smelting capital and Jayavarman VII's wartime headquarters.",
    },
    fact: {
      km: "តភ្ជាប់ដោយផ្លូវរាជ្យខាងកើតប្រវែង ១០៥ គ.ម ដែលមានស្ពានថ្មបាយក្រៀមបុរាណជាង ២០ ស្ពាន រួមទាំងស្ពានប្រាប់ទិស។",
      en: "Connected to Angkor by the 105 km East Royal Road, crossed by over 20 corbelled laterite bridges including Spean Praptos.",
    },
    isOutpost: true,
    labelPriority: 66,
    labelPlacement: "right",
  },
  {
    id: "sdok-kak-thom",
    name: { km: "ប្រាសាទស្ដុកកក់ធំ", en: "Sdok Kak Thom" },
    region: { km: "ផ្លូវរាជ្យខាងលិច · សិលាចារឹក K.235", en: "Western Highway · Stele K.235" },
    yearBuilt: 1052,
    yearLabel: { km: "គ.ស. ១០៥២", en: "1052 CE" },
    king: { km: "ព្រះបាទឧទយាទិត្យវរ្ម័នទី២", en: "King Udayadityavarman II" },
    category: "outpost",
    coords: [102.7302, 13.8395],
    coordsDisplay: "13.8395° N, 102.7302° E",
    summary: {
      km: "ទីតាំងរកឃើញសិលាចារឹកប្រវត្តិសាស្ត្រដ៏សំខាន់បំផុត (K.235) ដែលកត់ត្រាពីពិធីប្រកាសឯករាជ្យឆ្នាំ ៨០២ របស់ព្រះបាទជ័យវរ្ម័នទី២ លើភ្នំគូលែន។",
      en: "Home of the renowned 1052 CE bilingual Sanskrit-Khmer Stele (K.235)—the foundational primary chronicle recording Jayavarman II's 802 CE Devaraja consecration on Phnom Kulen.",
    },
    fact: {
      km: "សិលាចារឹកនេះរៀបរាប់ពីប្រវត្តិព្រះមហាក្សត្រខ្មែរ ១២ ព្រះអង្គជាប់ៗគ្នាអស់រយៈពេល ២៥០ ឆ្នាំ។",
      en: "Documents 250 years of uninterrupted Angkorian royal genealogy across twelve successive Khmer monarchs.",
    },
    isOutpost: true,
    labelPriority: 56,
    labelPlacement: "left",
  },
  {
    id: "angkor-borei",
    name: { km: "អង្គរបុរី · ភ្នំដា", en: "Angkor Borei · Phnom Da" },
    region: { km: "តាកែវ · ច្រកពាណិជ្ជកម្មដីសណ្ត", en: "Takeo · Ancient Delta Gateway" },
    yearBuilt: 540,
    yearLabel: { km: "សតវត្សរ៍ទី៥–១២", en: "5th–12th Century CE" },
    king: { km: "សម័យហ្វូណន ចេនឡា និងអង្គរ", en: "Funan, Chenla & Angkor Eras" },
    category: "outpost",
    coords: [104.9667, 10.9833],
    coordsDisplay: "10.9833° N, 104.9667° E",
    summary: {
      km: "ទីក្រុងមានកំពែងបុរាណតភ្ជាប់ដោយព្រែកជីកប្រវែង ៩០ គ.ម ទៅកាន់កំពង់ផែអូរកែវ ជាច្រកពាណិជ្ជកម្មសមុទ្រភាគខាងត្បូងនៃចក្រភពខ្មែរ។",
      en: "Walled ancient citadel linked by a 90 km engineered canal directly to the maritime entrepôt of Oc Eo, anchoring the empire's southern Mekong Delta trade network.",
    },
    fact: {
      km: "ប្រាសាទភ្នំដា និងរូបចម្លាក់ព្រះវិស្ណុដៃប្រាំបីជាស្នាដៃដ៏ល្បីល្បាញនៃសិល្បៈខ្មែរដំបូង។",
      en: "Phnom Da preserves Cambodia's earliest monumental stone sculptures, including the iconic eight-armed Vishnu.",
    },
    isOutpost: true,
    labelPriority: 84,
    labelPlacement: "left",
  },
  {
    id: "sayfong",
    name: { km: "សាយហ្វុង · វៀងច័ន្ទ", en: "Sayfong · Vientiane" },
    region: { km: "មេគង្គកណ្តាល · ព្រំដែនខាងជើងបំផុត", en: "Middle Mekong · Northern Outpost" },
    yearBuilt: 1186,
    yearLabel: { km: "គ.ស. ១១៨៦ (សិលាចារឹក K.368)", en: "1186 CE (Stele K.368)" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "King Jayavarman VII" },
    category: "outpost",
    coords: [102.6331, 17.901],
    coordsDisplay: "17.9010° N, 102.6331° E",
    summary: {
      km: "មន្ទីរពេទ្យអរោគ្យសាលា និងទីប្រជុំជនព្រំដែនភាគខាងជើងបំផុតនៃចក្រភពខ្មែរ បញ្ជាក់ដោយសិលាចារឹកសំស្ក្រឹតឆ្នាំ ១១៨៦។",
      en: "Northernmost confirmed administrative outpost of Jayavarman VII's empire on the Mekong bend, attested by the 1186 CE Sayfong Hospital Stele (K.368).",
    },
    fact: {
      km: "សិលាចារឹកចារថា «ទុក្ខវេទនារបស់ប្រជារាស្ត្រ ជាទុក្ខវេទនារបស់ព្រះមហាក្សត្រ» ដោយផ្តល់ការព្យាបាលដោយឥតគិតថ្លៃដល់គ្រប់វណ្ណៈ។",
      en: "Its edict proclaims: 'The bodily pain of the subjects became in him a pain of the soul'—guaranteeing free hospital care to all four castes.",
    },
    isOutpost: true,
    labelPriority: 88,
    labelPlacement: "top",
  },
  {
    id: "vijaya-champa",
    name: { km: "វិជ័យ · ចាម្ប៉ា (ប្រទេសចំណុះ)", en: "Vijaya · Champa" },
    region: { km: "ឆ្នេរសមុទ្រខាងកើត · ១១៩០–១២២០", en: "Eastern Coast · Vassal 1190–1220" },
    yearBuilt: 1190,
    yearLabel: { km: "គ.ស. ១១៩០–១២២០", en: "1190–1220 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៧ (គ្រប់គ្រងចាម្ប៉ា)", en: "Jayavarman VII (Khmer Suzerainty)" },
    category: "outpost",
    coords: [109.1167, 13.9167],
    coordsDisplay: "13.9167° N, 109.1167° E",
    summary: {
      km: "រាជធានីរបស់នគរចាម្ប៉ា ដែលត្រូវបានព្រះបាទជ័យវរ្ម័នទី៧ វាយដណ្តើម និងដាក់ជាប្រទេសចំណុះចក្រភពខ្មែររយៈពេល ៣០ ឆ្នាំ (១១៩០–១២២០)។",
      en: "Coastal capital of Champa subdued by Jayavarman VII after the 1177 sack of Angkor and governed as a Khmer imperial province from 1190 to 1220 CE.",
    },
    fact: {
      km: "ការកាន់កាប់ចាម្ប៉ាបានពង្រីកឥទ្ធិពលខ្មែរដល់ឆ្នេរសមុទ្រចិនខាងត្បូង និងផ្លូវសំពៅពាណិជ្ជកម្មអន្តរជាតិ។",
      en: "Khmer suzerainty over Vijaya extended Angkor's reach all the way to the South China Sea maritime trade lanes.",
    },
    isOutpost: true,
    labelPriority: 88,
    labelPlacement: "left",
  },
];

export const ATLAS_REGION_LABELS: AtlasRegionLabel[] = [
  {
    id: "kambujadesa",
    name: { km: "កម្ពុជទេស", en: "KAMBUJADESA" },
    subtitle: { km: "មជ្ឈមណ្ឌលចក្រភព", en: "Imperial Heartland" },
    coords: [104.22, 12.48],
    tier: "heartland",
  },
  {
    id: "chenla",
    name: { km: "អាណាចក្រចេនឡា", en: "CHENLA REALM" },
    subtitle: { km: "សម័យបង្រួបបង្រួម", en: "Unified Principalities" },
    coords: [104.72, 12.42],
    tier: "heartland",
  },
  {
    id: "vimayapura",
    name: { km: "វិមាយបុរៈ · គោរាជ", en: "VIMAYAPURA" },
    subtitle: { km: "ខ្ពង់រាបគោរាជ", en: "Khorat Plateau" },
    coords: [103.52, 15.72],
    tier: "province",
  },
  {
    id: "lavapura",
    name: { km: "លវបុរៈ", en: "LAVAPURA" },
    subtitle: { km: "វាលទំនាបចៅព្រះយ៉ា", en: "Chao Phraya Basin" },
    coords: [100.38, 15.32],
    tier: "province",
  },
  {
    id: "shresthapura",
    name: { km: "ស្រេស្ឋបុរៈ", en: "SHRESTHAPURA" },
    subtitle: { km: "មេគង្គខាងត្បូង", en: "Champasak" },
    coords: [106.28, 15.42],
    tier: "province",
  },
  {
    id: "sukhothai",
    name: { km: "សុខោទ័យ", en: "SUKHOTHAI" },
    subtitle: { km: "ព្រំដែនភាគពាយ័ព្យ", en: "Northern Frontier" },
    coords: [99.85, 17.02],
    tier: "vassal",
  },
  {
    id: "champa",
    name: { km: "ចាម្ប៉ា · វិជ័យ", en: "CHAMPA" },
    subtitle: { km: "ប្រទេសចំណុះ ១១៩០–១២២០", en: "Khmer Vassal (1190–1220)" },
    coords: [108.58, 12.88],
    tier: "vassal",
  },
  {
    id: "tambralinga",
    name: { km: "តាម្រលិង្គ", en: "TAMBRALINGA" },
    subtitle: { km: "ដែនដីចំណុះកោះក្រា", en: "Kra Isthmus Tributary" },
    coords: [99.55, 9.75],
    tier: "vassal",
  },
  {
    id: "prey-nokor",
    name: { km: "ដីសណ្តមេគង្គ", en: "MEKONG DELTA" },
    subtitle: { km: "ព្រៃនគរ · អូរកែវ", en: "Maritime Delta" },
    coords: [105.78, 10.12],
    tier: "province",
  },
  {
    id: "chaktomuk",
    name: { km: "ចតុមុខ", en: "CHAKTOMUK" },
    subtitle: { km: "រាជធានីថ្មី ១៤៣១", en: "New Capital (1431)" },
    coords: [105.35, 11.62],
    tier: "heartland",
  },
];

export const ATLAS_HIGHWAYS: AtlasHighway[] = [
  {
    id: "hw-northwest",
    name: { km: "ផ្លូវរាជ្យពាយ័ព្យ (អង្គរ → ភ្នំរុង → ភិម៉ាយ)", en: "Northwest Imperial Road (Angkor → Phanom Rung → Phimai)" },
    shortName: { km: "ពាយ័ព្យ · ភិម៉ាយ", en: "NW · Phimai" },
    lengthKm: 225,
    restHouses: 17,
    kind: "imperial-road",
    coordinates: [
      [103.8589, 13.4412], // Angkor Thom
      [103.62, 13.68],     // Srei Snam / Spean Thma
      [103.38, 13.92],     // Chong Kal
      [103.22, 14.34],     // Ta Muen Thom (Dangrek Pass)
      [102.98, 14.49],     // Prasat Muang Tam
      [102.9423, 14.5319], // Prasat Phanom Rung
      [102.72, 14.88],     // Buriram plain
      [102.4939, 15.2208], // Phimai (Vimayapura)
    ],
    stations: [
      { coords: [103.38, 13.92], name: { km: "ធម្មសាលាជងកាល់", en: "Chong Kal Dharmasala" } },
      { coords: [103.22, 14.34], name: { km: "ច្រកតាមាន់ធំ (ជួរភ្នំដងរែក)", en: "Ta Muen Thom Pass" } },
      { coords: [102.9423, 14.5319], name: { km: "ប្រាសាទភ្នំរុង", en: "Phanom Rung" } },
      { coords: [102.72, 14.88], name: { km: "ធម្មសាលាហួយថ្លែង", en: "Huai Thalaeng Rest House" } },
    ],
  },
  {
    id: "hw-west",
    name: { km: "ផ្លូវរាជ្យខាងលិច (អង្គរ → ស្ដុកកក់ធំ → លវបុរៈ → មឿងសិង្ហ)", en: "Western Imperial Road (Angkor → Lopburi → Muang Singh)" },
    shortName: { km: "ខាងលិច · លវបុរៈ", en: "West · Lopburi" },
    lengthKm: 410,
    restHouses: 24,
    kind: "imperial-road",
    coordinates: [
      [103.8589, 13.4412], // Angkor Thom
      [103.42, 13.62],     // Kralanh
      [103.0992, 14.0706], // Banteay Chhmar branch / Sisophon corridor
      [102.7302, 13.8395], // Sdok Kak Thom
      [102.15, 13.98],     // Prachinburi / Si Mahosot
      [101.35, 14.32],     // Nakhon Nayok / Saraburi
      [100.6141, 14.8029], // Lopburi (Lavapura)
      [100.05, 14.48],     // Suphanburi / U Thong
      [99.2414, 14.0403],  // Prasat Muang Singh (Kanchanaburi)
    ],
    stations: [
      { coords: [103.42, 13.62], name: { km: "ស្ពានទ័ពក្រឡាញ់", en: "Kralanh Laterite Bridge" } },
      { coords: [102.7302, 13.8395], name: { km: "ស្ដុកកក់ធំ", en: "Sdok Kak Thom" } },
      { coords: [101.35, 14.32], name: { km: "ធម្មសាលាប្រាចីនបុរី", en: "Prachinburi Waystation" } },
      { coords: [100.6141, 14.8029], name: { km: "លវបុរៈ (ឡុបបុរី)", en: "Lavapura (Lopburi)" } },
      { coords: [100.05, 14.48], name: { km: "សុវណ្ណបុរី", en: "Suphanburi Garrison" } },
    ],
  },
  {
    id: "hw-northeast",
    name: { km: "ផ្លូវរាជ្យឦសាន (អង្គរ → កោះកេរ្តិ៍ → ព្រះវិហារ → វត្តភូ)", en: "Northeast Royal Road (Angkor → Koh Ker → Preah Vihear → Wat Phu)" },
    shortName: { km: "ឦសាន · វត្តភូ", en: "NE · Wat Phu" },
    lengthKm: 245,
    restHouses: 14,
    kind: "imperial-road",
    coordinates: [
      [103.867, 13.4125],  // Angkor
      [104.2378, 13.4767], // Beng Mealea
      [104.5364, 13.783],  // Koh Ker
      [104.64, 14.12],     // Sra Em approach
      [104.6803, 14.391],  // Preah Vihear
      [105.28, 14.62],     // Khong Chiam / Dangrek East
      [105.815, 14.8482],  // Wat Phu (Champasak)
    ],
    stations: [
      { coords: [104.2378, 13.4767], name: { km: "ប្រាសាទបឹងមាលា", en: "Beng Mealea" } },
      { coords: [104.5364, 13.783], name: { km: "កោះកេរ្តិ៍", en: "Koh Ker" } },
      { coords: [105.28, 14.62], name: { km: "ធម្មសាលាចម្ប៉ាសាក់", en: "Champasak Rest House" } },
    ],
  },
  {
    id: "hw-east",
    name: { km: "ផ្លូវរាជ្យខាងកើត (អង្គរ → ស្ពានប្រាប់ទិស → ព្រះខ័នកំពង់ស្វាយ)", en: "Eastern Iron Road (Angkor → Spean Praptos → Preah Khan)" },
    shortName: { km: "ខាងកើត · ព្រះខ័ន", en: "East · Preah Khan" },
    lengthKm: 105,
    restHouses: 11,
    kind: "imperial-road",
    coordinates: [
      [103.867, 13.4125],  // Angkor
      [104.12, 13.28],     // Damdek
      [104.35, 13.13],     // Spean Praptos (Kompong Kdei Bridge)
      [104.58, 13.26],     // Ta Ong
      [104.781, 13.4005],  // Preah Khan of Kompong Svay
    ],
    stations: [
      { coords: [104.35, 13.13], name: { km: "ស្ពានប្រាប់ទិស (កំពង់ក្តី)", en: "Spean Praptos (86m Bridge)" } },
      { coords: [104.58, 13.26], name: { km: "ធម្មសាលាតាអុង", en: "Ta Ong Fire Shrine" } },
    ],
  },
  {
    id: "hw-southeast",
    name: { km: "ផ្លូវរាជ្យអាគ្នេយ៍ (អង្គរ → សំបូរព្រៃគុក → មេគង្គ)", en: "Southeast Ancestral Road (Angkor → Sambor Prei Kuk → Mekong)" },
    shortName: { km: "អាគ្នេយ៍ · សំបូរព្រៃគុក", en: "SE · Sambor Prei Kuk" },
    lengthKm: 168,
    restHouses: 9,
    kind: "imperial-road",
    coordinates: [
      [103.867, 13.4125],  // Angkor
      [104.35, 13.13],     // Kompong Kdei
      [104.72, 12.95],     // Stung Sen crossing
      [105.0439, 12.8686], // Sambor Prei Kuk
      [105.45, 12.02],     // Kampong Cham / Indrapura
    ],
    stations: [
      { coords: [104.72, 12.95], name: { km: "ស្ពានស្ទឹងសែន", en: "Stung Sen Crossing" } },
      { coords: [105.45, 12.02], name: { km: "កំពង់ផែមេគង្គ", en: "Mekong River Port" } },
    ],
  },
  {
    id: "hw-south",
    name: { km: "ផ្លូវជលគតិ និងសមុទ្រ (អង្គរ → ទន្លេសាប → អង្គរបុរី)", en: "Tonle Sap & Maritime Corridor (Angkor → Angkor Borei → Coast)" },
    shortName: { km: "ជលគតិ · ទន្លេសាប", en: "South · Maritime" },
    lengthKm: 310,
    restHouses: 12,
    kind: "hydraulic-corridor",
    coordinates: [
      [103.867, 13.4125],  // Angkor
      [103.92, 13.18],     // Kampong Phluk port
      [104.22, 12.78],     // Tonle Sap central channel
      [104.58, 12.38],     // Kampong Chhnang
      [104.92, 11.56],     // Chaktomuk confluence
      [104.9667, 10.9833], // Angkor Borei / Phnom Da
      [105.12, 10.25],     // Oc Eo ancient canal
    ],
    stations: [
      { coords: [104.58, 12.38], name: { km: "កំពង់ឆ្នាំងបុរាណ", en: "Kampong Chhnang Port" } },
      { coords: [104.92, 11.56], name: { km: "ចតុមុខ", en: "Chaktomuk Confluence" } },
      { coords: [104.9667, 10.9833], name: { km: "អង្គរបុរី · ភ្នំដា", en: "Angkor Borei Citadel" } },
    ],
  },
];

export const ATLAS_ERAS: AtlasEra[] = [
  {
    id: "era-802",
    year: 802,
    yearLabel: { km: "គ.ស. ៨០២", en: "802 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី២", en: "King Jayavarman II" },
    capital: { km: "មហេន្ទ្របវ៌ត (ភ្នំគូលែន)", en: "Mahendraparvata (Phnom Kulen)" },
    eraTitle: { km: "កំណើតចក្រភពខ្មែរ", en: "Birth of the Khmer Empire" },
    summary: {
      km: "ព្រះបាទជ័យវរ្ម័នទី២ បង្រួបបង្រួមចេនឡាទឹក និងចេនឡាគោក ប្រកាសឯករាជ្យលើភ្នំគូលែន និងស្ថាបនាលទ្ធិទេវរាជ។",
      en: "Jayavarman II unifies the Khmer principalities, declares sovereign independence atop Phnom Kulen, and inaugurates the Devaraja tradition.",
    },
    areaLabel: { km: "~២៤០.០០០ គ.ម²", en: "~240,000 km²" },
    hospitalsCount: 0,
    restHousesCount: 4,
    territoryRing: ERA_TERRITORY_GEO["era-802"].core,
    mandalaRing: ERA_TERRITORY_GEO["era-802"].mandala,
    activeSiteIds: ["phnom-kulen", "sambor-prei-kuk", "angkor-borei"],
    activeHighwayIds: ["hw-south"],
    activeRegionIds: ["chenla", "prey-nokor"],
  },
  {
    id: "era-889",
    year: 889,
    yearLabel: { km: "គ.ស. ៨៨៩", en: "889 CE" },
    king: { km: "ព្រះបាទយសោវរ្ម័នទី១", en: "King Yasovarman I" },
    capital: { km: "យសោធរបុរៈ (អង្គរ)", en: "Yasodharapura (First Angkor)" },
    eraTitle: { km: "ការស្ថាបនាក្រុងអង្គរ និងបារាយណ៍", en: "Founding of Angkor & Hydraulic Mastery" },
    summary: {
      km: "បង្កើតរាជធានីយសោធរបុរៈជុំវិញភ្នំបាខែង ជីកបារាយណ៍ខាងកើតដ៏ធំសម្បើម (៧,៥ គ.ម) និងចាប់ផ្ដើមសង់ប្រាសាទព្រះវិហារ។",
      en: "Establishes Yasodharapura around Phnom Bakheng, excavates the 7.5 km East Baray, and initiates Preah Vihear on the Dangrek cliff.",
    },
    areaLabel: { km: "~៣៨០.០០០ គ.ម²", en: "~380,000 km²" },
    hospitalsCount: 0,
    restHousesCount: 12,
    territoryRing: ERA_TERRITORY_GEO["era-889"].core,
    mandalaRing: ERA_TERRITORY_GEO["era-889"].mandala,
    activeSiteIds: ["phnom-kulen", "sambor-prei-kuk", "preah-vihear", "wat-phu", "angkor-borei"],
    activeHighwayIds: ["hw-southeast", "hw-south"],
    activeRegionIds: ["kambujadesa", "shresthapura", "prey-nokor"],
  },
  {
    id: "era-921",
    year: 921,
    yearLabel: { km: "គ.ស. ៩២១", en: "921 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៤", en: "King Jayavarman IV" },
    capital: { km: "ឆោកគគីរ (កោះកេរ្តិ៍)", en: "Lingapura (Koh Ker)" },
    eraTitle: { km: "រាជធានីពីរ៉ាមីតកោះកេរ្តិ៍", en: "The Pyramid Capital of Koh Ker" },
    summary: {
      km: "ព្រះបាទជ័យវរ្ម័នទី៤ ផ្លាស់រាជធានីមកកោះកេរ្តិ៍ សាងសង់ប្រាសាទធំរាងពីរ៉ាមីត ៧ ជាន់ កម្ពស់ ៣៦ ម៉ែត្រ និងពង្រឹងអំណាចដល់ខ្ពង់រាបគោរាជ។",
      en: "Jayavarman IV moves the royal court to Koh Ker, erecting the 36m 7-tier Prasat Thom pyramid and consolidating power across the Khorat Plateau.",
    },
    areaLabel: { km: "~៤៧០.០០០ គ.ម²", en: "~470,000 km²" },
    hospitalsCount: 0,
    restHousesCount: 18,
    territoryRing: ERA_TERRITORY_GEO["era-921"].core,
    mandalaRing: ERA_TERRITORY_GEO["era-921"].mandala,
    activeSiteIds: [
      "phnom-kulen",
      "sambor-prei-kuk",
      "preah-vihear",
      "wat-phu",
      "koh-ker",
      "banteay-srei",
      "angkor-borei",
    ],
    activeHighwayIds: ["hw-southeast", "hw-northeast", "hw-south"],
    activeRegionIds: ["kambujadesa", "vimayapura", "shresthapura", "prey-nokor"],
  },
  {
    id: "era-1113",
    year: 1113,
    yearLabel: { km: "គ.ស. ១១១៣", en: "1113 CE" },
    king: { km: "ព្រះបាទសូរ្យវរ្ម័នទី២", en: "King Suryavarman II" },
    capital: { km: "មហានគរ (អង្គរវត្ត)", en: "Angkor (Angkor Wat)" },
    eraTitle: { km: "យុគមាសប្រាសាទអង្គរវត្ត", en: "Golden Age of Angkor Wat" },
    summary: {
      km: "កសាងមហាប្រាសាទអង្គរវត្តជាកំពូលស្ថាបត្យកម្មពិភពលោក ពង្រីកដែនដីដល់ខ្ពង់រាបគោរាជ វាលទំនាបចៅព្រះយ៉ា និងតភ្ជាប់ផ្លូវរាជ្យទៅកាន់ភិម៉ាយ និងលវបុរៈ។",
      en: "Builds Angkor Wat—the zenith of classical Khmer architecture—while uniting the Khorat Plateau and Chao Phraya basin under Angkor.",
    },
    areaLabel: { km: "~៧៦០.០០០ គ.ម²", en: "~760,000 km²" },
    hospitalsCount: 0,
    restHousesCount: 45,
    territoryRing: ERA_TERRITORY_GEO["era-1113"].core,
    mandalaRing: ERA_TERRITORY_GEO["era-1113"].mandala,
    activeSiteIds: [
      "angkor-wat",
      "phnom-kulen",
      "koh-ker",
      "banteay-srei",
      "preah-vihear",
      "sambor-prei-kuk",
      "beng-mealea",
      "phimai",
      "wat-phu",
      "lopburi",
      "phanom-rung",
      "preah-khan-ks",
      "sdok-kak-thom",
      "angkor-borei",
    ],
    activeHighwayIds: ["hw-northwest", "hw-west", "hw-northeast", "hw-east", "hw-southeast", "hw-south"],
    activeRegionIds: ["kambujadesa", "vimayapura", "lavapura", "shresthapura", "sukhothai", "tambralinga", "prey-nokor"],
  },
  {
    id: "era-1181",
    year: 1181,
    yearLabel: { km: "គ.ស. ១១៨១", en: "1181 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "King Jayavarman VII" },
    capital: { km: "អង្គរធំ (ប្រាសាទបាយ័ន)", en: "Angkor Thom (The Bayon)" },
    eraTitle: { km: "ចក្រភពខ្មែរដល់កម្រិតកំពូល", en: "Zenith of the Khmer Empire" },
    summary: {
      km: "រំដោះនគរ ស្ថាបនាអង្គរធំ បាយ័ន តាព្រហ្ម បន្ទាយឆ្មារ មឿងសិង្ហ សាយហ្វុង និងគ្រប់គ្រងចាម្ប៉ា (១១៩០–១២២០) ព្រមទាំងកសាងមន្ទីរពេទ្យ ១០២ និងធម្មសាលា ១២១ ទូទាំងអាស៊ីអាគ្នេយ៍។",
      en: "Reclaims Angkor, constructs Angkor Thom, Bayon, Ta Prohm & Muang Singh, subdues Champa (1190–1220), and builds 102 hospitals and 121 highway rest houses across Southeast Asia.",
    },
    areaLabel: { km: "~៩៨០.០០០ គ.ម²", en: "~980,000 km²" },
    hospitalsCount: 102,
    restHousesCount: 121,
    territoryRing: ERA_TERRITORY_GEO["era-1181"].core,
    mandalaRing: ERA_TERRITORY_GEO["era-1181"].mandala,
    activeSiteIds: ATLAS_SITES.map((s) => s.id),
    activeHighwayIds: ["hw-northwest", "hw-west", "hw-northeast", "hw-east", "hw-southeast", "hw-south"],
    activeRegionIds: [
      "kambujadesa",
      "vimayapura",
      "lavapura",
      "shresthapura",
      "sukhothai",
      "champa",
      "tambralinga",
      "prey-nokor",
    ],
  },
  {
    id: "era-1431",
    year: 1431,
    yearLabel: { km: "គ.ស. ១៤៣១", en: "1431 CE" },
    king: { km: "ព្រះបាទពញាយ៉ាត", en: "King Ponhea Yat" },
    capital: { km: "ចតុមុខ (ភ្នំពេញ)", en: "Chaktomuk (Phnom Penh)" },
    eraTitle: { km: "ការផ្លាស់រាជធានី និងកេរដំណែលអមតៈ", en: "Transition & Eternal Sanctuary" },
    summary: {
      km: "ដោយសារការប្រែប្រួលអាកាសធាតុមូសុង និងពាណិជ្ជកម្មសមុទ្រ រាជធានីផ្លាស់មកទន្លេចតុមុខ ប៉ុន្តែអង្គរវត្តនៅតែជាទីសក្ការៈមិនដែលបោះបង់ចោលឡើយ។",
      en: "Driven by extreme monsoon shifts and booming maritime trade, the royal court shifts to Phnom Penh—yet Angkor Wat remains a living sanctuary.",
    },
    areaLabel: { km: "~២៦០.០០០ គ.ម²", en: "~260,000 km²" },
    hospitalsCount: 18,
    restHousesCount: 34,
    territoryRing: ERA_TERRITORY_GEO["era-1431"].core,
    mandalaRing: ERA_TERRITORY_GEO["era-1431"].mandala,
    activeSiteIds: ["angkor-wat", "bayon", "koh-ker", "preah-vihear", "sambor-prei-kuk", "angkor-borei"],
    activeHighwayIds: ["hw-southeast", "hw-south"],
    activeRegionIds: ["chaktomuk", "prey-nokor"],
  },
];
