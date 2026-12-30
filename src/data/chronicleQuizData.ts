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

export const QUIZ_QUESTIONS_PER_ROUND = 10;
export const QUIZ_PASS_SCORE = 7;

export const CHRONICLE_QUESTIONS: ChronicleQuestion[] = [
  {
    id: 1,
    chapter: { km: "កំណើតចក្រភពអង្គរ", en: "FOUNDING OF ANGKOR" },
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
    chapter: { km: "ស្ថាបត្យកម្មអង្គរវត្ត", en: "ANGKOR WAT COSMOLOGY" },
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
    chapter: { km: "អរិយធម៌ធារាសាស្ត្រ", en: "HYDRAULIC METROPOLIS" },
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
    chapter: { km: "រាជធានីកោះកេរ្តិ៍", en: "PYRAMID CAPITAL OF KOH KER" },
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
    chapter: { km: "មហាសង្គមកិច្ចជ័យវរ្ម័នទី៧", en: "WELFARE OF JAYAVARMAN VII" },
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
    chapter: { km: "តារាសាស្ត្រអង្គរវត្ត", en: "EQUINOX ASTRONOMY" },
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
    chapter: { km: "វិស្វកម្មដឹកជញ្ជូនថ្មភក់", en: "SANDSTONE LOGISTICS" },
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
    chapter: { km: "ការផ្លាស់រាជធានីឆ្នាំ ១៤៣១", en: "TRANSITION OF 1431 CE" },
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
  {
    id: 9,
    chapter: { km: "ប្រាសាទបាយ័ន & អង្គរធំ", en: "BAYON & ANGKOR THOM" },
    question: {
      km: "តើប្រាសាទបាយ័ននៅចំកណ្តាលក្រុងអង្គរធំមានប្រាង្គសរុបប៉ុន្មាន និងព្រះភ័ក្ត្រញញឹមប្រមាណប៉ុន្មាន?",
      en: "Approximately how many face-towers and serene smiling faces crown Bayon Temple at the heart of Angkor Thom?",
    },
    options: [
      { km: "ប្រាង្គ ៥៤ និងព្រះភ័ក្ត្រញញឹម ២១៦", en: "54 towers and 216 smiling faces" },
      { km: "ប្រាង្គ ៥ និងព្រះភ័ក្ត្រ ២០", en: "5 towers and 20 faces" },
      { km: "ប្រាង្គ ១០៨ និងព្រះភ័ក្ត្រ ៥០០", en: "108 towers and 500 faces" },
      { km: "ប្រាង្គ ១២ និងព្រះភ័ក្ត្រ ៤៨", en: "12 towers and 48 faces" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ប្រាសាទបាយ័នសាងសង់ដោយព្រះបាទជ័យវរ្ម័នទី៧ មានប្រាង្គសរុប ៥៤ ដោយប្រាង្គនីមួយៗឆ្លាក់ព្រះភ័ក្ត្រព្រះពោធិសត្វលោកេស្វរៈចំនួន ៤ បែរទៅគ្រប់ទិសទាំង ៤ (សរុប ២១៦ ព្រះភ័ក្ត្រ)។",
      en: "Built by Jayavarman VII, Bayon's upper terrace rises with 54 gothic sandstone towers, each carved with four monumental faces of Avalokiteshvara gazing in all cardinal directions (216 faces).",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ បាយ័ន = ៥៤ ប្រាង្គ × ៤ មុខ = ២១៦ ព្រះភ័ក្ត្រ។",
      en: "Exam Key: Bayon = 54 towers × 4 faces = 216 faces.",
    },
  },
  {
    id: 10,
    chapter: { km: "ត្បូងពេជ្រសិល្បៈខ្មែរ", en: "JEWEL OF KHMER ART" },
    question: {
      km: "តើប្រាសាទណាមួយដែលល្បីល្បាញថាជា «ត្បូងពេជ្រនៃសិល្បៈខ្មែរ» ដោយសារសាងសង់ពីថ្មភក់ពណ៌ផ្កាឈូករឹង និងមានចម្លាក់ល្អិតបំផុត?",
      en: "Which 10th-century temple is famed as the 'Jewel of Khmer Art' for its hard pink sandstone and filigree carvings?",
    },
    options: [
      { km: "ប្រាសាទបន្ទាយស្រី (គ.ស. ៩៦៧)", en: "Banteay Srei (967 CE)" },
      { km: "ប្រាសាទបាគង", en: "Bakong Temple" },
      { km: "ប្រាសាទតាកែវ", en: "Ta Keo Temple" },
      { km: "ប្រាសាទប្រែរូប", en: "Pre Rup Temple" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ប្រាសាទបន្ទាយស្រីត្រូវបានកសាងឡើងនៅឆ្នាំ ៩៦៧ ដោយព្រាហ្មណ៍យជ្ញវរាហៈ ជាព្រះរាជគ្រូរបស់ព្រះបាទរាជេន្ទ្រវរ្ម័នទី២ ដោយប្រើថ្មភក់ពណ៌ផ្កាឈូករឹងអាចឆ្លាក់ក្បាច់ជ្រៅដូចឈើ។",
      en: "Consecrated in 967 CE by royal counselor Yajnavaraha, Banteay Srei's exceptionally hard pink sandstone allowed sculptors to carve deep, miniature three-dimensional relief pediments.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ បន្ទាយស្រី = ថ្មភក់ផ្កាឈូក · ៩៦៧ · ព្រាហ្មណ៍យជ្ញវរាហៈ។",
      en: "Exam Key: Banteay Srei = pink sandstone · 967 CE · Yajnavaraha.",
    },
  },
  {
    id: 11,
    chapter: { km: "កំណត់ត្រា ជីវ តាក្វាន់", en: "ZHOU DAGUAN'S MEMOIR" },
    question: {
      km: "តើបេសកជនចិនរូបណាដែលបានមកស្នាក់នៅក្រុងអង្គរឆ្នាំ ១២៩៦–១២៩៧ និងសរសេរសៀវភៅ «ប្រពៃណីអ្នកស្រុកចេនឡា»?",
      en: "Which Chinese envoy stayed in Angkor during 1296–1297 CE and authored the famous eyewitness record of Khmer daily life?",
    },
    options: [
      { km: "ជីវ តាក្វាន់ (Zhou Daguan)", en: "Zhou Daguan" },
      { km: "ម៉ាកូ ប៉ូឡូ (Marco Polo)", en: "Marco Polo" },
      { km: "ចឹង ហឺ (Zheng He)", en: "Admiral Zheng He" },
      { km: "ហ្វា សៀន (Faxian)", en: "Faxian" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ជីវ តាក្វាន់ បានរៀបរាប់យ៉ាងលម្អិតអំពីប្រាង្គមាសនៃប្រាសាទបាយ័ន ក្បួនដង្ហែព្រះមហាក្សត្រ ទីផ្សារដឹកនាំដោយស្ត្រីខ្មែរ និងព្រះវិស្ណុផ្ទំសំរឹទ្ធនៅមេបុណ្យខាងលិច។",
      en: "Zhou Daguan spent 11 months in Angkor Thom, leaving the only surviving eyewitness account of its gilded Bayon spire, royal elephant parades, and women-led daily markets.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ ជីវ តាក្វាន់ (១២៩៦–១២៩៧) = រាជ្យព្រះបាទស្រីន្ទ្រវរ្ម័ន។",
      en: "Exam Key: Zhou Daguan (1296–1297 CE) · Reign of Indravarman III.",
    },
  },
  {
    id: 12,
    chapter: { km: "រាជធានីយសោធរបុរៈ", en: "FIRST ANGKOR CAPITAL" },
    question: {
      km: "តើព្រះមហាក្សត្រអង្គណាដែលបានផ្លាស់រាជធានីមកតំបន់អង្គរដំបូងគេ (យសោធរបុរៈ) ជុំវិញភ្នំបាខែង និងជីកបារាយណ៍ខាងកើត?",
      en: "Which monarch established the first Angkor capital (Yasodharapura) around Phnom Bakheng and excavated the East Baray?",
    },
    options: [
      { km: "ព្រះបាទយសោវរ្ម័នទី១ (គ.ស. ៨៨៩–៩១០)", en: "King Yasovarman I (889–910 CE)" },
      { km: "ព្រះបាទជ័យវរ្ម័នទី៥", en: "King Jayavarman V" },
      { km: "ព្រះបាទសូរ្យវរ្ម័នទី១", en: "King Suryavarman I" },
      { km: "ព្រះបាទឦសានវរ្ម័នទី១", en: "King Ishanavarman I" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ព្រះបាទយសោវរ្ម័នទី១ បានស្ថាបនារាជធានីយសោធរបុរៈដោយយកភ្នំបាខែងធ្វើជាចំណុចកណ្តាល និងជីកបារាយណ៍យសោធរតដាក (បារាយណ៍ខាងកើត) ប្រវែង ៧,៥ គ.ម។",
      en: "Yasovarman I moved the capital from Roluos to Angkor around Phnom Bakheng and built the 7.5 km East Baray (Yashodharatataka), founding a metropolis that lasted over 500 years.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ យសោវរ្ម័នទី១ = យសោធរបុរៈ + ភ្នំបាខែង + បារាយណ៍ខាងកើត។",
      en: "Exam Key: Yasovarman I = Yasodharapura · Phnom Bakheng · East Baray.",
    },
  },
  {
    id: 13,
    chapter: { km: "សម័យមុនអង្គរ (ចេនឡា)", en: "PRE-ANGKOR CHENLA ERA" },
    question: {
      km: "តើរមណីយដ្ឋានប្រាសាទឥដ្ឋប្រាំបីជ្រុងដ៏ចំណាស់ណាមួយដែលជារាជធានីអាណាចក្រចេនឡា និងជាបេតិកភណ្ឌ UNESCO ឆ្នាំ ២០១៧?",
      en: "Which ancient Chenla capital in Kampong Thom—famed for octagonal brick sanctuaries—became a UNESCO site in 2017?",
    },
    options: [
      { km: "ប្រាសាទសំបូរព្រៃគុក (ឦសានបុរៈ)", en: "Sambor Prei Kuk (Ishanapura)" },
      { km: "ប្រាសាទបឹងមាលា", en: "Beng Mealea" },
      { km: "ប្រាសាទបន្ទាយឆ្មារ", en: "Banteay Chhmar" },
      { km: "ប្រាសាទព្រះខ័ន", en: "Preah Khan" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ប្រាសាទសំបូរព្រៃគុក ស្ថាបនាដោយព្រះបាទឦសានវរ្ម័នទី១ នាសតវត្សរ៍ទី៧ មានប្រាសាទឥដ្ឋជាង ១០០ ក្នុងព្រៃធម្មជាតិ និងជាគ្រឹះនៃស្ថាបត្យកម្មខ្មែរសម័យអង្គរ។",
      en: "Founded by King Ishanavarman I in the 7th century, Sambor Prei Kuk preserves over 100 brick temples in serene forest, pioneering architectural forms later perfected at Angkor.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ សំបូរព្រៃគុក = សតវត្សរ៍ទី៧ · ចេនឡា · UNESCO ៨ កក្កដា ២០១៧។",
      en: "Exam Key: Sambor Prei Kuk = 7th C. Chenla · UNESCO 2017.",
    },
  },
  {
    id: 14,
    chapter: { km: "មហាប្រាសាទលើជួរភ្នំដងរែក", en: "CLIFF-TOP SANCTUARY" },
    question: {
      km: "តើប្រាសាទខ្មែរណាមួយដែលឈរលើច្រាំងថ្មកម្ពស់ ៥២៥ ម៉ែត្រ នៃជួរភ្នំដងរែក តាមអ័ក្ស ៨០០ ម៉ែត្រ និងចុះបញ្ជី UNESCO ឆ្នាំ ២០០៨?",
      en: "Which UNESCO Khmer sanctuary sits 525 meters atop the Dangrek Mountains escarpment along an 800-meter stepped axis?",
    },
    options: [
      { km: "ប្រាសាទព្រះវិហារ", en: "Preah Vihear Temple" },
      { km: "ប្រាសាទភ្នំជីសូរ", en: "Phnom Chisor" },
      { km: "ប្រាសាទបាភួន", en: "Baphuon Temple" },
      { km: "ប្រាសាទតាព្រហ្ម", en: "Ta Prohm" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ប្រាសាទព្រះវិហារត្រូវបានសាងសង់បន្តគ្នាដោយព្រះមហាក្សត្រខ្មែរជាច្រើនអង្គចាប់ពីសតវត្សរ៍ទី៩ ដល់ទី១២ និងត្រូវបានចុះបញ្ជី UNESCO នៅថ្ងៃទី ៧ ខែកក្កដា ឆ្នាំ ២០០៨។",
      en: "Built across the 9th–12th centuries by successive Khmer kings, Preah Vihear crowns a dramatic 525m cliff overlooking the Cambodian plains and became a UNESCO site on July 7, 2008.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ ប្រាសាទព្រះវិហារ = UNESCO ៧ កក្កដា ២០០៨។",
      en: "Exam Key: Preah Vihear = UNESCO July 7, 2008.",
    },
  },
  {
    id: 15,
    chapter: { km: "ចម្លាក់ថែវអង្គរវត្ត", en: "ANGKOR WAT BAS-RELIEFS" },
    question: {
      km: "នៅក្នុងចម្លាក់ «កូរសមុទ្រទឹកដោះ» ប្រវែង ៤៩ ម៉ែត្រនៅថែវខាងកើតអង្គរវត្ត តើទេវតា និងអសុរៈប្រើអ្វីធ្វើជាខ្សែពួរទាញបង្វិលភ្នំមន្ទរៈ?",
      en: "In Angkor Wat's 49-meter 'Churning of the Ocean of Milk' relief, what do the 88 Devas and 92 Asuras pull as a rope around Mount Mandara?",
    },
    options: [
      { km: "ស្តេចនាគវាសុគី (Vasuki)", en: "The giant serpent king Vasuki" },
      { km: "ខ្សែច្រវាក់មាស", en: "A golden anchor chain" },
      { km: "ឫសដើមស្ពុងយក្ស", en: "Giant silk-cotton tree roots" },
      { km: "កន្ទុយសត្វគ្រុឌ", en: "The wings of Garuda" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ទេវតា ៨៨ អង្គ និងអសុរៈ ៩២ អង្គ រួមគ្នាទាញស្តេចនាគវាសុគី ដោយមានព្រះវិស្ណុឈរកណ្តាល និងអវតារអណ្តើក «កូម៌» ទ្របាតភ្នំ ដើម្បីផលិតទឹកអម្រឹត។",
      en: "88 Devas and 92 Asuras pull the serpent Vasuki for 1,000 years while Vishnu guides the pivot atop his tortoise avatar Kurma, releasing Apsaras and the elixir of immortality.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ ថែវខាងកើតអង្គរវត្ត = កូរសមុទ្រទឹកដោះ (ទេវតា ៨៨ · អសុរៈ ៩២ · នាគវាសុគី)។",
      en: "Exam Key: East Gallery = 88 Devas · 92 Asuras · Serpent Vasuki.",
    },
  },
  {
    id: 16,
    chapter: { km: "ប្រាសាទតាព្រហ្ម (រាជវិហារ)", en: "TA PROHM MONASTERY" },
    question: {
      km: "តើព្រះបាទជ័យវរ្ម័នទី៧ បានសាងសង់ប្រាសាទតាព្រហ្ម (ឆ្នាំ ១១៨៦) ដើម្បីឧទ្ទិសជូននរណា?",
      en: "Whom did King Jayavarman VII honor when dedicating the Buddhist monastery-university of Ta Prohm in 1186 CE?",
    },
    options: [
      { km: "ព្រះមាតារបស់ព្រះអង្គ (ជាព្រះនាងប្រាជ្ញាបារមីតា)", en: "His mother (in the form of Prajnaparamita, Perfection of Wisdom)" },
      { km: "ព្រះបិតារបស់ព្រះអង្គ", en: "His father (honored at Preah Khan instead)" },
      { km: "មេទ័ពជើងទឹកបឹងទន្លេសាប", en: "His Tonle Sap naval commanders" },
      { km: "បេសកជនចិន ជីវ តាក្វាន់", en: "Chinese envoy Zhou Daguan" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ប្រាសាទតាព្រហ្ម (រាជវិហារ) ឧទ្ទិសដល់ព្រះមាតារបស់ព្រះបាទជ័យវរ្ម័នទី៧ ចំណែកប្រាសាទព្រះខ័ន (ឆ្នាំ ១១៩១) ឧទ្ទិសដល់ព្រះបិតារបស់ព្រះអង្គ។",
      en: "Ta Prohm (1186) honored Jayavarman VII's mother as Prajnaparamita, while Preah Khan (1191) honored his father as Avalokiteshvara.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ តាព្រហ្ម = ឧទ្ទិសព្រះមាតា · ព្រះខ័ន = ឧទ្ទិសព្រះបិតា។",
      en: "Exam Key: Ta Prohm = Mother · Preah Khan = Father.",
    },
  },
  {
    id: 17,
    chapter: { km: "រតនសម្បត្តិវិលត្រឡប់", en: "REPATRIATED TREASURES" },
    question: {
      km: "តើភស្តុតាងបុរាណវិទ្យាដ៏សំខាន់អ្វីដែលជួយឱ្យកម្ពុជាឈ្នះក្ដីទាមទាររូបសំណាកអ្នកចម្បាំងកោះកេរ្តិ៍ (ប្រាសាទចិន) ត្រឡប់មកវិញ?",
      en: "What irrefutable forensic proof helped Cambodia win back the looted Mahabharata warrior statues of Koh Ker's Prasat Chen?",
    },
    options: [
      {
        km: "បាតជើងថ្មដែលនៅជាប់ជើងទម្រដើមនៅកោះកេរ្តិ៍ ត្រូវគ្នានឹងស្នាមអារកាត់លើរូបសំណាកដល់មីល្លីម៉ែត្រ",
        en: "The severed stone feet still anchored at Koh Ker's pedestals matched the statues' fracture lines to the millimeter",
      },
      { km: "មានលិខិតលក់ដូរសម័យអង្គរ", en: "An ancient Angkorian bill of sale" },
      { km: "មានត្រាឈ្មោះសារមន្ទីរភ្នំពេញលើខ្នងរូបសំណាក", en: "A modern museum ink stamp on the back" },
      { km: "រូបសំណាកធ្វើពីឈើដែលដុះតែនៅកោះកេរ្តិ៍", en: "The statues were carved from rare Koh Ker timber" },
    ],
    correctIndex: 0,
    explanation: {
      km: "នៅសម័យសង្គ្រាម ក្រុមជួញដូរបានអារកាត់រូបសំណាកទុរយោធន៍ និងភីមៈចេញពីជើងទម្រនៅប្រាសាទចិន ដោយបន្សល់ទុកបាតជើងថ្មនៅនឹងកន្លែង ដែលជាភស្តុតាងដាច់ខាតសម្រាប់ការវិលត្រឡប់។",
      en: "Looters sawed Duryodhana and Bhima off at the ankles in the 1970s; matching those exact sandstone breaks to the pedestals remaining in Koh Ker sparked the return of over 2,200 Khmer treasures.",
    },
    examNote: {
      km: "គន្លឹះបេតិកភណ្ឌ៖ គិតពីឆ្នាំ ១៩៩៦ មក កម្ពុជាទទួលរតនសម្បត្តិត្រឡប់មកវិញជាង ២.២០០ វត្ថុ។",
      en: "Heritage Key: Over 2,200 looted Khmer treasures have returned home since 1996.",
    },
  },
  {
    id: 18,
    chapter: { km: "ផ្លូវរាជ្យបុរាណអង្គរ", en: "IMPERIAL ROYAL HIGHWAYS" },
    question: {
      km: "តើផ្លូវរាជ្យបុរាណភាគពាយ័ព្យប្រវែង ២២៥ គ.ម ដែលមានធម្មសាលា ១៧ កន្លែង តភ្ជាប់រាជធានីអង្គរទៅកាន់មជ្ឈមណ្ឌលណាមួយ?",
      en: "Which major imperial northwest sanctuary was linked directly to Angkor by a 225 km royal highway lined with 17 stone rest houses?",
    },
    options: [
      { km: "ប្រាសាទភិម៉ាយ (វិមាយបុរៈ)", en: "Phimai Sanctuary (Vimayapura)" },
      { km: "កំពង់ផែអូរកែវ", en: "Oc Eo Port" },
      { km: "ប្រាសាទភ្នំដា", en: "Phnom Da" },
      { km: "ប្រាសាទបន្ទាយក្ដី", en: "Banteay Kdei" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ផ្លូវរាជ្យពាយ័ព្យប្រវែង ២២៥ គ.ម ឆ្លងកាត់ប្រាសាទបន្ទាយឆ្មារ ទៅដល់ប្រាសាទភិម៉ាយ (ខ្ពង់រាបគោរាជ) ដែលសង់បែរមុខត្រង់មករាជធានីអង្គរ។",
      en: "The 225 km Northwest Imperial Road ran past Banteay Chhmar straight to Phimai on the Khorat Plateau—whose main sanctuary uniquely faces southeast back toward Angkor.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ ផ្លូវរាជ្យអង្គរ → ភិម៉ាយ = ២២៥ គ.ម · ធម្មសាលា ១៧ កន្លែង។",
      en: "Exam Key: Angkor → Phimai Royal Road = 225 km · 17 Dharmasalas.",
    },
  },
  {
    id: 19,
    chapter: { km: "សិល្បៈសំរឹទ្ធអង្គរ", en: "ANGKORIAN BRONZE ART" },
    question: {
      km: "តើបដិមាសំរឹទ្ធដ៏ធំបំផុតក្នុងប្រវត្តិសាស្ត្រអរិយធម៌ខ្មែរ (ប្រវែងដើមជាង ៦ ម៉ែត្រ) ត្រូវបានរកឃើញនៅប្រាសាទណា?",
      en: "At which Angkorian island temple was the largest cast-bronze statue in Khmer history (originally over 6 meters long) excavated?",
    },
    options: [
      { km: "ប្រាសាទមេបុណ្យខាងលិច (ព្រះវិស្ណុផ្ទំសំរឹទ្ធ)", en: "West Mebon (Colossal Reclining Vishnu)" },
      { km: "ប្រាសាទភ្នំបាខែង", en: "Phnom Bakheng" },
      { km: "ប្រាសាទបន្ទាយស្រី", en: "Banteay Srei" },
      { km: "ប្រាសាទប្រាំ កោះកេរ្តិ៍", en: "Prasat Pram, Koh Ker" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ព្រះវិស្ណុផ្ទំសំរឹទ្ធដ៏មហិមានៃប្រាសាទមេបុណ្យខាងលិច (កណ្តាលបារាយណ៍ទឹកថ្លា) ត្រូវបានរកឃើញនៅឆ្នាំ ១៩៣៦ និងជាសម្បត្តិឯកនៅសារមន្ទីរជាតិភ្នំពេញ។",
      en: "Unearthed in 1936 on West Mebon island inside the 8 km West Baray, the 11th-century bronze Reclining Vishnu is the centerpiece of Cambodia's National Museum.",
    },
    examNote: {
      km: "គន្លឹះបេតិកភណ្ឌ៖ ព្រះវិស្ណុផ្ទំមេបុណ្យខាងលិច = បដិមាសំរឹទ្ធធំបំផុតនៅអាស៊ីអាគ្នេយ៍។",
      en: "Heritage Key: West Mebon Vishnu = largest ancient bronze in Southeast Asia.",
    },
  },
  {
    id: 20,
    chapter: { km: "ជីវភាពប្រជារាស្ត្រលើជញ្ជាំងបាយ័ន", en: "DAILY LIFE AT BAYON" },
    question: {
      km: "តើចម្លាក់ថែវខាងក្រៅនៃប្រាសាទបាយ័នមានលក្ខណៈពិសេសខុសពីប្រាសាទអង្គរវត្តត្រង់ចំណុចណា?",
      en: "How do Bayon's outer gallery bas-reliefs uniquely differ from those of Angkor Wat?",
    },
    options: [
      {
        km: "បាយ័នឆ្លាក់ពីជីវភាពរស់នៅប្រចាំថ្ងៃរបស់ប្រជារាស្ត្រ ទីផ្សារ ការដាំស្ល និងសង្គ្រាមជើងទឹកពិតប្រាកដ",
        en: "Bayon vividly documents everyday Khmer citizens, markets, cooking, and real historical naval battles",
      },
      { km: "បាយ័នឆ្លាក់តែរូបផ្កាឈូក និងដំរីប៉ុណ្ណោះ", en: "Bayon only depicts lotus patterns and elephants" },
      { km: "បាយ័នសាងសង់ពីឥដ្ឋក្រហមទាំងស្រុងគ្មានចម្លាក់", en: "Bayon was built solely of plain red brick" },
      { km: "បាយ័នឆ្លាក់តែរឿងមហាភារតៈឥណ្ឌា", en: "Bayon depicts only the Indian Mahabharata" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ខណៈអង្គរវត្តផ្តោតលើរឿងទេវកថា និងក្បួនរាជ្យ ថែវខាងក្រៅប្រវែង ១,២ គ.ម នៃប្រាសាទបាយ័នឆ្លាក់រូបមនុស្សជាង ១១.០០០ នាក់ បង្ហាញពីជីវិតពិតរបស់ប្រជាជនខ្មែរសតវត្សរ៍ទី១២។",
      en: "Bayon's 1.2 km outer gallery is an extraordinary historical filmstrip carved in stone—depicting over 11,000 figures trading, cooking, playing chess, and fighting on Lake Tonle Sap.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ ថែវបាយ័ន = កំណត់ត្រាជីវភាពប្រជារាស្ត្រ និងសង្គ្រាមជើងទឹកបឹងទន្លេសាប។",
      en: "Exam Key: Bayon reliefs = everyday Khmer life & Tonle Sap naval victory.",
    },
  },
  {
    id: 21,
    chapter: { km: "ទេពអប្សរាអង្គរវត្ត", en: "APSARAS OF ANGKOR WAT" },
    question: {
      km: "តើរូបចម្លាក់ទេវតា និងទេពអប្សរាជាង ៣.០០០ អង្គនៅប្រាសាទអង្គរវត្តមានលក្ខណៈអស្ចារ្យអ្វីខ្លះ?",
      en: "What remarkable artistic achievement characterizes the 3,000+ devatas and Apsaras carved across Angkor Wat?",
    },
    options: [
      {
        km: "គ្មានពីរអង្គណាដូចគ្នាបេះបិទឡើយ ដោយមានម៉ូដសក់រហូតដល់ ៣៧ បែបផ្សេងៗគ្នា",
        en: "No two figures are identical, featuring 37 distinct royal hairstyles and unique expressions",
      },
      { km: "ទាំងអស់ត្រូវបានចាក់ពុម្ពដូចគ្នាបេះបិទ", en: "All were cast from a single identical stone mold" },
      { km: "មានតែនៅលើកំពូលប្រាង្គកណ្តាលប៉ុណ្ណោះ", en: "They appear only on the central lotus spire" },
      { km: "ត្រូវបានឆ្លាក់បន្ថែមនៅសតវត្សរ៍ទី១៩", en: "They were added in the 19th century" },
    ],
    correctIndex: 0,
    explanation: {
      km: "អ្នកស្រាវជ្រាវបានចងក្រងឃើញម៉ូដសក់ ៣៧ បែប គ្រឿងអលង្ការមាស និងក្បាច់សំពត់សូត្រផ្សេងៗគ្នា ដែលជាមូលដ្ឋាននៃសិល្បៈរបាំព្រះរាជទ្រព្យខ្មែររហូតសព្វថ្ងៃ។",
      en: "Catalogued across 37 distinct coiffures, woven silk patterns, and mudra gestures, Angkor Wat's devatas form the living foundation of Cambodia's UNESCO-listed Royal Ballet.",
    },
    examNote: {
      km: "គន្លឹះសិល្បៈ៖ អប្សរាអង្គរវត្ត > ៣.០០០ អង្គ · ម៉ូដសក់ ៣៧ បែប។",
      en: "Art Key: 3,000+ devatas · 37 catalogued royal hairstyles.",
    },
  },
  {
    id: 22,
    chapter: { km: "កំណើតប្រាសាទភ្នំ", en: "FIRST SANDSTONE TEMPLE MOUNTAIN" },
    question: {
      km: "តើប្រាសាទណាមួយនៅក្រុមរលួស (ហរិហរាល័យ) ដែលព្រះបាទឥន្ទ្រវរ្ម័នទី១ សាងសង់នៅឆ្នាំ ៨៨១ ជាប្រាសាទភ្នំថ្មភក់ដំបូងគេ?",
      en: "Which temple at Roluos (Hariharalaya) was built by King Indravarman I in 881 CE as Angkor's first great sandstone temple-mountain?",
    },
    options: [
      { km: "ប្រាសាទបាគង", en: "Bakong Temple" },
      { km: "ប្រាសាទនាគព័ន្ធ", en: "Neak Pean" },
      { km: "ប្រាសាទអង្គរវត្ត", en: "Angkor Wat" },
      { km: "ប្រាសាទបឹងមាលា", en: "Beng Mealea" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ប្រាសាទបាគង (៥ ថ្នាក់) សាងសង់ដោយព្រះបាទឥន្ទ្រវរ្ម័នទី១ គឺជាគំរូស្ថាបត្យកម្មប្រាសាទភ្នំរាងពីរ៉ាមីតដំបូងគេ ដែលឈានដល់កំពូលនៅប្រាសាទអង្គរវត្ត។",
      en: "Bakong's five-tiered sandstone pyramid (881 CE) established the architectural template of the Khmer temple-mountain symbolizing Mount Meru.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ ឥន្ទ្រវរ្ម័នទី១ (រលួស) = ប្រាសាទបាគង + ព្រះគោ + បារាយណ៍ឥន្ទ្រតដាក។",
      en: "Exam Key: Indravarman I (Roluos) = Bakong · Preah Ko · Indratataka Baray.",
    },
  },
  {
    id: 23,
    chapter: { km: "កោះព្យាបាលបុរាណ", en: "ANCIENT HEALING ISLAND" },
    question: {
      km: "តើប្រាសាទកណ្តាលទឹកណាមួយដែលមានស្រះពិសិដ្ឋ ៥ និងជានិមិត្តរូបមជ្ឈមណ្ឌលព្យាបាលជំងឺដោយទឹកក្នុងរាជ្យព្រះបាទជ័យវរ្ម័នទី៧?",
      en: "Which island temple with five sacred basins symbolized hydrotherapy and healing under King Jayavarman VII?",
    },
    options: [
      { km: "ប្រាសាទនាគព័ន្ធ (កណ្តាលបារាយណ៍ជ័យតដាក)", en: "Neak Pean (inside Jayatataka Baray)" },
      { km: "ប្រាសាទព្រះគោ", en: "Preah Ko" },
      { km: "ប្រាសាទភិមានអាកាស", en: "Phimeanakas" },
      { km: "ប្រាសាទក្រវ៉ាន់", en: "Prasat Kravan" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ប្រាសាទនាគព័ន្ធសាងសង់លើកោះសិប្បនិម្មិតកណ្តាលបារាយណ៍ជ័យតដាក តំណាងឱ្យស្រះអនោតត្តនៅភ្នំហិមាល័យ ដែលជឿថាទឹកពិសិដ្ឋហូរតាមក្បាលសត្វទាំង ៤ អាចព្យាបាលរោគ។",
      en: "Built on a man-made island in Jayatataka Baray, Neak Pean mirrors the mythical Himalayan healing lake Anavatapta, channeling water through four cardinal animal gargoyles.",
    },
    examNote: {
      km: "គន្លឹះបាក់ឌុប៖ នាគព័ន្ធ = ជ័យវរ្ម័នទី៧ · និមិត្តរូបការព្យាបាលជំងឺដោយទឹកពិសិដ្ឋ។",
      en: "Exam Key: Neak Pean = Jayavarman VII · Sacred hydrotherapy island.",
    },
  },
  {
    id: 24,
    chapter: { km: "គំរូប្លង់មុនអង្គរវត្ត", en: "PROTOTYPE OF ANGKOR WAT" },
    question: {
      km: "តើប្រាសាទថ្មភក់ដ៏ធំក្នុងព្រៃតាមផ្លូវរាជ្យខាងកើតណាមួយ ដែលអ្នកបុរាណវិទ្យាជឿថាជាគំរូប្លង់ដំបូងមុនសាងសង់អង្គរវត្ត?",
      en: "Which vast jungle-draped sandstone temple along the Eastern Royal Highway is widely viewed as Angkor Wat's architectural prototype?",
    },
    options: [
      { km: "ប្រាសាទបឹងមាលា", en: "Beng Mealea" },
      { km: "ប្រាសាទលលៃ", en: "Lolei Temple" },
      { km: "ប្រាសាទភ្នំបូក", en: "Phnom Bok" },
      { km: "ប្រាសាទបក្សីចាំក្រុង", en: "Baksei Chamkrong" },
    ],
    correctIndex: 0,
    explanation: {
      km: "ប្រាសាទបឹងមាលាសាងសង់នៅដើមសតវត្សរ៍ទី១២ មានប្លង់ថែវកាកបាទ កសិណទឹក ១,២ គ.ម និងរចនាបថចម្លាក់ស្រដៀងប្រាសាទអង្គរវត្តយ៉ាងខ្លាំង។",
      en: "Constructed in the early 12th century along the Kulen-to-Angkor sandstone corridor, Beng Mealea shares Angkor Wat's cruciform galleries, moat proportions, and sculptural vocabulary.",
    },
    examNote: {
      km: "គន្លឹះបេតិកភណ្ឌ៖ បឹងមាលា = ផ្លូវរាជ្យខាងកើត · គំរូប្លង់មុនប្រាសាទអង្គរវត្ត។",
      en: "Heritage Key: Beng Mealea = Eastern Royal Road · Angkor Wat prototype.",
    },
  },
];

export const ROYAL_SEAL_PROFILES: RoyalSealProfile[] = [
  {
    id: "temple-astronomer",
    catalogCode: "SEAL I · EQUINOX MASTER",
    title: { km: "តារាវិទូប្រាសាទភ្នំ", en: "Royal Temple Astronomer" },
    khmerHonorific: "ព្រាហ្មណ៍តារាសាស្ត្រអង្គរ",
    eraLine: { km: "គ.ស. ១១១៣ — ១១៥០ · ប្រាសាទអង្គរវត្ត", en: "1113 — 1150 CE · ANGKOR WAT" },
    patronKing: { km: "ព្រះបាទសូរ្យវរ្ម័នទី២", en: "King Suryavarman II" },
    motto: {
      km: "ភ្ជាប់ផ្ទៃមេឃ និងផែនដីតាមរយៈធរណីមាត្រពិសិដ្ឋ",
      en: "Aligning heaven and earth through sacred geometry.",
    },
    description: {
      km: "អ្នកប្រាជ្ញលំដាប់កំពូលដែលគណនាអ័ក្សព្រះអាទិត្យសមរាត្រីឱ្យរះចំកំពូលប្រាង្គផ្កាឈូកកណ្តាលអង្គរវត្ត កម្ពស់ ៦៥ ម៉ែត្រ។",
      en: "Supreme scholar who calibrated Angkor Wat's 65-meter central lotus tower to crown the equinox sunrise.",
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
