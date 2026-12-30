import { MonumentId } from "@/data/monumentExpeditions";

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
  category: "capital" | "temple" | "sacred" | "provincial";
  /** Real WGS84 [longitude, latitude] coordinates */
  coords: [number, number];
  coordsDisplay: string;
  photo: string;
  summary: BiText;
  fact: BiText;
  linkedMonumentId?: MonumentId;
  unesco?: boolean;
  isGreaterAngkor?: boolean;
}

export interface AtlasEra {
  id: string;
  year: number;
  yearLabel: BiText;
  king: BiText;
  capital: BiText;
  eraTitle: BiText;
  summary: BiText;
  hospitalsCount: number;
  restHousesCount: number;
  /** Smooth geographically faithful GeoJSON polygon ring [lng, lat][] */
  territoryRing: [number, number][];
  activeSiteIds: string[];
  activeHighwayIds: string[];
}

export interface AtlasHighway {
  id: string;
  name: BiText;
  lengthKm: number;
  restHouses: number;
  coordinates: [number, number][];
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
  },
];

export const ATLAS_HIGHWAYS: AtlasHighway[] = [
  {
    id: "hw-northwest",
    name: { km: "ផ្លូវរាជ្យពាយ័ព្យ (អង្គរ → ភិម៉ាយ)", en: "Northwest Imperial Road (Angkor → Phimai)" },
    lengthKm: 225,
    restHouses: 17,
    coordinates: [
      [103.8589, 13.4412],
      [103.48, 13.76],
      [103.0992, 14.0706],
      [102.86, 14.55],
      [102.4939, 15.2208],
    ],
  },
  {
    id: "hw-northeast",
    name: { km: "ផ្លូវរាជ្យឦសាន (អង្គរ → កោះកេរ្តិ៍ → ព្រះវិហារ → វត្តភូ)", en: "Northeast Royal Road (Angkor → Koh Ker → Wat Phu)" },
    lengthKm: 245,
    restHouses: 14,
    coordinates: [
      [103.867, 13.4125],
      [104.2378, 13.4767],
      [104.5364, 13.783],
      [104.6803, 14.391],
      [105.28, 14.62],
      [105.815, 14.8482],
    ],
  },
  {
    id: "hw-east",
    name: { km: "ផ្លូវរាជ្យខាងកើត (អង្គរ → បឹងមាលា → សំបូរព្រៃគុក)", en: "Eastern Highway (Angkor → Sambor Prei Kuk)" },
    lengthKm: 168,
    restHouses: 11,
    coordinates: [
      [103.867, 13.4125],
      [104.2378, 13.4767],
      [104.68, 13.18],
      [105.0439, 12.8686],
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
    hospitalsCount: 0,
    restHousesCount: 4,
    territoryRing: [
      [102.9, 13.9], [103.8, 14.3], [104.9, 14.2], [105.8, 13.7],
      [106.1, 12.7], [105.6, 11.4], [104.6, 11.1], [103.5, 11.6],
      [102.8, 12.6], [102.9, 13.9],
    ],
    activeSiteIds: ["phnom-kulen", "sambor-prei-kuk"],
    activeHighwayIds: [],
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
    hospitalsCount: 0,
    restHousesCount: 12,
    territoryRing: [
      [102.2, 14.5], [103.5, 15.1], [105.2, 15.3], [106.4, 14.5],
      [106.7, 12.8], [106.0, 10.7], [104.7, 10.3], [103.3, 11.0],
      [102.2, 12.4], [101.9, 13.5], [102.2, 14.5],
    ],
    activeSiteIds: ["phnom-kulen", "sambor-prei-kuk", "preah-vihear", "wat-phu"],
    activeHighwayIds: ["hw-east"],
  },
  {
    id: "era-921",
    year: 921,
    yearLabel: { km: "គ.ស. ៩២១", en: "921 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៤", en: "King Jayavarman IV" },
    capital: { km: "ឆោកគគីរ (កោះកេរ្តិ៍)", en: "Lingapura (Koh Ker)" },
    eraTitle: { km: "រាជធានីពីរ៉ាមីតកោះកេរ្តិ៍", en: "The Pyramid Capital of Koh Ker" },
    summary: {
      km: "ព្រះបាទជ័យវរ្ម័នទី៤ ផ្លាស់រាជធានីមកកោះកេរ្តិ៍ សាងសង់ប្រាសាទធំរាងពីរ៉ាមីត ៧ ជាន់ កម្ពស់ ៣៦ ម៉ែត្រ និងសិល្បៈចម្លាក់កោះកេរ្តិ៍។",
      en: "Jayavarman IV moves the royal court to Koh Ker, erecting the 36m 7-tier Prasat Thom pyramid and pioneering dynamic Khmer sculpture.",
    },
    hospitalsCount: 0,
    restHousesCount: 18,
    territoryRing: [
      [101.8, 14.8], [103.4, 15.5], [105.4, 15.6], [106.7, 14.7],
      [107.0, 12.8], [106.2, 10.5], [104.8, 10.0], [103.1, 10.9],
      [101.9, 12.5], [101.6, 13.7], [101.8, 14.8],
    ],
    activeSiteIds: ["phnom-kulen", "sambor-prei-kuk", "preah-vihear", "wat-phu", "koh-ker", "banteay-srei"],
    activeHighwayIds: ["hw-east", "hw-northeast"],
  },
  {
    id: "era-1113",
    year: 1113,
    yearLabel: { km: "គ.ស. ១១១៣", en: "1113 CE" },
    king: { km: "ព្រះបាទសូរ្យវរ្ម័នទី២", en: "King Suryavarman II" },
    capital: { km: "មហានគរ (អង្គរវត្ត)", en: "Angkor (Angkor Wat)" },
    eraTitle: { km: "យុគមាសប្រាសាទអង្គរវត្ត", en: "Golden Age of Angkor Wat" },
    summary: {
      km: "កសាងមហាប្រាសាទអង្គរវត្តជាកំពូលស្ថាបត្យកម្មពិភពលោក ពង្រីកដែនដីដល់ខ្ពង់រាបគោរាជ និងតភ្ជាប់ផ្លូវរាជ្យទៅកាន់ប្រាសាទភិម៉ាយ។",
      en: "Builds Angkor Wat—the zenith of classical Khmer architecture—while uniting the Khorat Plateau and Chao Phraya basin under Angkor.",
    },
    hospitalsCount: 0,
    restHousesCount: 45,
    territoryRing: [
      [100.3, 15.4], [102.0, 16.5], [104.5, 16.8], [106.5, 15.8],
      [107.6, 13.8], [107.2, 11.4], [105.9, 9.6], [104.2, 10.2],
      [102.4, 11.7], [100.6, 13.2], [100.0, 14.4], [100.3, 15.4],
    ],
    activeSiteIds: ["angkor-wat", "phnom-kulen", "koh-ker", "banteay-srei", "preah-vihear", "sambor-prei-kuk", "beng-mealea", "phimai", "wat-phu"],
    activeHighwayIds: ["hw-east", "hw-northeast", "hw-northwest"],
  },
  {
    id: "era-1181",
    year: 1181,
    yearLabel: { km: "គ.ស. ១១៨១", en: "1181 CE" },
    king: { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "King Jayavarman VII" },
    capital: { km: "អង្គរធំ (ប្រាសាទបាយ័ន)", en: "Angkor Thom (The Bayon)" },
    eraTitle: { km: "ចក្រភពខ្មែរដល់កម្រិតកំពូល", en: "Zenith of the Khmer Empire" },
    summary: {
      km: "រំដោះនគរ ស្ថាបនាអង្គរធំ បាយ័ន តាព្រហ្ម បន្ទាយឆ្មារ ព្រមទាំងកសាងមន្ទីរពេទ្យ ១០២ (អរោគ្យសាលា) និងធម្មសាលា ១២១ ទូទាំងអាស៊ីអាគ្នេយ៍។",
      en: "Reclaims Angkor, constructs Angkor Thom, Bayon, Ta Prohm & Banteay Chhmar, and establishes 102 public hospitals and 121 highway rest houses.",
    },
    hospitalsCount: 102,
    restHousesCount: 121,
    territoryRing: [
      [99.2, 16.4], [101.6, 17.8], [104.2, 18.0], [106.8, 16.9],
      [108.6, 14.8], [108.7, 11.8], [106.6, 9.2], [104.4, 9.9],
      [102.2, 11.7], [100.1, 12.6], [99.1, 14.5], [99.2, 16.4],
    ],
    activeSiteIds: ATLAS_SITES.map((s) => s.id),
    activeHighwayIds: ["hw-east", "hw-northeast", "hw-northwest"],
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
    hospitalsCount: 18,
    restHousesCount: 34,
    territoryRing: [
      [102.4, 14.2], [103.9, 14.6], [105.5, 14.4], [106.6, 13.4],
      [106.4, 11.4], [105.2, 10.3], [103.5, 10.7], [102.5, 12.2],
      [102.4, 14.2],
    ],
    activeSiteIds: ["angkor-wat", "bayon", "koh-ker", "preah-vihear", "sambor-prei-kuk"],
    activeHighwayIds: ["hw-east"],
  },
];
