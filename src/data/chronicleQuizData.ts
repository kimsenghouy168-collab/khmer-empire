export interface BiText {
  km: string;
  en: string;
}

export interface ChronicleQuestion {
  id: number;
  chapter: BiText;
  question: BiText;
  options: BiText[];
  correctIndex: number;
  explanation: BiText;
  examNote: BiText;
}

export interface RoyalSealProfile {
  id: string;
  catalogCode: string;
  title: BiText;
  khmerHonorific: string;
  eraLine: BiText;
  patronKing: BiText;
  motto: BiText;
  description: BiText;
  /** Verified 2K real archival photograph composited into the 1080x1920 card */
  backdropPhoto: string;
}

export const CHRONICLE_QUESTIONS: ChronicleQuestion[] = [
  {
    id: 1,
    chapter: { km: "០១ · កំណើតចក្រភព", en: "01 · FOUNDING OF ANGKOR" },
    question: {
      km: "តើព្រះមហាក្សត្រអង្គណាជាស្ថាបនិកចក្រភពអង្គរ ដោយប្រកាសឯករាជ្យ និងស្ថាបនាលទ្ធិទេវរាជនៅឆ្នាំ គ.ស. ៨០២ លើកំពូលភ្នំគូលែន?",
      en: "Which sovereign founded the Khmer Empire in 802 CE by declaring independence and establishing the Devaraja ritual atop Phnom Kulen?",
    },
    options: [
      { km: "ព្រះបាទជ័យវរ្ម័នទី២", en: "King Jayavarman II" },
      { km: "ព្រះបាទសូរ្យវរ្ម័នទី២", en: "King Suryavarman II" },
      { km: "ព្រះបាទយសោវរ្ម័នទី១", en: "King Yasovarman I" },
      { km: "ព្រះបាទជ័យវរ្ម័នទី៧", en: "King Jayavarman VII" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ព្រះបាទជ័យវរ្ម័នទី២ បានបង្រួបបង្រួមចេនឡាទឹក និងចេនឡាគោក ហើយប្រារព្ធពិធីចក្រវត្តិន៍លើភ្នំគូលែន (មហេន្ទ្របវ៌ត) នៅឆ្នាំ ៨០២ ដែលជាថ្ងៃកំណើតសម័យអង្គរ។",
      en: "Jayavarman II unified the Khmer principalities and performed the Chakravartin sovereignty ritual on Phnom Kulen (Mahendraparvata) in 802 CE, inaugurating the Angkor Empire.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ ឆ្នាំ ៨០២ = ជ័យវរ្ម័នទី២ + ភ្នំគូលែន + លទ្ធិទេវរាជ។",
      en: "Exam Key: 802 CE = Jayavarman II · Phnom Kulen · Devaraja.",
    },
  },
  {
    id: 2,
    chapter: { km: "០២ · ស្ថាបត្យកម្មអង្គរវត្ត", en: "02 · ANGKOR WAT COSMOLOGY" },
    question: {
      km: "ហេតុអ្វីបានជាប្រាសាទអង្គរវត្តបែរមុខទៅទិសខាងលិច ខុសពីប្រាសាទខ្មែរភាគច្រើនដែលបែរទៅទិសខាងកើត?",
      en: "Why is Angkor Wat uniquely oriented toward the West, unlike nearly all other Khmer temples facing East?",
    },
    options: [
      { km: "ដោយសារខ្វះផ្ទៃដីសាងសង់នៅទិសខាងកើត", en: "Lack of buildable terrain to the east" },
      {
        km: "ឧទ្ទិសដល់ព្រះវិស្ណុ (ទិសខាងលិច) និងជាមហាប្រាសាទរាជ្យរបស់ព្រះបាទសូរ្យវរ្ម័នទី២",
        en: "Dedicated to Vishnu (linked to West) and built as Suryavarman II's royal funerary temple",
      },
      { km: "ដើម្បីបាំងខ្យល់ព្យុះមូសុងរដូវវស្សា", en: "To shield galleries from monsoon winds" },
      { km: "ដោយសារកំពង់ផែដឹកថ្មស្ថិតនៅទិសខាងលិច", en: "Because sandstone quarries lay to the west" },
    ],
    correctIndex: 1,
    explanation: {
      km: "ក្នុងគម្ពីរព្រហ្មញ្ញសាសនា ទិសខាងលិចផ្សារភ្ជាប់នឹងព្រះវិស្ណុ ហើយចម្លាក់ថែវជាន់ទី១ ត្រូវដើរទស្សនាបញ្ច្រាសទ្រនិចនាឡិកា (Prasavya) ដែលបញ្ជាក់ពីតួនាទីជាមហាប្រាសាទរាជ្យ។",
      en: "In Hindu cosmology, the West belongs to Vishnu, and Angkor Wat's bas-reliefs are read counter-clockwise (prasavya)—confirming its dual role as state temple and royal mausoleum.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ អង្គរវត្ត = សូរ្យវរ្ម័នទី២ (១១១៣–១១៥០) · ព្រះវិស្ណុ · បែរលិច។",
      en: "Exam Key: Angkor Wat = Suryavarman II (1113–1150) · Vishnu · West-facing.",
    },
  },
  {
    id: 3,
    chapter: { km: "០៣ · អរិយធម៌ធារាសាស្ត្រ", en: "03 · HYDRAULIC METROPOLIS" },
    question: {
      km: "តើ «បារាយណ៍» និង «កសិណទឹក ១៩០ ម៉ែត្រ» មានតួនាទីសំខាន់បំផុតអ្វីខ្លះក្នុងភាពរុងរឿងនៃចក្រភពខ្មែរ?",
      en: "What was the foundational purpose of Angkor's giant Barays and Angkor Wat's 190-meter moat?",
    },
    options: [
      { km: "សម្រាប់តែប្រារព្ធពិធីប្រណាំងទូករាជ្យប៉ុណ្ណោះ", en: "Purely for ceremonial royal boat races" },
      {
        km: "ស្តុកទឹកស្រោចស្រពស្រែបាន ២–៣ ដង/ឆ្នាំ និងរក្សាលំនឹងទឹកក្រោមដីទ្រទ្រង់គ្រឹះប្រាសាទ",
        en: "Storing monsoon water for multi-harvest rice surpluses & stabilizing sandy temple foundations",
      },
      { km: "ប្រើសម្រាប់លាងដុសខាត់ដុំថ្មភក់", en: "Washing quarried sandstone blocks" },
      { km: "ធ្វើជាកំពង់ផែពាណិជ្ជកម្មសមុទ្រ", en: "Serving as a deep-water ocean port" },
    ],
    correctIndex: 1,
    explanation: {
      km: "ប្រព័ន្ធធារាសាស្ត្រអង្គរអនុញ្ញាតឱ្យផលិតស្រូវបានច្រើនរដូវ ចិញ្ចឹមប្រជាជនជិត ១ លាននាក់ និងរក្សាសំណើមដីខ្សាច់ក្រោមអង្គរវត្តមិនឱ្យស្រុតក្រោមទម្ងន់ថ្ម ៥ លានតោន។",
      en: "Angkor's hydraulic grid fed nearly a million residents through year-round harvests while keeping the sandy subsoil uniformly saturated so 5 million tons of stone would never sink.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ នយោបាយទឹក (បារាយណ៍ ប្រឡាយ កសិណ) = មូលដ្ឋានសេដ្ឋកិច្ចអង្គរ។",
      en: "Exam Key: Hydraulic policy (barays & canals) = economic engine of Angkor.",
    },
  },
  {
    id: 4,
    chapter: { km: "០៤ · រាជធានីកោះកេរ្តិ៍", en: "04 · PYRAMID CAPITAL OF KOH KER" },
    question: {
      km: "តើប្រាសាទធំរាងពីរ៉ាមីត ៧ ជាន់ កម្ពស់ ៣៦ ម៉ែត្រ នៅរាជធានីកោះកេរ្តិ៍ (UNESCO ២០២៣) សាងសង់ដោយព្រះមហាក្សត្រអង្គណា?",
      en: "Which monarch erected the 7-tiered, 36-meter Prasat Thom pyramid at the UNESCO capital of Koh Ker?",
    },
    options: [
      { km: "ព្រះបាទជ័យវរ្ម័នទី៤ (គ.ស. ៩២១–៩៤៤)", en: "King Jayavarman IV (921–944 CE)" },
      { km: "ព្រះបាទឥន្ទ្រវរ្ម័នទី១", en: "King Indravarman I" },
      { km: "ព្រះបាទរាជេន្ទ្រវរ្ម័នទី២", en: "King Rajendravarman II" },
      { km: "ព្រះបាទពញាយ៉ាត", en: "King Ponhea Yat" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ព្រះបាទជ័យវរ្ម័នទី៤ បានផ្លាស់រាជធានីពីអង្គរមកកោះកេរ្តិ៍ (ឆោកគគីរ) អស់រយៈពេល ២៣ ឆ្នាំ និងសាងសង់ប្រាសាទធំ ៧ ជាន់ដ៏អស្ចារ្យតែមួយគត់នៅអាស៊ីអាគ្នេយ៍។",
      en: "Jayavarman IV shifted the capital to Koh Ker (Lingapura) for 23 bold years, constructing Prasat Thom—Southeast Asia's iconic 7-level stepped sanctuary.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ កោះកេរ្តិ៍ (៩២១–៩៤៤) = ជ័យវរ្ម័នទី៤ · UNESCO ១៧ កញ្ញា ២០២៣។",
      en: "Exam Key: Koh Ker (921–944 CE) = Jayavarman IV · UNESCO 2023.",
    },
  },
  {
    id: 5,
    chapter: { km: "០៥ · មហាសង្គមកិច្ចជ័យវរ្ម័នទី៧", en: "05 · WELFARE OF JAYAVARMAN VII" },
    question: {
      km: "ក្រៅពីសាងសង់អង្គរធំ បាយ័ន និងតាព្រហ្ម តើព្រះបាទជ័យវរ្ម័នទី៧ បានសាងសង់សំណង់សាធារណៈអ្វីខ្លះទូទាំងចក្រភព?",
      en: "Beyond Angkor Thom, Bayon, and Ta Prohm, what empire-wide public welfare network did Jayavarman VII construct?",
    },
    options: [
      {
        km: "មន្ទីរពេទ្យ ១០២ កន្លែង (អរោគ្យសាលា) និងធម្មសាលា ១២១ តាមផ្លូវរាជ្យ",
        en: "102 free public hospitals (Arogyasala) & 121 highway rest houses (Dharmasala)",
      },
      { km: "កំពង់ផែនាវាសមុទ្រ ៤០ កន្លែង", en: "40 deep-sea trading harbors" },
      { km: "សាលាប្រដាល់ និងកីឡដ្ឋាន ៦០ កន្លែង", en: "60 royal martial arenas" },
      { km: "ប៉មយាមដែក ២០០ កន្លែង", en: "200 iron border watchtowers" },
    ],
    correctIndex: 0,
    explanation: {
      km: "សិលាចារឹកប្រាសាទតាព្រហ្ម និងព្រះខ័នកត់ត្រាថា ព្រះបាទជ័យវរ្ម័នទី៧ បានកសាងអរោគ្យសាលា ១០២ កន្លែងព្យាបាលប្រជារាស្ត្រគ្រប់វណ្ណៈដោយឥតគិតថ្លៃ និងធម្មសាលា ១២១ កន្លែង។",
      en: "Inscriptions at Ta Prohm and Preah Khan record 102 public hospitals treating all four castes free of charge and 121 stone rest houses spaced every ~15 km along imperial highways.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ «ទុក្ខរបស់ប្រជារាស្ត្រ គឺជាទុក្ខរបស់ព្រះមហាក្សត្រ» — សិលាចារឹកសាយហ្វុង។",
      en: "Exam Key: 'The suffering of his subjects was the suffering of the King.' — Say Fong Stele.",
    },
  },
  {
    id: 6,
    chapter: { km: "០៦ · តារាសាស្ត្រអង្គរវត្ត", en: "06 · EQUINOX ASTRONOMY" },
    question: {
      km: "តើបាតុភូតតារាសាស្ត្រដ៏ល្បីល្បាញអ្វីដែលកើតឡើងនៅប្រាសាទអង្គរវត្ត រៀងរាល់ខែមីនា និងខែកញ្ញា?",
      en: "Which celebrated astronomical alignment occurs at Angkor Wat every March and September?",
    },
    options: [
      { km: "ព្រះចន្ទលិចចំកណ្តាលកសិណទឹក", en: "Moonset directly inside the western moat" },
      {
        km: "ព្រះអាទិត្យរះចំកំពូលប្រាង្គផ្កាឈូកកណ្តាល (ថ្ងៃសមរាត្រី / Equinox)",
        en: "The rising sun aligns dead-center above the 65m central lotus tower (Equinox)",
      },
      { km: "ស្រមោលប្រាសាទលិចបាត់ទាំងស្រុងនៅពេលរសៀល", en: "All tower shadows vanish in the afternoon" },
      { km: "ផ្កាយរះតម្រង់ជួរលើខ្លោងទ្វារខាងជើង", en: "Constellations align over the North Gate" },
    ],
    correctIndex: 1,
    explanation: {
      km: "វិស្វករ និងតារាវិទូសម័យអង្គរបានគណនាអ័ក្សប្រាសាទយ៉ាងជាក់លាក់ ដើម្បីឱ្យនៅថ្ងៃសមរាត្រី (ប្រហែល ២១ មីនា និង ២២–២៣ កញ្ញា) ព្រះអាទិត្យរះចំកណ្តាលកំពូលប្រាង្គខ្ពស់បំផុត។",
      en: "Angkorian astronomers calibrated the western causeway and central 65-meter tower so that every spring (~Mar 21) and autumn (~Sep 22–23) equinox, sunrise crowns the exact apex.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ សមរាត្រី (Equinox) = ពេលថ្ងៃ និងពេលយប់មានរយៈពេលស្មើគ្នា (មីនា & កញ្ញា)។",
      en: "Exam Key: Equinox = equal day & night (March & September).",
    },
  },
  {
    id: 7,
    chapter: { km: "០៧ · វិស្វកម្មដឹកជញ្ជូនថ្មភក់", en: "07 · SANDSTONE LOGISTICS" },
    question: {
      km: "តើដុំថ្មភក់ប្រមាណ ៥ លានតោនសម្រាប់សង់អង្គរវត្ត ត្រូវបានដឹកជញ្ជូនពីភ្នំគូលែនចម្ងាយជាង ៤០ គ.ម មកដោយវិធីណា?",
      en: "How were roughly 5 million tons of sandstone blocks transported 40+ km from Phnom Kulen to Angkor Wat?",
    },
    options: [
      { km: "ប្រើរទេះដែកអូសកាត់ជួរភ្នំ", en: "Pulled on iron wagons across mountain ridges" },
      {
        km: "បណ្ដែតតាមក្បូនឫស្សីតាមប្រឡាយទឹកបុរាណនៅរដូវវស្សា និងទាញដោយដំរី",
        en: "Floated on bamboo rafts through engineered monsoon canals, then hauled by elephants",
      },
      { km: "កាត់ចេញពីស្រទាប់ថ្មក្រោមប្រាសាទផ្ទាល់", en: "Quarried directly beneath Angkor Wat's moat" },
      { km: "ដឹកតាមសំពៅសមុទ្រមកពីឥណ្ឌា", en: "Shipped across the ocean from India" },
    ],
    correctIndex: 1,
    explanation: {
      km: "រូបភាពផ្កាយរណប និងការស្រាវជ្រាវបុរាណវិទ្យាបានរកឃើញបណ្តាញប្រឡាយទឹកប្រវែងជាង ៣៥ គ.ម តភ្ជាប់ជើងភ្នំគូលែនត្រង់មកកសិណអង្គរវត្ត ដោយដុំថ្មត្រូវបានផ្គុំដោយគ្មានបាយអ។",
      en: "Satellite archaeology uncovered a 35+ km network of ancient freight canals linking the Kulen quarries straight to Angkor Wat, where blocks were ground flush and fitted without mortar.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ ប្រភពថ្មភក់ = ភ្នំគូលែន · បច្ចេកទេសផ្គុំ = ដុសខាត់ជិតស្និទ្ធគ្មានបាយអ។",
      en: "Exam Key: Quarry = Phnom Kulen · Joinery = precision-ground mortarless blocks.",
    },
  },
  {
    id: 8,
    chapter: { km: "០៨ · ការផ្លាស់រាជធានីឆ្នាំ ១៤៣១", en: "08 · TRANSITION OF 1431 CE" },
    question: {
      km: "តាមការស្រាវជ្រាវប្រវត្តិសាស្ត្រសម័យទំនើប តើកត្តារួមអ្វីខ្លះដែលនាំឱ្យព្រះមហាក្សត្រខ្មែរផ្លាស់រាជធានីមកចតុមុខ (ភ្នំពេញ) នៅសតវត្សរ៍ទី១៥?",
      en: "According to modern archaeology, what combined factors led the Khmer royal court to shift south to Chaktomuk (Phnom Penh) in the 15th century?",
    },
    options: [
      { km: "ដោយសារភ្នំភ្លើងផ្ទុះនៅតំបន់អង្គរ", en: "A volcanic eruption near Siem Reap" },
      {
        km: "ការប្រែប្រួលអាកាសធាតុមូសុងប៉ះពាល់បារាយណ៍ ការកើនឡើងពាណិជ្ជកម្មសមុទ្រ និងសម្ពាធសង្គ្រាម",
        en: "Extreme monsoon droughts stressing the barays, booming maritime river trade, and regional warfare",
      },
      { km: "ប្រជាជនបោះបង់អង្គរវត្តចោលទាំងស្រុងគ្មានអ្នកថែរក្សា", en: "Total abandonment of Angkor Wat overnight" },
      { km: "ទឹកបឹងទន្លេសាបរីងស្ងួតបាត់ទាំងស្រុង", en: "Complete disappearance of Lake Tonle Sap" },
    ],
    correctIndex: 1,
    explanation: {
      km: "វង់ដើមឈើបុរាណបង្ហាញពីគ្រោះរាំងស្ងួតធ្ងន់ធ្ងរឆ្លាស់នឹងទឹកជំនន់ធំប៉ះពាល់ប្រព័ន្ធធារាសាស្ត្រ គួបផ្សំនឹងពាណិជ្ជកម្មសមុទ្រដែលអំណោយផលដល់ទន្លេចតុមុខ។ ទោះយ៉ាងណា អង្គរវត្តនៅតែជាទីសក្ការៈមិនដែលបោះបង់ឡើយ។",
      en: "Paleoclimate tree rings confirm severe megadroughts and mega-monsoons that damaged Angkor's canal network as maritime trade drew the court to Phnom Penh's Four Rivers—yet Angkor Wat remained a continuously venerated living temple.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ តែងសេចក្ដីបាក់ឌុបត្រូវលើកទាំងកត្តាធម្មជាតិ សេដ្ឋកិច្ចពាណិជ្ជកម្ម និងសង្គ្រាម។",
      en: "Exam Key: Strong essays synthesize climate, maritime trade shift, and geopolitical pressure.",
    },
  },
];

export const ROYAL_SEAL_PROFILES: RoyalSealProfile[] = [
  {
    id: "temple-astronomer",
    catalogCode: "SEAL I · EQUINOX AXIS",
    title: { km: "តារាវិទូប្រាសាទភ្នំ", en: "Royal Temple Astronomer" },
    khmerHonorific: "ព្រាហ្មណ៍តារាសាស្ត្រអង្គរ",
    eraLine: { km: "គ.ស. ១១១៣ — ១១៥០ · ប្រាសាទអង្គរវត្ត", en: "1113 — 1150 CE · ANGKOR WAT" },
    patronKing: { km: "ព្រះបាទសូរ្យវរ្ម័នទី២", en: "King Suryavarman II" },
    motto: {
      km: "ភ្ជាប់ផ្ទៃមេឃ និងផែនដីតាមរយៈធរណីមាត្រពិសិដ្ឋ",
      en: "Aligning heaven and earth through sacred geometry.",
    },
    description: {
      km: "អ្នកប្រាជ្ញដែលគណនាអ័ក្សព្រះអាទិត្យសមរាត្រីឱ្យរះចំកំពូលប្រាង្គផ្កាឈូកកណ្តាលអង្គរវត្ត កម្ពស់ ៦៥ ម៉ែត្រ។",
      en: "Master scholar who calibrated Angkor Wat's 65-meter central lotus tower to crown the equinox sunrise.",
    },
    backdropPhoto: "/assets/temples/angkor-wat.jpg",
  },
  {
    id: "hydraulic-master",
    catalogCode: "SEAL II · BARAY NETWORK",
    title: { km: "មហាវិស្វករធារាសាស្ត្រ", en: "Master Hydraulic Engineer" },
    khmerHonorific: "វិស្វករបារាយណ៍អង្គរ",
    eraLine: { km: "គ.ស. ៨៨៩ — ១១៥០ · ទីក្រុងធារាសាស្ត្រ", en: "889 — 1150 CE · HYDRAULIC CITY" },
    patronKing: { km: "ព្រះបាទយសោវរ្ម័នទី១ & សូរ្យវរ្ម័នទី២", en: "Yasovarman I & Suryavarman II" },
    motto: {
      km: "គ្រប់គ្រងទឹក គឺគ្រប់គ្រងជីវិត និងភាពស្ថិតស្ថេរនៃចក្រភព",
      en: "Master the monsoon waters, sustain an empire.",
    },
    description: {
      km: "ស្ថាបនិកប្រព័ន្ធបារាយណ៍ និងកសិណទឹកទទឹង ១៩០ ម៉ែត្រ ដែលចិញ្ចឹមមហានគរ និងទ្រទ្រង់គ្រឹះថ្ម ៥ លានតោន។",
      en: "Architect of the giant Barays and 190-meter cosmic moat sustaining Greater Angkor and five million tons of sandstone.",
    },
    backdropPhoto: "/assets/temples/bayon.jpg",
  },
  {
    id: "royal-sculptor",
    catalogCode: "SEAL III · KOH KER & BAYON",
    title: { km: "មេជាងចម្លាក់ថ្មភក់រាជវាំង", en: "Royal Master Sculptor" },
    khmerHonorific: "មហាសិល្បករថ្មភក់",
    eraLine: { km: "គ.ស. ៩២១ — ១២១៨ · កោះកេរ្តិ៍ & បាយ័ន", en: "921 — 1218 CE · KOH KER & BAYON" },
    patronKing: { km: "ព្រះបាទជ័យវរ្ម័នទី៤ & ជ័យវរ្ម័នទី៧", en: "Jayavarman IV & Jayavarman VII" },
    motto: {
      km: "ផ្តល់ដង្ហើម និងស្នាមញញឹមអមតៈលើផ្ទាំងថ្មភក់",
      en: "Breathing timeless life and compassion into living sandstone.",
    },
    description: {
      km: "សិល្បករឯកដែលដុសខាត់ដុំថ្មគ្មានបាយអ ឆ្លាក់អប្សរា ៣.០០០ អង្គ និងព្រះភ័ក្ត្រញញឹម ២១៦ នៃប្រាសាទបាយ័ន។",
      en: "Master artisan of mortarless joinery, 3,000 unique Apsaras, and the 216 serene faces of Bayon.",
    },
    backdropPhoto: "/assets/temples/banteay-srei.jpg",
  },
  {
    id: "pyramid-architect",
    catalogCode: "SEAL IV · LINGAPURA",
    title: { km: "ស្ថាបត្យករប្រាង្គពីរ៉ាមីតកោះកេរ្តិ៍", en: "Architect of Koh Ker" },
    khmerHonorific: "ស្ថាបត្យករឆោកគគីរ",
    eraLine: { km: "គ.ស. ៩២១ — ៩៤៤ · ប្រាសាទធំ ៧ ជាន់", en: "921 — 944 CE · PRASAT THOM" },
    patronKing: { km: "ព្រះបាទជ័យវរ្ម័នទី៤", en: "King Jayavarman IV" },
    motto: {
      km: "ភាពក្លាហានបង្កើតស្នាដៃថ្មីអស្ចារ្យតែមួយគត់ក្នុងប្រវត្តិសាស្ត្រ",
      en: "Bold vision carved into seven ascending tiers of stone.",
    },
    description: {
      km: "អ្នករចនាប្រាសាទធំរាងពីរ៉ាមីត ៧ ជាន់ កម្ពស់ ៣៦ ម៉ែត្រ និងរចនាបថចម្លាក់កោះកេរ្តិ៍ដ៏មានថាមពល។",
      en: "Creator of the 36-meter 7-tiered stepped pyramid at Koh Ker and its monumental, kinetic sculptural legacy.",
    },
    backdropPhoto: "/assets/temples/koh-ker.jpg",
  },
];
