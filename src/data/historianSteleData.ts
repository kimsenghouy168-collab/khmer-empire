import { MonumentId } from "@/data/monumentExpeditions";
import { ReliefPlate } from "@/data/basReliefData";

export interface BiText {
  km: string;
  en: string;
}

export type PlatformDestination =
  | { kind: "atlas" }
  | { kind: "repatriation" }
  | { kind: "relief"; plateId: ReliefPlate["id"] }
  | { kind: "quiz" }
  | { kind: "equinox" }
  | { kind: "monument3d"; monumentId: MonumentId };

export interface HistorianTopic {
  id: string;
  indexNo: string;
  category: BiText;
  keywords: string[];
  question: BiText;
  summary: BiText;
  answer: BiText;
  citations: BiText[];
  destinationLabel: BiText;
  destination: PlatformDestination;
}

export const HISTORIAN_ARCHIVE: HistorianTopic[] = [
  {
    id: "west-orientation",
    indexNo: "01",
    category: { km: "ស្ថាបត្យកម្ម & ទេវកថា", en: "COSMOLOGY & ARCHITECTURE" },
    keywords: ["west", "face", "facing", "vishnu", "angkor wat", "លិច", "ទិស", "បែរមុខ", "អង្គរវត្ត", "វិស្ណុ"],
    question: {
      km: "ហេតុអ្វីប្រាសាទអង្គរវត្តបែរមុខទៅទិសខាងលិច ខុសពីប្រាសាទខ្មែរដទៃ?",
      en: "Why does Angkor Wat uniquely face West unlike most Khmer sanctuaries?",
    },
    summary: {
      km: "ទិសព្រះវិស្ណុ · មហាប្រាសាទរាជ្យ · អ័ក្សសមរាត្រី",
      en: "Vishnu's cardinal axis · Royal mausoleum · Equinox alignment",
    },
    answer: {
      km: "ប្រាសាទអង្គរវត្តបែរមុខទៅទិសខាងលិចដោយសារមូលហេតុស្នូល ៣៖\n\n១. ឧទ្ទិសដល់ព្រះវិស្ណុ៖ ក្នុងគម្ពីរព្រហ្មញ្ញសាសនា ទិសខាងលិចគឺជាទិសពិសិដ្ឋផ្សារភ្ជាប់នឹងព្រះវិស្ណុ ដែលជាទេពថែរក្សាចក្រវាល។\n២. មហាប្រាសាទរាជ្យរបស់ព្រះបាទសូរ្យវរ្ម័នទី២៖ ចម្លាក់លៀននៅថែវជាន់ទី១ ត្រូវដើរទស្សនាបញ្ច្រាសទ្រនិចនាឡិកា (Prasavya) តាមពិធីបុណ្យរាជ្យ ដែលបង្ហាញពីតួនាទីជាទីតម្កល់ព្រះបរមអដ្ឋិធាតុ។\n៣. វិស្វកម្មតារាសាស្ត្រ៖ ការចូលតាមស្ពានហាលខាងលិច អនុញ្ញាតឱ្យភ្នែកទស្សនិកជនមើលត្រង់ទៅទិសខាងកើត ឃើញព្រះអាទិត្យរះចំកំពូលប្រាង្គកណ្តាលកម្ពស់ ៦៥ ម៉ែត្រនៅថ្ងៃសមរាត្រី។",
      en: "Angkor Wat's western orientation unites theology, royal ceremony, and solar geometry:\n\n1. Dedicated to Vishnu: In Hindu cosmology, the West is the sacred direction of Vishnu, preserver of cosmic order.\n2. Royal Funerary Temple: Its 800-meter first-gallery bas-reliefs are designed to be walked counter-clockwise (prasavya), honoring Suryavarman II under his posthumous title Paramavishnuloka.\n3. Equinox Framing: Entering from the west aligns visitors facing due east (90.0°), framing the spring and autumn equinox sunrise directly over the 65-meter central lotus tower.",
    },
    citations: [
      {
        km: "ថែវខាងត្បូងអង្គរវត្តមានសិលាចារឹកខ្មែរបុរាណកត់ត្រាព្រះនាមបច្ឆាមរណៈ «បរមវិស្ណុលោក»។",
        en: "An Old Khmer inscription in the South Gallery names Suryavarman II as Paramavishnuloka.",
      },
    ],
    destinationLabel: { km: "សាកល្បងកម្មវិធីព្រះអាទិត្យរះសមរាត្រី", en: "Open Equinox Sun Simulator" },
    destination: { kind: "equinox" },
  },
  {
    id: "bac-ii-comparison",
    indexNo: "02",
    category: { km: "ត្រៀមប្រឡងបាក់ឌុប (ថ្នាក់ទី១២)", en: "GRADE 12 BAC II STUDY OUTLINE" },
    keywords: ["bac", "exam", "essay", "compare", "suryavarman", "jayavarman", "បាក់ឌុប", "ប្រឡង", "តែងសេចក្ដី", "ប្រៀបធៀប", "សូរ្យវរ្ម័ន", "ជ័យវរ្ម័ន"],
    question: {
      km: "តែងសេចក្ដីបាក់ឌុប៖ ប្រៀបធៀបស្នាដៃព្រះបាទសូរ្យវរ្ម័នទី២ និងព្រះបាទជ័យវរ្ម័នទី៧",
      en: "Bac II Essay Guide: Compare King Suryavarman II vs. King Jayavarman VII",
    },
    summary: {
      km: "សាសនា · ស្ថាបត្យកម្ម · សង្គមកិច្ច · ពិន្ទុពេញប្រវត្តិវិទ្យា",
      en: "Religion · Architecture · Public welfare · Complete exam structure",
    },
    answer: {
      km: "សម្រាប់តែងសេចក្ដីប្រវត្តិវិទ្យាថ្នាក់ទី១២ គួរបែងចែកជា ៣ ផ្នែកច្បាស់លាស់៖\n\n• ផ្នែកសាសនា៖ ព្រះបាទសូរ្យវរ្ម័នទី២ (១១១៣–១១៥០) កាន់ព្រហ្មញ្ញសាសនា វិស្ណុនិយម។ ព្រះបាទជ័យវរ្ម័នទី៧ (១១៨១–១២១៩) កាន់ព្រះពុទ្ធសាសនាមហាយាន ផ្តោតលើមេត្តាធម៌ព្រះពោធិសត្វលោកេស្វរៈ។\n• ផ្នែកស្ថាបត្យកម្ម៖ សូរ្យវរ្ម័នទី២ សាងសង់ប្រាសាទអង្គរវត្ត បឹងមាលា ធម្មនន្ទ ចៅសាយទេវតា ដោយផ្ចិតផ្ចង់លើភាពល្អឥតខ្ចោះនៃសមាមាត្រ។ ជ័យវរ្ម័នទី៧ សាងសង់រាជធានីអង្គរធំ ប្រាសាទបាយ័ន តាព្រហ្ម ព្រះខ័ន នាគព័ន្ធ និងបន្ទាយឆ្មារ។\n• ផ្នែកសង្គមកិច្ច៖ ជ័យវរ្ម័នទី៧ លេចធ្លោបំផុតតាមរយៈការកសាងមន្ទីរពេទ្យ ១០២ កន្លែង (អរោគ្យសាលា) ធម្មសាលា ១២១ តាមផ្លូវរាជ្យ និងស្ពានថ្មជាច្រើនទូទាំងចក្រភព។",
      en: "Structure a top-scoring Grade 12 Bac II comparative essay around three clear pillars:\n\n• State Religion: Suryavarman II (1113–1150) championed Vaishnavite Hinduism; Jayavarman VII (1181–1219) established Mahayana Buddhism centered on the compassion of Avalokiteshvara.\n• Monumental Works: Suryavarman II achieved classical perfection in Angkor Wat and Beng Mealea; Jayavarman VII rebuilt the nation with Angkor Thom, Bayon, Ta Prohm, Preah Khan, Neak Pean, and Banteay Chhmar.\n• Public Welfare: Jayavarman VII revolutionized civic governance with 102 free hospitals (Arogyasala), 121 highway rest houses (Dharmasala), and stone bridges across Southeast Asia.",
    },
    citations: [
      {
        km: "គួរបញ្ចប់ដោយសន្និដ្ឋានថា ក្សត្រទាំងពីរអង្គបានលើកកម្ពស់កិត្យានុភាពចក្រភពខ្មែរដល់កម្រិតកំពូលក្នុងសតវត្សរ៍ទី១២–១៣។",
        en: "Conclude by noting both monarchs elevated Khmer civilization to its political, artistic, and humanitarian zenith.",
      },
    ],
    destinationLabel: { km: "សាកល្បងល្បងប្រាជ្ញាបាក់ឌុប ៨ សំណួរ", en: "Take the 8-Question Bac II Quiz" },
    destination: { kind: "quiz" },
  },
  {
    id: "hydraulic-engineering",
    indexNo: "03",
    category: { km: "វិស្វកម្មធារាសាស្ត្រ", en: "HYDRAULIC ENGINEERING" },
    keywords: ["water", "baray", "moat", "hydraulic", "sand", "foundation", "ទឹក", "កសិណ", "បារាយណ៍", "ធារាសាស្ត្រ", "គ្រឹះ"],
    question: {
      km: "តើប្រព័ន្ធធារាសាស្ត្រអង្គរ និងកសិណទឹក ១៩០ ម៉ែត្រដំណើរការយ៉ាងដូចម្ដេច?",
      en: "How did Angkor's hydraulic Barays and 190-meter moat sustain the empire?",
    },
    summary: {
      km: "បារាយណ៍ទឹកថ្លា ៨ គ.ម · ស្រូវ ២–៣ ដង/ឆ្នាំ · រក្សាលំនឹងដីខ្សាច់",
      en: "8 km West Baray · Multi-season rice harvests · Groundwater stabilization",
    },
    answer: {
      km: "អង្គរគឺជាទីក្រុងធារាសាស្ត្រធំបំផុតក្នុងពិភពលោកមុនសម័យឧស្សាហកម្ម គ្របដណ្ដប់ផ្ទៃដីប្រមាណ ១.០០០ គ.ម²។ វិស្វករខ្មែរបានសង់បារាយណ៍យក្ស (បារាយណ៍ខាងលិចប្រវែង ៨ គ.ម × ២,១ គ.ម) ដើម្បីចាប់ទឹកភ្លៀងរដូវវស្សា និងបង្ហូរចូលប្រឡាយស្រោចស្រពស្រែនៅរដូវប្រាំង ធ្វើឱ្យប្រមូលផលស្រូវបាន ២ ទៅ ៣ ដងក្នុងមួយឆ្នាំ។\n\nចំពោះអង្គរវត្តផ្ទាល់ កសិណទឹកទទឹង ១៩០ ម៉ែត្រមិនត្រឹមតែជានិមិត្តរូបមហាសមុទ្រចក្រវាលឡើយ តែជាវិស្វកម្មការពារដីខ្សាច់ក្រោមប្រាសាទឱ្យមានសំណើមថេរពេញមួយឆ្នាំ ដើម្បីកុំឱ្យប្រាង្គថ្មទម្ងន់ ៥ លានតោនស្រុត ឬប្រេះបែក។",
      en: "Greater Angkor was the pre-industrial world's largest hydraulic metropolis (~1,000 km²). Royal engineers built monumental reservoirs like the 8 × 2.1 km West Baray to capture monsoon rains and irrigate rice fields through the dry season—yielding 2–3 harvests per year to feed nearly one million people.\n\nAt Angkor Wat itself, the 190-meter-wide moat acts as a precision geotechnical stabilizer, maintaining constant groundwater saturation beneath the sandy soil so five million tons of sandstone towers never subside.",
    },
    citations: [
      {
        km: "ការស្កេន LiDAR ពីលើអាកាសបញ្ជាក់ពីបណ្តាញប្រឡាយ និងស្រះទឹករាប់ពាន់ពាសពេញក្រុងអង្គរ។",
        en: "Airborne LiDAR surveys revealed thousands of interconnected canals, embankments, and ponds across Greater Angkor.",
      },
    ],
    destinationLabel: { km: "ទស្សនាការសាងសង់ 3D ប្រាសាទអង្គរវត្ត", en: "Watch Angkor Wat 3D Build" },
    destination: { kind: "monument3d", monumentId: "angkor-wat" },
  },
  {
    id: "stone-transport",
    indexNo: "04",
    category: { km: "វិស្វកម្មសំណង់បុរាណ", en: "CONSTRUCTION LOGISTICS" },
    keywords: ["stone", "sandstone", "kulen", "mortar", "canal", "raft", "elephant", "ថ្ម", "ថ្មភក់", "ភ្នំគូលែន", "បាយអ", "ដំរី", "ដឹកជញ្ជូន"],
    question: {
      km: "តើបុព្វបុរសខ្មែរដឹកថ្មភក់ ៥ លានតោនពីភ្នំគូលែន និងផ្គុំដោយមិនប្រើបាយអដោយវិធីណា?",
      en: "How were 5 million tons of sandstone moved from Phnom Kulen and joined without mortar?",
    },
    summary: {
      km: "ប្រឡាយទឹក ៣៥+ គ.ម · ក្បូនឫស្សីរដូវវស្សា · ដុសខាត់ជិតស្និទ្ធ",
      en: "35+ km freight canals · Monsoon bamboo rafts · Precision friction-grinding",
    },
    answer: {
      km: "ដុំថ្មភក់ប្រមាណ ៥ ទៅ ១០ លានដុំ (ទម្ងន់ដល់ ១,៥ តោនក្នុងមួយដុំ) ត្រូវបានកាត់ចេញពីកន្លែងយកថ្មជើងភ្នំគូលែនចម្ងាយជាង ៤០ គ.ម ពីអង្គរវត្ត។ អ្នកបុរាណវិទ្យាបានរកឃើញបណ្តាញប្រឡាយទឹកប្រវែងជាង ៣៥ គ.ម ដែលវិស្វករខ្មែរជីកភ្ជាប់ពីជើងភ្នំគូលែនត្រង់មកការដ្ឋានអង្គរ ដើម្បីបណ្ដែតថ្មលើក្បូនឫស្សីនៅរដូវវស្សា រួចប្រើកម្លាំងដំរី និងរ៉កឈើទាញឡើង។\n\nនៅពេលផ្គុំ ជាងថ្មមិនប្រើបាយអសូម្បីតែមួយដំណក់ឡើយ៖ ពួកគេដុសខាត់ផ្ទៃដុំថ្មពីរជាប់គ្នារហូតរលោងស្មើបំផុត ហើយផ្គុំជាប់គ្នាដោយទម្ងន់ និងស្នាមប្រហោងរន្ធចាប់ដែក/ឈើ។",
      en: "Between 5 and 10 million sandstone blocks (weighing up to 1.5 tons each) were quarried at the foothills of Phnom Kulen, over 40 km northeast of Angkor Wat. Archaeologists mapped a 35+ km system of engineered canals allowing teams to float blocks on bamboo rafts during the monsoon floods before elephants and timber hoists lifted them into place.\n\nNo mortar was ever used: masons rubbed adjacent stone faces together with sand and water until the seams locked invisibly tight under pure gravitational precision.",
    },
    citations: [
      {
        km: "ការសាងសង់អង្គរវត្តទាំងមូលចំណាយពេលប្រមាណ ៣៧ ឆ្នាំ (គ.ស. ១១១៣–១១៥០) ដោយមានពលករប្រមាណ ៣០០.០០០ នាក់ និងដំរី ៦.០០០ ក្បាល។",
        en: "Angkor Wat rose in roughly 37 years (1113–1150 CE), mobilizing an estimated 300,000 artisans and 6,000 elephants.",
      },
    ],
    destinationLabel: { km: "មើលភ្នំគូលែន និងអង្គរលើផែនទីចក្រភព", en: "View Kulen & Angkor on Atlas" },
    destination: { kind: "atlas" },
  },
  {
    id: "koh-ker-capital",
    indexNo: "05",
    category: { km: "បេតិកភណ្ឌ UNESCO ២០២៣", en: "UNESCO CAPITAL · KOH KER" },
    keywords: ["koh ker", "pyramid", "prasat thom", "jayavarman iv", "កោះកេរ្តិ៍", "ប្រាសាទធំ", "ពីរ៉ាមីត", "ជ័យវរ្ម័នទី៤"],
    question: {
      km: "ហេតុអ្វីប្រាសាទកោះកេរ្តិ៍មានរាងពីរ៉ាមីត ៧ ជាន់ និងមានសារៈសំខាន់ដូចម្ដេច?",
      en: "Why was Koh Ker built as a 7-tiered pyramid and why is it historically pivotal?",
    },
    summary: {
      km: "រាជធានីឆោកគគីរ (៩២១–៩៤៤) · កម្ពស់ ៣៦ ម៉ែត្រ · ចម្លាក់មានចលនា",
      en: "Lingapura (921–944 CE) · 36m Prasat Thom · Dynamic sculptural revolution",
    },
    answer: {
      km: "នៅឆ្នាំ គ.ស. ៩២១ ព្រះបាទជ័យវរ្ម័នទី៤ បានផ្លាស់រាជធានីទៅកោះកេរ្តិ៍ (ឆោកគគីរ) ក្នុងខេត្តព្រះវិហារ អស់រយៈពេល ២៣ ឆ្នាំ។ ព្រះអង្គបានបង្កើតសំណង់ដ៏ក្លាហានប្លែកពីគេក្នុងអាស៊ីអាគ្នេយ៍ គឺប្រាសាទធំរាងពីរ៉ាមីត ៧ ថ្នាក់ការ៉េ កម្ពស់ ៣៦ ម៉ែត្រ ដែលធ្លាប់តម្កល់សិវលិង្គ «ត្រិភុវនេស្វរៈ» នៅកំពូល ពីលើអណ្តូងបញ្ឈរដ៏អាថ៌កំបាំង។\n\nក្នុងប្រវត្តិសិល្បៈខ្មែរ រចនាបថកោះកេរ្តិ៍បានបង្កើតបដិវត្តន៍ចម្លាក់ទំហំធំ និងមានចលនារស់រវើកដូចមនុស្សពិត។ នៅថ្ងៃទី ១៧ ខែកញ្ញា ឆ្នាំ ២០២៣ រមណីយដ្ឋានកោះកេរ្តិ៍ត្រូវបានចុះបញ្ជីជាសម្បត្តិបេតិកភណ្ឌពិភពលោក UNESCO។",
      en: "In 921 CE, King Jayavarman IV moved the imperial capital 120 km northeast to Koh Ker (Lingapura) for 23 bold years. He erected Prasat Thom—a singular 36-meter, 7-tiered stepped pyramid crowned by the colossal Tribhuvanesvara Shiva Linga above a deep vertical core shaft.\n\nArtistically, Koh Ker revolutionized Khmer sculpture with monumental, life-sized stone figures captured in dramatic motion. On September 17, 2023, Koh Ker was inscribed as a UNESCO World Heritage Site.",
    },
    citations: [
      {
        km: "បារាយណ៍រហាលនៅកោះកេរ្តិ៍ត្រូវបានដាប់ចូលក្នុងថ្មភក់ធម្មជាតិ ប្រវែង ១,២ គីឡូម៉ែត្រ។",
        en: "Koh Ker's Rahal reservoir was excavated 1.2 km straight into solid natural bedrock.",
      },
    ],
    destinationLabel: { km: "ទស្សនាការសាងសង់ 3D ប្រាសាទកោះកេរ្តិ៍", en: "Watch Koh Ker 3D Build" },
    destination: { kind: "monument3d", monumentId: "koh-ker" },
  },
  {
    id: "hospitals-highways",
    indexNo: "06",
    category: { km: "សង្គមកិច្ច & ផ្លូវរាជ្យ", en: "PUBLIC WELFARE & ROADS" },
    keywords: ["hospital", "arogyasala", "road", "highway", "dharmasala", "jayavarman vii", "មន្ទីរពេទ្យ", "អរោគ្យសាលា", "ធម្មសាលា", "ផ្លូវរាជ្យ"],
    question: {
      km: "តើមន្ទីរពេទ្យ ១០២ (អរោគ្យសាលា) និងផ្លូវរាជ្យរបស់ព្រះបាទជ័យវរ្ម័នទី៧ ដំណើរការយ៉ាងដូចម្ដេច?",
      en: "How did Jayavarman VII's 102 hospitals and imperial highway network operate?",
    },
    summary: {
      km: "ព្យាបាលដោយឥតគិតថ្លៃ · ធម្មសាលា ១២១ តាមផ្លូវ · តភ្ជាប់អាស៊ីអាគ្នេយ៍",
      en: "Free healthcare for all castes · 121 rest houses · 1,000+ km paved roads",
    },
    answer: {
      km: "ព្រះបាទជ័យវរ្ម័នទី៧ បានបង្កើតប្រព័ន្ធសុខាភិបាលសាធារណៈដំបូងៗមួយក្នុងប្រវត្តិសាស្ត្រពិភពលោក។ សិលាចារឹកមន្ទីរពេទ្យកត់ត្រាលម្អិតពីបុគ្គលិកប្រមាណ ៩៨ នាក់ក្នុងមន្ទីរពេទ្យនីមួយៗ រួមមានគ្រូពេទ្យ អ្នកផ្សំឱសថ អ្នកដាំស្ល និងអ្នកថែទាំ ដោយព្យាបាលប្រជារាស្ត្រគ្រប់វណ្ណៈដោយមិនគិតថ្លៃ។\n\nទន្ទឹមគ្នានេះ ផ្លូវរាជ្យលើកខ្ពស់ជាង ១.០០០ គ.ម តភ្ជាប់អង្គរទៅប្រាសាទភិម៉ាយ (២២៥ គ.ម) កោះកេរ្តិ៍ វត្តភូ និងសំបូរព្រៃគុក ដោយមានធម្មសាលា (ផ្ទះសំណាក់ថ្មមានភ្លើង) ១២១ កន្លែងសង់រៀងរាល់ប្រមាណ ១៥ គ.ម សម្រាប់អ្នកដំណើរឈប់សម្រាក។",
      en: "Jayavarman VII built one of history's earliest universal healthcare networks. Hospital foundation steles specify ~98 staff per site—physicians, herbalists, cooks, and attendants—providing free treatment and medicine to all four social castes.\n\nConnecting the empire were over 1,000 km of raised laterite highways linking Angkor to Phimai (225 km), Koh Ker, Wat Phu, and Sambor Prei Kuk, outfitted with 121 stone Dharmasalas (rest houses) spaced every ~15 km—one day's march apart.",
    },
    citations: [
      {
        km: "ប្រាសាទនាគព័ន្ធកណ្តាលបារាយណ៍ជ័យតដាក គឺជានិមិត្តរូបមជ្ឈមណ្ឌលព្យាបាលដោយទឹកពិសិដ្ឋ។",
        en: "Neak Pean island temple symbolized the spiritual heart of Angkor's hydrotherapy tradition.",
      },
    ],
    destinationLabel: { km: "មើលផ្លូវរាជ្យបុរាណលើផែនទី 3D", en: "Explore Royal Roads on Atlas" },
    destination: { kind: "atlas" },
  },
  {
    id: "repatriated-treasures",
    indexNo: "07",
    category: { km: "យុត្តិធម៌វប្បធម៌", en: "CULTURAL REPATRIATION" },
    keywords: ["loot", "stolen", "return", "repatriat", "statue", "museum", "gold", "វិលត្រឡប់", "រតនសម្បត្តិ", "សារមន្ទីរ", "លួច", "មាស"],
    question: {
      km: "តើកម្ពុជាបានទាមទាររតនសម្បត្តិបុរាណត្រឡប់មកវិញប៉ុន្មានហើយ និងមានអ្វីខ្លះ?",
      en: "How many looted Khmer treasures have returned to Cambodia since 1996?",
    },
    summary: {
      km: "ជាង ២.២០០ វត្ថុវិលត្រឡប់ · កោះកេរ្តិ៍ · គ្រឿងមាស ៧៧ ឈុត · The Met",
      en: "2,200+ artifacts returned · Koh Ker warriors · 77 royal gold pieces · The Met",
    },
    answer: {
      km: "ចាប់ពីឆ្នាំ ១៩៩៦ រហូតមកដល់បច្ចុប្បន្ន រាជរដ្ឋាភិបាលកម្ពុជា (ក្រសួងវប្បធម៌ និងវិចិត្រសិល្បៈ) សហការជាមួយ UNESCO និងដៃគូអន្តរជាតិ បានទទួលរតនសម្បត្តិវប្បធម៌ជាតិវិលត្រឡប់មកមាតុភូមិវិញជាង ២.២០០ វត្ថុ។\n\nក្នុងនោះមានរូបសំណាកអ្នកចម្បាំងមហាភារតៈពីប្រាសាទចិនកោះកេរ្តិ៍ (ទុរយោធន៍ ភីមៈ ព្រះស្កន្ទគង់លើក្ងោក) គ្រឿងអលង្ការមាសរាជវង្សអង្គរ ៧៧ ឈុត និងរូបសំណាកសំរឹទ្ធ–ថ្មភក់ ១៤ អង្គពីសារមន្ទីរ The Met ញូវយ៉ក ដែលបច្ចុប្បន្នថែរក្សា និងដាក់តាំងនៅសារមន្ទីរជាតិភ្នំពេញ។",
      en: "Since 1996, Cambodia's Ministry of Culture and Fine Arts—alongside UNESCO and international legal partners—has secured the return of over 2,200 looted Khmer treasures.\n\nHighlights include Koh Ker's Mahabharata warriors (whose fractured ankles matched the severed feet still anchored at Prasat Chen), 77 royal Angkorian gold jewels, and 14 masterworks voluntarily returned by New York's Metropolitan Museum of Art—now conserved at the National Museum in Phnom Penh.",
    },
    citations: [
      {
        km: "ការវិលត្រឡប់នៃរូបសំណាកទាំងនេះត្រូវបានចាត់ទុកជាជ័យជម្នះដ៏ធំធេងនៃយុត្តិធម៌វប្បធម៌អន្តរជាតិ។",
        en: "Cambodia's repatriation campaign is recognized worldwide as a landmark triumph for cultural justice.",
      },
    ],
    destinationLabel: { km: "បើកពិព័រណ៍រតនសម្បត្តិវិលត្រឡប់", en: "Open Returning Home Exhibition" },
    destination: { kind: "repatriation" },
  },
  {
    id: "zhou-daguan-1296",
    indexNo: "08",
    category: { km: "កំណត់ត្រាសាក្សីប្រវត្តិសាស្ត្រ", en: "1296 CE EYEWITNESS RECORD" },
    keywords: ["zhou", "daguan", "chinese", "daily", "life", "market", "gold", "ជីវ តាក្វាន់", "ចិន", "ជីវភាព", "ទីផ្សារ", "ប្រាង្គមាស"],
    question: {
      km: "តើអ្នកដំណើរចិន ជីវ តាក្វាន់ (១២៩៦) បានកត់ត្រាអ្វីខ្លះអំពីជីវភាពមហានគរអង្គរ?",
      en: "What did Chinese envoy Zhou Daguan record about daily life in Angkor in 1296 CE?",
    },
    summary: {
      km: "ប្រាង្គមាសបាយ័ន · ទីផ្សារស្ត្រីខ្មែរ · ក្បួនដង្ហែព្រះមហាក្សត្រ",
      en: "Golden Tower of Bayon · Women-led markets · Gilded royal processions",
    },
    answer: {
      km: "សៀវភៅ «ប្រពៃណីអ្នកស្រុកចេនឡា» របស់បេសកជនចិន ជីវ តាក្វាន់ ដែលស្នាក់នៅអង្គរអស់ ១១ ខែ (គ.ស. ១២៩៦–១២៩៧) គឺជាកំណត់ត្រាភ្នែកផ្ទាល់ដ៏មានតម្លៃបំផុតអំពីចក្រភពខ្មែរ។\n\nលោកបានពិពណ៌នាថា ប្រាសាទបាយ័នមាន «ប្រាង្គមាស» ភ្លឺចែងចាំងនៅចំកណ្តាលក្រុងអង្គរធំ ក្បួនដង្ហែព្រះមហាក្សត្រមានទ័ពដំរី និងក្លស់មាសរាប់រយ ចំណែកទីផ្សារប្រចាំថ្ងៃត្រូវបានដឹកនាំ និងជួញដូរដោយស្ត្រីខ្មែរដ៏ប៉ិនប្រសប់។ លោកក៏បានកត់ត្រាពីព្រះវិស្ណុផ្ទំសំរឹទ្ធដ៏ធំនៅប្រាសាទមេបុណ្យខាងលិចផងដែរ។",
      en: "Zhou Daguan's 1296–1297 memoir 'A Record of Cambodia' is our richest eyewitness portrait of Angkor at full vitality.\n\nHe marveled at Bayon's gleaming 'Tower of Gold,' gilded royal processions of armored elephants, and bustling daily markets managed almost entirely by Khmer women. He also described the colossal bronze Reclining Vishnu of West Mebon—the very masterpiece preserved today at Phnom Penh's National Museum.",
    },
    citations: [
      {
        km: "ការពិពណ៌នារបស់ ជីវ តាក្វាន់ ស៊ីគ្នាទាំងស្រុងនឹងចម្លាក់ជីវភាពប្រជារាស្ត្រលើជញ្ជាំងប្រាសាទបាយ័ន។",
        en: "Zhou Daguan's observations align detail-for-detail with the daily life scenes carved along Bayon's outer galleries.",
      },
    ],
    destinationLabel: { km: "ពង្រីកមើលចម្លាក់ថ្មប្រាសាទបាយ័ន", en: "Inspect Bayon Bas-Relief Plate" },
    destination: { kind: "relief", plateId: "tonle-sap-naval" },
  },
  {
    id: "decline-1431",
    indexNo: "09",
    category: { km: "ការផ្លាស់ប្តូរសតវត្សរ៍ទី១៥", en: "15TH-CENTURY TRANSITION" },
    keywords: ["decline", "fall", "1431", "abandon", "climate", "drought", "phnom penh", "ធ្លាក់ចុះ", "១៤៣១", "បោះបង់", "ភ្នំពេញ", "ពញាយ៉ាត"],
    question: {
      km: "ហេតុអ្វីបានជារាជធានីខ្មែរផ្លាស់ចេញពីអង្គរមកចតុមុខ (ភ្នំពេញ) នៅឆ្នាំ ១៤៣១?",
      en: "Why did the Khmer royal court transition south to Phnom Penh around 1431 CE?",
    },
    summary: {
      km: "អាកាសធាតុមូសុង · ពាណិជ្ជកម្មសមុទ្រ · អង្គរវត្តមិនដែលត្រូវបានបោះបង់",
      en: "Megadroughts & monsoons · Maritime trade shift · Angkor never abandoned",
    },
    answer: {
      km: "ប្រវត្តិវិទ្យាទំនើបបង្ហាញថា ការផ្លាស់រាជធានីមកចតុមុខ (ភ្នំពេញ) មិនមែនជា «ការបោះបង់ចោលដោយអាថ៌កំបាំង» ឡើយ តែជាការសម្របខ្លួនតាមកត្តា ៣៖\n\n១. អាកាសធាតុប្រែប្រួលខ្លាំង៖ ការសិក្សាវង់ដើមឈើបុរាណបង្ហាញពីគ្រោះរាំងស្ងួតរាប់ទសវត្សរ៍ឆ្លាស់នឹងទឹកជំនន់ធំ ដែលបំផ្លាញប្រព័ន្ធបារាយណ៍អង្គរ។\n២. ពាណិជ្ជកម្មសមុទ្រ៖ តំបន់ទន្លេបួនមុខ (ភ្នំពេញ–លង្វែក–ឧដុង្គ) ងាយស្រួលភ្ជាប់ពាណិជ្ជកម្មតាមទន្លេមេគង្គទៅសមុទ្រចិនខាងត្បូងជាងអង្គរ។\n៣. សម្ពាធសង្គ្រាម៖ ការផ្លាស់មកភាគខាងត្បូងជួយការពាររាជធានីបានប្រសើរជាង។ សំខាន់បំផុត ព្រះសង្ឃ និងប្រជាជនខ្មែរមិនដែលបោះបង់អង្គរវត្តចោលឡើយ។",
      en: "Modern archaeology has debunked the colonial myth of a 'mysterious abandonment.' The 15th-century transition to Chaktomuk (Phnom Penh) was a strategic adaptation to three converging forces:\n\n1. Climate Volatility: Tree-ring records reveal decades-long megadroughts punctuated by extreme monsoons that fractured Angkor's intricate canal network.\n2. Maritime Trade Boom: Moving to the Four Rivers junction gave the Khmer court direct river access to surging South China Sea trade.\n3. Geopolitical Security: Shifting south improved defense against regional invasions. Crucially, Cambodian monks and pilgrims continuously cared for Angkor Wat without interruption.",
    },
    citations: [
      {
        km: "នៅសតវត្សរ៍ទី១៦ ព្រះបាទអង្គចន្ទទី១ បានត្រឡប់មកជួសជុល និងឆ្លាក់បញ្ចប់ថែវអង្គរវត្តបន្តទៀត។",
        en: "In the 16th century, King Ang Chan returned to Angkor Wat to sponsor restoration and complete unfinished gallery reliefs.",
      },
    ],
    destinationLabel: { km: "មើលការផ្លាស់ប្តូរព្រំដែន ៨០២–១៤៣១", en: "Trace 802–1431 Borders on Atlas" },
    destination: { kind: "atlas" },
  },
];

export const STELE_BLESSING_PRESETS: BiText[] = [
  {
    km: "សូមសិរីមង្គល ប្រាជ្ញាញាណ និងសន្តិភាពស្ថិតស្ថេរជាអមតៈ",
    en: "May wisdom, strength, and peace endure like sandstone.",
  },
  {
    km: "មោទនភាពនៃអរិយធម៌អង្គរ ស្ថិតក្នុងបេះដូងកូនខ្មែរជារៀងរហូត",
    en: "The light of Angkor endures forever across generations.",
  },
  {
    km: "ទុក្ខរបស់ប្រជារាស្ត្រ គឺជាទុក្ខរបស់ព្រះមហាក្សត្រ · គ.ស. ១១៨៦",
    en: "Compassion is the highest architecture of an empire.",
  },
];
