export interface BiText {
  km: string;
  en: string;
}

export interface ProvenanceStep {
  year: BiText;
  label: BiText;
  detail: BiText;
}

export interface RepatriationExhibit {
  id: string;
  catalogNo: string;
  title: BiText;
  subtitle: BiText;
  originSite: BiText;
  originCoords: [number, number]; // [lng, lat] inside Cambodia
  abroadCity: BiText;
  abroadCoords: [number, number]; // [lng, lat] overseas city
  returnYear: number;
  era: BiText;
  material: BiText;
  photo: string;
  photoFit: "contain" | "cover";
  photoCredit: string;
  distanceKm: number;
  story: BiText;
  reunificationNote: BiText;
  timeline: ProvenanceStep[];
}

export const PHNOM_PENH_MUSEUM_COORDS: [number, number] = [104.9291, 11.5656];

export const REPATRIATION_EXHIBITS: RepatriationExhibit[] = [
  {
    id: "koh-ker-brahma",
    catalogNo: "KH-01 · KOH KER",
    title: {
      km: "ព្រះព្រហ្មបួនព្រះភ័ក្ត្រ និងគូទេពកោះកេរ្តិ៍",
      en: "Four-Faced Brahma & Koh Ker Sanctuary Deities",
    },
    subtitle: {
      km: "រចនាបថកោះកេរ្តិ៍ · សតវត្សរ៍ទី១០ (គ.ស. ៩២១–៩៤៤)",
      en: "Koh Ker Royal Style · 10th Century (921–944 CE)",
    },
    originSite: { km: "រាជធានីកោះកេរ្តិ៍ · ខេត្តព្រះវិហារ", en: "Koh Ker Capital, Preah Vihear" },
    originCoords: [104.5364, 13.783],
    abroadCity: { km: "ទីក្រុងឡុងដ៍ · ចក្រភពអង់គ្លេស", en: "London, United Kingdom" },
    abroadCoords: [-0.1276, 51.5072],
    returnYear: 2024,
    era: { km: "សតវត្សរ៍ទី១០ · រជ្ជកាលព្រះបាទជ័យវរ្ម័នទី៤", en: "10th Century · Reign of Jayavarman IV" },
    material: { km: "ថ្មភក់ឆ្លាក់ប្រណីត", en: "Carved Fine-Grain Sandstone" },
    photo: "/assets/repatriation/koh-ker-masterpiece.jpg",
    photoFit: "contain",
    photoCredit: "Archival Koh Ker Style Brahma · Wikimedia Commons (CC BY-SA)",
    distanceKm: 10050,
    story: {
      km: "រចនាបថចម្លាក់កោះកេរ្តិ៍ល្បីល្បាញដោយទំហំមហិមា ព្រះភ័ក្ត្រមាំមួន និងក្បាច់មកុដដ៏ល្អិតល្អន់។ ក្រោយការបាត់បង់ក្នុងសម័យសង្គ្រាម កម្ពុជាបានទទួលរតនសម្បត្តិកោះកេរ្តិ៍រាប់សិបអង្គ រួមទាំងព្រះសិរព្រះព្រហ្ម គូទេពភ្នំគូលែន និងយក្សការពារប្រាសាទ វិលត្រឡប់មកវិញជាប្រវត្តិសាស្ត្រក្នុងឆ្នាំ ២០២១–២០២៤។",
      en: "Celebrated for monumental scale, chiselled royal diadems, and dynamic posture, Koh Ker's 10th-century masterpieces suffered heavy wartime pillaging. Between 2021 and 2024, landmark agreements restored dozens of Koh Ker deities—including a Brahma head, divine couples, and temple guardians—back to Cambodia.",
    },
    reunificationNote: {
      km: "ជាផ្នែកមួយនៃកញ្ចប់ប្រគល់រតនសម្បត្តិប្រវត្តិសាស្ត្រ ៧៤ វត្ថុ ដែលត្រូវបានដង្ហែមកថែរក្សានៅសារមន្ទីរជាតិភ្នំពេញ។",
      en: "Part of the historic 74-artifact repatriation wave welcomed home and conserved at the National Museum of Cambodia.",
    },
    timeline: [
      {
        year: { km: "គ.ស. ៩២៥", en: "c. 925 CE" },
        label: { km: "ការឆ្លាក់ស្ថាបនា", en: "Sculpted at Koh Ker" },
        detail: { km: "ឆ្លាក់ដោយជាងរាជវាំងព្រះបាទជ័យវរ្ម័នទី៤", en: "Carved by royal ateliers of Jayavarman IV" },
      },
      {
        year: { km: "១៩៧០–១៩៩០", en: "1970s–1990s" },
        label: { km: "ការបាត់បង់ក្នុងសង្គ្រាម", en: "Wartime Removal" },
        detail: { km: "ត្រូវបានលួចកាត់ដឹកចេញទៅទីផ្សារវត្ថុបុរាណអន្តរជាតិ", en: "Smuggled out during regional conflict" },
      },
      {
        year: { km: "២០២០–២០២៣", en: "2020–2023" },
        label: { km: "ការស្រាវជ្រាវ និងកិច្ចព្រមព្រៀង", en: "Diplomatic Agreement" },
        detail: { km: "ក្រសួងវប្បធម៌កម្ពុជា និងដៃគូអន្តរជាតិផ្ទៀងផ្ទាត់ប្រភពដើម", en: "Provenance verified by Cambodia's Ministry of Culture & partners" },
      },
      {
        year: { km: "២០២៤", en: "2024" },
        label: { km: "វិលត្រឡប់មកមាតុភូមិ", en: "Homecoming to Phnom Penh" },
        detail: { km: "ដាក់តាំងបង្ហាញជូនប្រជាជនខ្មែរទស្សនានៅសារមន្ទីរជាតិ", en: "Exhibited for the public at the National Museum of Cambodia" },
      },
    ],
  },
  {
    id: "avalokiteshvara-met",
    catalogNo: "KH-02 · ANGKOR",
    title: {
      km: "ព្រះពោធិសត្វអវលោកិតេស្វរៈសំរឹទ្ធ (ការប្រគល់ពី The Met)",
      en: "Bronze Bodhisattva Avalokiteshvara (The Met Return)",
    },
    subtitle: {
      km: "សិល្បៈសំរឹទ្ធសម័យអង្គរ · សតវត្សរ៍ទី១០–១២",
      en: "Classical Angkorian Bronze · 10th–12th Century CE",
    },
    originSite: { km: "តំបន់អង្គរ · ខេត្តសៀមរាប", en: "Greater Angkor, Siem Reap" },
    originCoords: [103.8589, 13.4412],
    abroadCity: { km: "ទីក្រុងញូវយ៉ក · សហរដ្ឋអាមេរិក", en: "New York City, USA" },
    abroadCoords: [-73.9632, 40.7794],
    returnYear: 2024,
    era: { km: "សតវត្សរ៍ទី១០–១២", en: "10th–12th Century CE" },
    material: { km: "សំរឹទ្ធដាំប្រាក់ និងមាស", en: "Cast Bronze with Inlaid Eyes" },
    photo: "/assets/repatriation/avalokiteshvara-bronze.jpg",
    photoFit: "contain",
    photoCredit: "Metropolitan Museum of Art Open Access (CC0)",
    distanceKm: 14780,
    story: {
      km: "សិល្បៈសិតសំរឹទ្ធខ្មែរសម័យអង្គរមានកម្រិតបច្ចេកទេសខ្ពស់បំផុតក្នុងពិភពលោក ដោយមានការដាំប្រាក់ និងត្បូងលើព្រះនេត្រ ព្រមទាំងឆ្លាក់រូបព្រះពុទ្ធអមិតាភៈលើមកុដផ្នួងសក់។ នៅឆ្នាំ ២០២៣–២០២៤ សារមន្ទីរ The Met ទីក្រុងញូវយ៉ក បានស្ម័គ្រចិត្តប្រគល់រតនសម្បត្តិខ្មែរ ១៤ អង្គ រួមទាំងព្រះពោធិសត្វសំរឹទ្ធដ៏ធំ មកឱ្យកម្ពុជាវិញ។",
      en: "Angkorian Khmer bronze casting achieved extraordinary refinement—inlaying eyes with silver and quartz and crowning Avalokiteshvara's chignon with Amitabha Buddha. In 2023–2024, New York's Metropolitan Museum of Art voluntarily returned 14 iconic Khmer bronzes and sculptures back to Cambodia.",
    },
    reunificationNote: {
      km: "ការវិលត្រឡប់ពីសារមន្ទីរលំដាប់ពិភពលោក The Met បានក្លាយជាគំរូដ៏ល្បីល្បាញសម្រាប់យុត្តិធម៌បេតិកភណ្ឌអន្តរជាតិ។",
      en: "The voluntary return of 14 masterworks from The Met became a global milestone for ethical museum provenance.",
    },
    timeline: [
      {
        year: { km: "ស.វ.ទី១០–១២", en: "10th–12th C." },
        label: { km: "ការសិតសំរឹទ្ធពិសិដ្ឋ", en: "Lost-Wax Bronze Casting" },
        detail: { km: "សិតឡើងក្នុងរោងជាងរាជវាំងអង្គរ", en: "Cast in imperial Angkorian bronze workshops" },
      },
      {
        year: { km: "១៩៧០–១៩៨០", en: "1970s–1980s" },
        label: { km: "ការបាត់បង់ទៅបរទេស", en: "Trafficked Abroad" },
        detail: { km: "ឆ្លងកាត់បណ្តាញឈ្មួញវត្ថុបុរាណទៅអាមេរិក", en: "Passed through international antiquities dealers to New York" },
      },
      {
        year: { km: "ធ្នូ ២០២៣", en: "Dec 2023" },
        label: { km: "ប្រកាសប្រគល់ជូនកម្ពុជា", en: "The Met Announces Return" },
        detail: { km: "សារមន្ទីរ The Met សម្រេចប្រគល់រតនសម្បត្តិ ១៤ អង្គ", en: "The Met formally deaccessions 14 Khmer masterworks" },
      },
      {
        year: { km: "២០២៤", en: "2024" },
        label: { km: "មកដល់រាជធានីភ្នំពេញ", en: "Arrived in Phnom Penh" },
        detail: { km: "ពិធីទទួលស្វាគមន៍ផ្លូវការនៅសារមន្ទីរជាតិកម្ពុជា", en: "Welcomed home in formal ceremony at the National Museum" },
      },
    ],
  },
  {
    id: "koh-ker-guardian",
    catalogNo: "KH-03 · PRASAT CHEN",
    title: {
      km: "សិង្ហការពារប្រាសាទ និងអ្នកចម្បាំងកោះកេរ្តិ៍",
      en: "Koh Ker Temple Guardians & Prasat Chen Warriors",
    },
    subtitle: {
      km: "ប្រាសាទចិន & ប្រាសាទធំ · កោះកេរ្តិ៍",
      en: "Prasat Chen & Prasat Thom · Koh Ker",
    },
    originSite: { km: "ប្រាសាទចិន · កោះកេរ្តិ៍", en: "Prasat Chen, Koh Ker" },
    originCoords: [104.539, 13.776],
    abroadCity: { km: "ដេនវើរ & ញូវយ៉ក · សហរដ្ឋអាមេរិក", en: "Denver & New York, USA" },
    abroadCoords: [-104.9903, 39.7392],
    returnYear: 2014,
    era: { km: "គ.ស. ៩២១–៩៤៤", en: "921–944 CE" },
    material: { km: "ថ្មភក់កោះកេរ្តិ៍", en: "Monumental Koh Ker Sandstone" },
    photo: "/assets/repatriation/koh-ker-lion.jpg",
    photoFit: "contain",
    photoCredit: "Koh Ker Style Guardian Lion · Wikimedia Commons (CC BY-SA)",
    distanceKm: 13890,
    story: {
      km: "រូបសំណាកអ្នកចម្បាំងមហាភារតៈ (ទុរយោធន៍ ភីមៈ ហនុមាន) និងសិង្ហការពារប្រាសាទនៅកោះកេរ្តិ៍ ត្រូវបានអារកាត់ចេញពីជើងទម្រថ្មក្នុងទសវត្សរ៍ឆ្នាំ ១៩៧០។ ការផ្ទៀងផ្ទាត់ស្នាមកាត់ជើងទម្រនៅកោះកេរ្តិ៍ បានបង្ហាញភស្តុតាងមិនអាចប្រកែកបាន នាំឱ្យមានចលនាទាមទាររតនសម្បត្តិខ្មែរត្រឡប់មកវិញទូទាំងពិភពលោក។",
      en: "Monumental temple guardians and Mahabharata warrior statues (Duryodhana, Bhima, Rama) were sawed off their Koh Ker pedestals during the 1970s war. Forensic matching of the returned ankles to the severed feet still rooted at Prasat Chen launched Cambodia's triumphant global repatriation campaign.",
    },
    reunificationNote: {
      km: "បាតជើងថ្មដែលនៅជាប់ជើងទម្រដើមនៅកោះកេរ្តិ៍ ត្រូវគ្នានឹងស្នាមកាត់លើរូបសំណាកដែលត្រឡប់មកវិញយ៉ាងជាក់លាក់ដល់មីល្លីម៉ែត្រ។",
      en: "The severed feet remaining at Prasat Chen matched the returning statues' fracture lines down to the millimeter.",
    },
    timeline: [
      {
        year: { km: "គ.ស. ៩២៨", en: "c. 928 CE" },
        label: { km: "ដំឡើងនៅខ្លោងទ្វារកោះកេរ្តិ៍", en: "Installed at Koh Ker Gates" },
        detail: { km: "ឈរយាមខ្លោងទ្វារប្រាសាទធំ និងប្រាសាទចិន", en: "Guarded the ceremonial thresholds of Lingapura" },
      },
      {
        year: { km: "១៩៧២", en: "1972" },
        label: { km: "ត្រូវបានអារកាត់ចេញពីជើងទម្រ", en: "Severed from Pedestals" },
        detail: { km: "បន្សល់ទុកតែបាតជើងថ្មជាសាក្សីប្រវត្តិសាស្ត្រ", en: "Looters left only the stone feet anchored in place" },
      },
      {
        year: { km: "២០១៣–២០១៤", en: "2013–2014" },
        label: { km: "ភស្តុតាងជើងទម្រឈ្នះក្ដី", en: "Pedestal Proof Wins Return" },
        detail: { km: "សារមន្ទីរ និងផ្ទះដេញថ្លៃអាមេរិកប្រគល់ត្រឡប់មកកម្ពុជា", en: "US museums & auction houses return Koh Ker figures" },
      },
      {
        year: { km: "២០១៤–បច្ចុប្បន្ន", en: "2014–Present" },
        label: { km: "ជួបជុំគ្រួសាររូបសំណាកកោះកេរ្តិ៍", en: "Reunited in Phnom Penh" },
        detail: { km: "តាំងបង្ហាញជាបណ្ដុំអ្នកចម្បាំងកោះកេរ្តិ៍ដ៏អស្ចារ្យ", en: "Reassembled together as a sacred Koh Ker ensemble" },
      },
    ],
  },
  {
    id: "west-mebon-vishnu",
    catalogNo: "KH-04 · WEST MEBON",
    title: {
      km: "ព្រះវិស្ណុផ្ទំសំរឹទ្ធដ៏មហិមា (ប្រាសាទមេបុណ្យខាងលិច)",
      en: "Colossal Bronze Reclining Vishnu of West Mebon",
    },
    subtitle: {
      km: "សិល្បៈបាពួន · សតវត្សរ៍ទី១១ · ប្រវែងដើមជាង ៦ ម៉ែត្រ",
      en: "Baphuon Style · 11th Century · Originally Over 6 Meters Long",
    },
    originSite: { km: "ប្រាសាទមេបុណ្យខាងលិច · បារាយណ៍ទឹកថ្លា", en: "West Mebon Island, Angkor" },
    originCoords: [103.8007, 13.4342],
    abroadCity: { km: "ប៉ារីស · កិច្ចសហការអភិរក្ស Musée Guimet", en: "Paris · Conservation Loan & Return" },
    abroadCoords: [2.2937, 48.8652],
    returnYear: 2025,
    era: { km: "ពាក់កណ្តាលសតវត្សរ៍ទី១១", en: "Mid-11th Century CE" },
    material: { km: "សំរឹទ្ធសុទ្ធ (បដិមាសំរឹទ្ធធំបំផុតក្នុងអរិយធម៌ខ្មែរ)", en: "Monumental Cast Bronze (Largest in Khmer History)" },
    photo: "/assets/repatriation/west-mebon-vishnu.jpg",
    photoFit: "cover",
    photoCredit: "National Museum of Cambodia · Wikimedia Commons (CC BY-SA)",
    distanceKm: 9890,
    story: {
      km: "រកឃើញនៅឆ្នាំ ១៩៣៦ លើកោះប្រាសាទមេបុណ្យខាងលិចកណ្តាលបារាយណ៍ទឹកថ្លា ព្រះវិស្ណុផ្ទំសំរឹទ្ធអង្គនេះគឺជាបដិមាសំរឹទ្ធធំបំផុតដែលបុព្វបុរសខ្មែរធ្លាប់សិតឡើង។ ព្រះអង្គត្រូវបាននាំទៅសិក្សាអភិរក្សវិទ្យាសាស្ត្រ និងដាក់តាំងជាទូតវប្បធម៌ខ្មែរនៅសារមន្ទីរ Guimet ទីក្រុងប៉ារីស មុនវិលត្រឡប់មកគង់នៅភ្នំពេញវិញ។",
      en: "Excavated in 1936 on the island temple of West Mebon inside Angkor's 8 km West Baray, this colossal Reclining Vishnu is the largest bronze statue ever cast in Southeast Asia. Following advanced scientific conservation and a celebrated diplomatic exhibition at Paris's Musée Guimet, the masterpiece returns home to Phnom Penh.",
    },
    reunificationNote: {
      km: "អ្នកដំណើរចិន ជីវ តាក្វាន់ នៅឆ្នាំ ១២៩៦ ធ្លាប់កត់ត្រាថា ទឹកពិសិដ្ឋហូរចេញពីផ្ចិតនៃបដិមាសំរឹទ្ធដ៏មហិមានេះ។",
      en: "Chinese envoy Zhou Daguan (1296 CE) famously recorded sacred water flowing continuously from the colossal bronze deity's navel.",
    },
    timeline: [
      {
        year: { km: "គ.ស. ១០៥០", en: "c. 1050 CE" },
        label: { km: "សិតឡើងកណ្តាលបារាយណ៍", en: "Cast for West Mebon" },
        detail: { km: "សំរឹទ្ធប្រវែងជាង ៦ ម៉ែត្រ តំណាងឱ្យកំណើតចក្រវាល", en: "6-meter cosmic Vishnu presiding over the West Baray" },
      },
      {
        year: { km: "១៩៣៦", en: "1936" },
        label: { km: "ការរកឃើញជាប្រវត្តិសាស្ត្រ", en: "Excavated at Angkor" },
        detail: { km: "រកឃើញបំណែកធំៗចំនួន ២៧ ផ្ទាំង រក្សាទុកនៅភ្នំពេញ", en: "27 monumental bronze fragments unearthed & moved to Phnom Penh" },
      },
      {
        year: { km: "២០២៤–២០២៥", en: "2024–2025" },
        label: { km: "អភិរក្សវិទ្យាសាស្ត្រនៅប៉ារីស", en: "C2RMF & Musée Guimet Exhibition" },
        detail: { km: "សិក្សាស្កេន 3D និងជួសជុលដោយអ្នកជំនាញបារាំង-ខ្មែរ", en: "Joint Franco-Cambodian 3D scanning & conservation" },
      },
      {
        year: { km: "២០២៥", en: "2025" },
        label: { km: "វិលត្រឡប់មកសារមន្ទីរជាតិកម្ពុជា", en: "Returns to National Museum" },
        detail: { km: "បន្តគង់ជាបេតិកភណ្ឌឯកនៃព្រះរាជាណាចក្រកម្ពុជា", en: "Returns permanently to Cambodia's National Museum" },
      },
    ],
  },
  {
    id: "phnom-da-ensemble",
    catalogNo: "KH-05 · PHNOM DA",
    title: {
      km: "ព្រះវិស្ណុ ព្រះរាម និងពលរាម (សិល្បៈភ្នំដា សតវត្សរ៍ទី៦)",
      en: "Vishnu, Rama & Balarama Ensemble of Phnom Da",
    },
    subtitle: {
      km: "សម័យហ្វូណន–មុនអង្គរ · ខេត្តតាកែវ",
      en: "Funan / Pre-Angkor Era · Takeo Province",
    },
    originSite: { km: "ប្រាសាទភ្នំដា · អង្គរបុរី ខេត្តតាកែវ", en: "Phnom Da, Angkor Borei, Takeo" },
    originCoords: [104.9803, 10.9574],
    abroadCity: { km: "ប៉ារីស & សាន់ហ្វ្រាន់ស៊ីស្កូ (ការផ្គុំបំណែក)", en: "Paris & San Francisco (Fragment Reunification)" },
    abroadCoords: [-122.4194, 37.7749],
    returnYear: 2016,
    era: { km: "សតវត្សរ៍ទី៦–៧ (ដើមកំណើតសិល្បៈខ្មែរ)", en: "6th–7th Century CE (Dawn of Khmer Art)" },
    material: { km: "ថ្មភក់ប្រផេះរឹង (ប៉ូលារលោង)", en: "Polished Pre-Angkorian Gray Sandstone" },
    photo: "/assets/repatriation/phnom-da-rama-vishnu.jpg",
    photoFit: "cover",
    photoCredit: "National Museum of Cambodia · Wikimedia Commons (CC BY-SA)",
    distanceKm: 13260,
    story: {
      km: "រូបសំណាកភ្នំដាគឺជាស្នាដៃចម្លាក់ថ្មបុរាណចំណាស់បំផុត និងល្អឯកបំផុតរបស់អរិយធម៌ខ្មែរសម័យនគរភ្នំ។ ក្នុងកិច្ចសហការអន្តរជាតិ បំណែកព្រះសិរ និងបដិមាហរិហរៈ–ព្រះគ្រឹស្នាជាច្រើនដែលធ្លាប់បែកខ្ញែកនៅបរទេស ត្រូវបានបញ្ជូនមកផ្គុំភ្ជាប់នឹងដងខ្លួនដើមវិញយ៉ាងពេញលេញនៅភ្នំពេញ។",
      en: "The 6th-century statues of Phnom Da represent the luminous dawn of monumental Khmer sculpture. Through landmark international cooperation, severed heads and companion figures once scattered overseas were returned and physically rejoined with their original torsos in Phnom Penh.",
    },
    reunificationNote: {
      km: "ការផ្គុំភ្ជាប់ព្រះសិរ និងដងខ្លួនបដិមាហរិហរៈភ្នំដា (២០១៦) គឺជានិមិត្តរូបនៃការផ្សះផ្សាបេតិកភណ្ឌដែលបែកបាក់។",
      en: "Rejoining the Phnom Da Harihara head from abroad to its Cambodian torso in 2016 became an emblem of cultural restoration.",
    },
    timeline: [
      {
        year: { km: "ស.វ.ទី៦", en: "6th Century" },
        label: { km: "ឆ្លាក់នៅរាជធានីអង្គរបុរី", en: "Carved at Angkor Borei" },
        detail: { km: "កំពូលសិល្បៈចម្លាក់ថ្មភក់សម័យនគរភ្នំ (ហ្វូណន)", en: "Pinnacle of Funan royal sandstone sculpture" },
      },
      {
        year: { km: "ស.វ.ទី១៩–២០", en: "19th–20th C." },
        label: { km: "បែកបំណែករវាងកម្ពុជា និងបរទេស", en: "Separated Across Continents" },
        detail: { km: "ព្រះសិរ និងបំណែកខ្លះត្រូវបាននាំចេញទៅបរទេស", en: "Heads and companion statues split across overseas museums" },
      },
      {
        year: { km: "២០១៦", en: "2016" },
        label: { km: "ពិធីផ្គុំភ្ជាប់ជាប្រវត្តិសាស្ត្រ", en: "Historic Reunification" },
        detail: { km: "ផ្គុំភ្ជាប់ព្រះសិរឡើងវិញនៅសារមន្ទីរជាតិភ្នំពេញ", en: "Severed fragments physically rejoined in Phnom Penh" },
      },
      {
        year: { km: "បច្ចុប្បន្ន", en: "Today" },
        label: { km: "តាំងបង្ហាញនៅសាលមុនអង្គរ", en: "Pre-Angkor Gallery Highlight" },
        detail: { km: "ជាមរតកជាតិដ៏មានតម្លៃបំផុតនៃប្រទេសកម្ពុជា", en: "Centerpiece of the National Museum's Pre-Angkor hall" },
      },
    ],
  },
  {
    id: "national-museum-sanctuary",
    catalogNo: "KH-06 · PHNOM PENH",
    title: {
      km: "សារមន្ទីរជាតិកម្ពុជា — ទីជួបជុំនៃរតនសម្បត្តិជាង ២.២០០ វត្ថុ",
      en: "National Museum of Cambodia — Sanctuary of 2,200+ Returns",
    },
    subtitle: {
      km: "រាជធានីភ្នំពេញ · ស្ថាបនាឆ្នាំ ១៩១៧–១៩២០",
      en: "Phnom Penh · Founded 1917–1920",
    },
    originSite: { km: "ទូទាំងព្រះរាជាណាចក្រកម្ពុជា", en: "All Cambodian Heritage Provinces" },
    originCoords: [103.867, 13.4125],
    abroadCity: { km: "ពិភពលោក → រាជធានីភ្នំពេញ", en: "Worldwide → Phnom Penh" },
    abroadCoords: [-74.006, 40.7128],
    returnYear: 2026,
    era: { km: "១៩៩៦ — បច្ចុប្បន្ន", en: "1996 — Present" },
    material: { km: "បណ្ដុំសិល្បៈខ្មែរធំបំផុតលើពិភពលោក", en: "World's Largest Collection of Khmer Art" },
    photo: "/assets/repatriation/national-museum.jpg",
    photoFit: "cover",
    photoCredit: "National Museum of Cambodia · Wikimedia Commons (CC BY-SA)",
    distanceKm: 14780,
    story: {
      km: "គិតចាប់ពីឆ្នាំ ១៩៩៦ រហូតមកដល់បច្ចុប្បន្ន ក្រសួងវប្បធម៌ និងវិចិត្រសិល្បៈ ដោយមានកិច្ចសហការពីអង្គការ UNESCO និងដៃគូអន្តរជាតិ បាននាំយករតនសម្បត្តិវប្បធម៌ខ្មែរជាង ២.២០០ វត្ថុ រួមទាំងគ្រឿងអលង្ការមាសរាជវង្ស ៧៧ ឈុត និងរូបសំណាកកោះកេរ្តិ៍ វិលមកផ្ទះវិញនៅសារមន្ទីរជាតិភ្នំពេញ។",
      en: "Since 1996, Cambodia's Ministry of Culture and Fine Arts—working with UNESCO and international partners—has brought home over 2,200 looted Khmer treasures, including 77 royal Angkorian gold jewels and monumental Koh Ker sculptures, now preserved for future generations at Phnom Penh's National Museum.",
    },
    reunificationNote: {
      km: "បើកទ្វារស្វាគមន៍សាធារណជនជារៀងរាល់ថ្ងៃ ដើម្បីឱ្យយុវជនខ្មែរ និងភ្ញៀវអន្តរជាតិបានឃើញរតនសម្បត្តិបុព្វបុរសផ្ទាល់ភ្នែក។",
      en: "Open daily in central Phnom Penh so Cambodian youth and global visitors can witness the returned ancestral masterworks firsthand.",
    },
    timeline: [
      {
        year: { km: "១៩២០", en: "1920" },
        label: { km: "សម្ពោធសារមន្ទីរជាតិ", en: "Museum Inaugurated" },
        detail: { km: "សាងសង់តាមស្ថាបត្យកម្មប្រពៃណីខ្មែរដំបូលក្បឿងក្រហម", en: "Built in traditional Khmer terracotta pavilion architecture" },
      },
      {
        year: { km: "១៩៩៦", en: "1996" },
        label: { km: "ចាប់ផ្តើមបេសកកម្មទាមទារ", en: "Repatriation Mission Begins" },
        detail: { km: "ច្បាប់ការពារបេតិកភណ្ឌវប្បធម៌ជាតិចូលជាធរមាន", en: "Cambodia enacts landmark cultural heritage protection laws" },
      },
      {
        year: { km: "២០១៤–២០២៤", en: "2014–2024" },
        label: { km: "រលកនៃការវិលត្រឡប់ដ៏ធំ", en: "Historic Waves of Returns" },
        detail: { km: "កោះកេរ្តិ៍ គ្រឿងមាស ៧៧ ឈុត និងរតនសម្បត្តិ The Met ត្រឡប់មកវិញ", en: "Koh Ker warriors, 77 royal gold pieces & The Met collection return" },
      },
      {
        year: { km: "បច្ចុប្បន្ន", en: "Today" },
        label: { km: "ជាង ២.២០០ រតនសម្បត្តិដល់ផ្ទះ", en: "2,200+ Treasures Home" },
        detail: { km: "និមិត្តរូបនៃមោទនភាពជាតិ និងការព្យាបាលប្រវត្តិសាស្ត្រ", en: "A living monument to cultural justice and national pride" },
      },
    ],
  },
];
