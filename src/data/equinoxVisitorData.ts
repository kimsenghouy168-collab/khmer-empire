import { MonumentId } from "@/data/monumentExpeditions";

export interface BiText {
  km: string;
  en: string;
}

export interface EquinoxPreset {
  id: string;
  dayOfYear: number;
  isEquinox: boolean;
  label: BiText;
  dateShort: BiText;
  note: BiText;
}

export interface ItineraryStop {
  time: BiText;
  place: BiText;
  guidance: BiText;
  linkedMonumentId?: MonumentId;
}

export interface VisitorExpedition {
  id: string;
  code: string;
  photo: string;
  title: BiText;
  duration: BiText;
  distance: BiText;
  focus: BiText;
  stops: ItineraryStop[];
}

export const EQUINOX_PRESETS: EquinoxPreset[] = [
  {
    id: "spring-equinox",
    dayOfYear: 80, // March 21
    isEquinox: true,
    label: { km: "សមរាត្រីរដូវប្រាំង", en: "Spring Equinox" },
    dateShort: { km: "២១ មីនា", en: "Mar 21" },
    note: {
      km: "ព្រះអាទិត្យរះចំទិសខាងកើត ៩០.០° លើកំពូលប្រាង្គផ្កាឈូកកណ្តាលអង្គរវត្ត កម្ពស់ ៦៥ ម៉ែត្រ។",
      en: "The sun rises due east at 90.0°, crowning the exact apex of Angkor Wat's 65-meter central lotus tower.",
    },
  },
  {
    id: "summer-solstice",
    dayOfYear: 172, // June 21
    isEquinox: false,
    label: { km: "សុរិយគតិរដូវវស្សា", en: "Summer Solstice" },
    dateShort: { km: "២១ មិថុនា", en: "Jun 21" },
    note: {
      km: "ព្រះអាទិត្យរំកិលទៅទិសឦសានឆ្ងាយបំផុត (ប្រហែល ៦៥.៩°) ផុតទៅខាងឆ្វេងប្រាង្គកណ្តាល។",
      en: "Sunrise shifts to its northernmost azimuth (~65.9° ENE), emerging far to the left of the central tower.",
    },
  },
  {
    id: "autumn-equinox",
    dayOfYear: 266, // September 23
    isEquinox: true,
    label: { km: "សមរាត្រីរដូវវស្សា", en: "Autumn Equinox" },
    dateShort: { km: "២៣ កញ្ញា", en: "Sep 23" },
    note: {
      km: "ព្រះអាទិត្យវិលមករះចំកំពូលប្រាង្គកណ្តាលម្តងទៀត ដោយពេលថ្ងៃ និងពេលយប់ស្មើគ្នា ១២ ម៉ោង។",
      en: "Sunrise returns directly behind the central lotus spire as day and night balance equally worldwide.",
    },
  },
  {
    id: "winter-solstice",
    dayOfYear: 355, // December 21
    isEquinox: false,
    label: { km: "សុរិយគតិរដូវរងា", en: "Winter Solstice" },
    dateShort: { km: "២១ ធ្នូ", en: "Dec 21" },
    note: {
      km: "ព្រះអាទិត្យរំកិលទៅទិសអាគ្នេយ៍ឆ្ងាយបំផុត (ប្រហែល ១១៤.១°) ផុតទៅខាងស្តាំប្រាង្គកណ្តាល។",
      en: "Sunrise reaches its southernmost point (~114.1° ESE), glowing over the right outer wing of the sanctuary.",
    },
  },
];

export const VISITOR_EXPEDITIONS: VisitorExpedition[] = [
  {
    id: "small-circuit",
    code: "ROUTE I · 1 DAY",
    photo: "/assets/temples/angkor-wat.jpg",
    title: {
      km: "វង់តូចអង្គរ៖ អង្គរវត្ត · បាយ័ន · តាព្រហ្ម",
      en: "Classic Small Circuit: Angkor Wat, Bayon & Ta Prohm",
    },
    duration: { km: "០៥:១៥ ព្រឹក — ០៥:៣០ ល្ងាច", en: "05:15 AM — 05:30 PM" },
    distance: { km: "១៧ គីឡូម៉ែត្រ", en: "17 km loop" },
    focus: {
      km: "ល្អបំផុតសម្រាប់ដំណើរលើកដំបូង ពន្លឺថ្ងៃរះ និងប្រាសាទសំខាន់បំផុតទាំង ៣",
      en: "Ideal first-day itinerary balancing dawn light, royal bas-reliefs, and afternoon shade",
    },
    stops: [
      {
        time: { km: "០៥:២០ ព្រឹក", en: "05:20 AM" },
        place: { km: "ស្រះទឹកខាងជើង · ប្រាសាទអង្គរវត្ត", en: "North Reflection Pond · Angkor Wat" },
        guidance: {
          km: "ឈរនៅមាត់ស្រះខាងជើង ៣០ នាទីមុនថ្ងៃរះ។ ក្រោយថ្ងៃរះភ្លាម ដើរចូលថែវខាងកើតទស្សនាចម្លាក់កូរសមុទ្រទឹកដោះ ខណៈពន្លឺព្រឹកចាំងចំ និងមិនទាន់មានមនុស្សច្រើន។",
          en: "Position yourself at the north lotus pond 30 minutes before dawn. Immediately enter the East Gallery afterward to view the Churning of the Ocean of Milk in quiet morning light.",
        },
        linkedMonumentId: "angkor-wat",
      },
      {
        time: { km: "០៩:៤៥ ព្រឹក", en: "09:45 AM" },
        place: { km: "ខ្លោងទ្វារខាងត្បូង អង្គរធំ & ប្រាសាទបាយ័ន", en: "Angkor Thom South Gate & The Bayon" },
        guidance: {
          km: "ដើរឆ្លងស្ពានទេវតា–អសុរៈទាញនាគនៅខ្លោងទ្វារខាងត្បូង រួចចូលបាយ័នមើលថែវខាងក្រៅដែលឆ្លាក់ពីជីវភាពប្រជាជនខ្មែរ និងឡើងលានជាន់លើគយគន់ព្រះភ័ក្ត្រ ២១៦។",
          en: "Walk across the Churning-bridge statues at South Gate, then explore Bayon's outer narrative galleries before ascending to the 216 smiling face-towers.",
        },
        linkedMonumentId: "bayon",
      },
      {
        time: { km: "០២:៣០ រសៀល", en: "02:30 PM" },
        place: { km: "ប្រាសាទតាព្រហ្ម & បន្ទាយក្ដី", en: "Ta Prohm & Banteay Kdei" },
        guidance: {
          km: "ម្លប់ដើមឈើធំៗជួយកាត់បន្ថយកំដៅពេលរសៀល ហើយពន្លឺថ្ងៃទាបចាំងកាត់ឫសដើមស្ពុងពណ៌មាសស្អាតបំផុត។",
          en: "Dense forest canopy keeps afternoon temperatures cool while golden angled sunlight illuminates the monumental silk-cotton roots.",
        },
      },
    ],
  },
  {
    id: "koh-ker-unesco",
    code: "ROUTE II · UNESCO",
    photo: "/assets/temples/koh-ker.jpg",
    title: {
      km: "ដំណើរកោះកេរ្តិ៍ UNESCO & ប្រាសាទបឹងមាលា",
      en: "UNESCO Koh Ker Pyramid & Beng Mealea Expedition",
    },
    duration: { km: "០៧:៣០ ព្រឹក — ០៥:០០ ល្ងាច", en: "07:30 AM — 05:00 PM" },
    distance: { km: "១២០ គ.ម ពីក្រុងសៀមរាប", en: "120 km northeast of Siem Reap" },
    focus: {
      km: "សម្រាប់អ្នកចង់ឃើញប្រាសាទពីរ៉ាមីត ៧ ជាន់ ព្រៃស្ងប់ស្ងាត់ និងជើងទម្ររូបសំណាកកោះកេរ្តិ៍",
      en: "Quiet jungle heritage expedition to Cambodia's newest UNESCO World Heritage capital",
    },
    stops: [
      {
        time: { km: "០៩:០០ ព្រឹក", en: "09:00 AM" },
        place: { km: "ប្រាសាទបឹងមាលា", en: "Beng Mealea Temple" },
        guidance: {
          km: "ដើរលើស្ពានឈើឆ្លងកាត់ប្រាសាទថ្មភក់ក្នុងព្រៃដែលជាគំរូប្លង់ដំបូងនៃអង្គរវត្ត (រាប់បញ្ចូលក្នុងសំបុត្រ Angkor Pass ហើយ)។",
          en: "Follow the elevated timber boardwalk through this moss-draped sandstone prototype of Angkor Wat (covered by your Angkor Pass).",
        },
      },
      {
        time: { km: "១១:៣០ ព្រឹក", en: "11:30 AM" },
        place: { km: "ប្រាសាទធំ (ពីរ៉ាមីត ៧ ជាន់ · កោះកេរ្តិ៍)", en: "Prasat Thom 7-Tier Pyramid · Koh Ker" },
        guidance: {
          km: "ឡើងជណ្តើរឈើសុវត្ថិភាពដល់កំពូលកម្ពស់ ៣៦ ម៉ែត្រ ដើម្បីគយគន់ទេសភាពព្រៃព្រឹក្សា ៣៦០° និងបារាយណ៍រហាល (សំបុត្រកោះកេរ្តិ៍ដាច់ដោយឡែកសម្រាប់ភ្ញៀវបរទេស $15)។",
          en: "Ascend the timber staircase to the 36-meter summit for unbroken 360° views across the ancient Rahal reservoir and northern plains ($15 separate foreign entry pass).",
        },
        linkedMonumentId: "koh-ker",
      },
      {
        time: { km: "០២:១៥ រសៀល", en: "02:15 PM" },
        place: { km: "ប្រាសាទប្រាំ & ប្រាសាទចិន", en: "Prasat Pram & Prasat Chen" },
        guidance: {
          km: "ទស្សនាប៉មឥដ្ឋប្រាំដែលឫសដើមជ្រៃឱបក្រសោប និងជើងទម្រថ្មដើមនៃអ្នកចម្បាំងកោះកេរ្តិ៍ដែលទើបវិលត្រឡប់មកសារមន្ទីរជាតិកម្ពុជា។",
          en: "Visit root-embraced Prasat Pram and the original sandstone pedestals of the Mahabharata warriors now reunited in Phnom Penh.",
        },
      },
    ],
  },
  {
    id: "grand-banteay-srei",
    code: "ROUTE III · ART & WATER",
    photo: "/assets/temples/banteay-srei.jpg",
    title: {
      km: "វង់ធំ៖ បន្ទាយស្រី · នាគព័ន្ធ · ព្រះខ័ន",
      en: "Grand Circuit: Banteay Srei, Neak Pean & Preah Khan",
    },
    duration: { km: "០៧:១៥ ព្រឹក — ០៤:៣០ ល្ងាច", en: "07:15 AM — 04:30 PM" },
    distance: { km: "៧៥ គីឡូម៉ែត្រ", en: "75 km round-trip" },
    focus: {
      km: "សម្រាប់អ្នកស្រឡាញ់ចម្លាក់ថ្មភក់ផ្កាឈូក និងប្រវត្តិមន្ទីរពេទ្យបុរាណ",
      en: "Deep dive into pink sandstone filigree sculpture and Jayavarman VII's hydraulic hospitals",
    },
    stops: [
      {
        time: { km: "០៨:០០ ព្រឹក", en: "08:00 AM" },
        place: { km: "ប្រាសាទបន្ទាយស្រី (ថ្មភក់ពណ៌ផ្កាឈូក)", en: "Banteay Srei (Pink Sandstone)" },
        guidance: {
          km: "ទៅដល់ព្រឹកព្រលឹមដើម្បីឱ្យពន្លឺព្រះអាទិត្យបញ្ចេញពណ៌ផ្កាឈូកលើក្បាច់ហោជាងព្រះឥន្ទ្រ និងរាមកេរ្តិ៍ មុនម៉ោង ១០ ព្រឹក។",
          en: "Morning sunlight ignites the rose-pink sandstone pediments of Indra and the Ramayana before mid-morning tour groups arrive.",
        },
      },
      {
        time: { km: "១០:៤៥ ព្រឹក", en: "10:45 AM" },
        place: { km: "ប្រាសាទនាគព័ន្ធ (កោះព្យាបាលបុរាណ)", en: "Neak Pean (Island Healing Sanctuary)" },
        guidance: {
          km: "ដើរឆ្លងស្ពានឈើលើបារាយណ៍ជ័យតដាក ទៅកាន់កោះស្តូបកណ្តាលស្រះទឹកពិសិដ្ឋទាំង ៥ នៃប្រព័ន្ធសុខាភិបាលជ័យវរ្ម័នទី៧។",
          en: "Cross the timber causeway over Jayatataka Baray to the island sanctuary of five sacred healing basins built by Jayavarman VII.",
        },
      },
      {
        time: { km: "០២:១៥ រសៀល", en: "02:15 PM" },
        place: { km: "ប្រាសាទព្រះខ័ន", en: "Preah Khan" },
        guidance: {
          km: "មហាវិទ្យាល័យពុទ្ធសាសនាឧទ្ទិសដល់ព្រះបិតារបស់ព្រះបាទជ័យវរ្ម័នទី៧ កុំភ្លេចទស្សនាសាលសសរមូល ២ ជាន់ដ៏កម្រ។",
          en: "Vast monastic city dedicated to Jayavarman VII's father—don't miss its rare two-story round-columned pavilion.",
        },
      },
    ],
  },
];

export const FIELD_PRACTICAL_NOTES: BiText[] = [
  {
    km: "ប្រជាពលរដ្ឋខ្មែរ៖ ចូលទស្សនាប្រាសាទអង្គរ និងកោះកេរ្តិ៍ដោយឥតគិតថ្លៃ។",
    en: "Cambodian citizens enjoy free admission to Angkor and Koh Ker sanctuaries.",
  },
  {
    km: "ភ្ញៀវអន្តរជាតិ៖ ទិញសំបុត្រអនឡាញតាមកម្មវិធីផ្លូវការ Angkor Pass (១ ថ្ងៃ $37 · ៣ ថ្ងៃ $62 · ៧ ថ្ងៃ $72) ដោយមិនបាច់តម្រង់ជួរ។",
    en: "International visitors: purchase passes directly via the official Angkor Pass app (1-day $37 · 3-day $62 · 7-day $72) to skip ticket queues.",
  },
  {
    km: "ក្រមសីលធម៌ប្រាសាទ៖ សម្លៀកបំពាក់សមរម្យគ្របស្មា និងជង្គង់ ជាពិសេសសម្រាប់ការឡើងប្រាង្គបាកាននៃអង្គរវត្ត។",
    en: "Temple Code of Conduct: cover shoulders and knees—strictly required to ascend Angkor Wat's Bakan upper sanctuary.",
  },
  {
    km: "ប្រើប្រាស់ពេលដើរក្នុងប្រាសាទ៖ ពាក់កាស ហើយចុច «ស្ដាប់សំឡេង & 3D» ដើម្បីស្ដាប់ប្រវត្តិសាងសង់ជាភាសាខ្មែរ និងអង់គ្លេស។",
    en: "On-site Audio Companion: bring headphones and tap any monument's 3D Audio Guide for narrated architectural history while walking the grounds.",
  },
];
