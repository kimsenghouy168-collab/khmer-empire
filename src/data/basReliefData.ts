export interface BiText {
  km: string;
  en: string;
}

export interface ReliefHotspot {
  id: string;
  indexLabel: string;
  /** Exact visual percentage coordinates (0..100) verified against the actual photograph */
  x: number;
  y: number;
  zoom: number;
  title: BiText;
  subtitle: BiText;
  detail: BiText;
}

export interface ReliefPlate {
  id: "ocean-of-milk" | "suryavarman-procession" | "tonle-sap-naval" | "angkor-apsaras";
  /** Linked hero painting ID so clicking a Hero painting opens its exact real carving */
  heroPaintingId: string;
  plateNo: string;
  title: BiText;
  templeLocation: BiText;
  era: BiText;
  dimensions: BiText;
  image: string;
  credit: string;
  overview: BiText;
  hotspots: ReliefHotspot[];
}

export const RELIEF_PLATES: ReliefPlate[] = [
  {
    id: "ocean-of-milk",
    heroPaintingId: "ocean-of-milk",
    plateNo: "PLATE I · EAST GALLERY",
    title: {
      km: "កូរសមុទ្រទឹកដោះ (សមុទ្រមន្ថន)",
      en: "Churning of the Ocean of Milk",
    },
    templeLocation: {
      km: "ថែវជាន់ទី១ ទិសខាងកើត · ប្រាសាទអង្គរវត្ត",
      en: "First Enclosure, East Gallery · Angkor Wat",
    },
    era: { km: "គ.ស. ១១១៣–១១៥០ · ព្រះបាទសូរ្យវរ្ម័នទី២", en: "1113–1150 CE · Suryavarman II" },
    dimensions: { km: "ប្រវែង ៤៩ ម៉ែត្រ · កម្ពស់ ២ ម៉ែត្រ", en: "49 Meters Long · 2 Meters High" },
    image: "/assets/reliefs/ocean-of-milk.jpg",
    credit: "Archival Photograph · Angkor Wat East Gallery (Wikimedia Commons)",
    overview: {
      km: "ស្នាដៃចម្លាក់លៀនដ៏ល្បីល្បាញបំផុតក្នុងប្រវត្តិសាស្ត្រសិល្បៈពិភពលោក៖ អសុរៈ ៩២ អង្គ និងទេវតា ៨៨ អង្គ ឈរតម្រៀបជួរយ៉ាងសមសួន រួមគ្នាទាញនាគវាសុគីដើម្បីបង្វិលភ្នំមន្ទរៈ កូរសមុទ្រទឹកដោះរកទឹកអម្រឹតអមតៈ។",
      en: "One of the supreme masterpieces of world relief sculpture: 92 Asuras and 88 Devas brace in rhythmic unison along a 49-meter sandstone frieze, pulling the giant serpent Vasuki to churn the elixir of immortality.",
    },
    hotspots: [
      {
        id: "vasuki-scales",
        indexLabel: "01",
        x: 34,
        y: 29,
        zoom: 2.25,
        title: { km: "ខ្លួននាគវាសុគី និងស្រកាឆ្លាក់ល្អិត", en: "Scaled Body of the Serpent Vasuki" },
        subtitle: { km: "ខ្សែពួរចក្រវាលនៃការកូរសមុទ្រ", en: "The Cosmic Churning Rope" },
        detail: {
          km: "សង្កេតមើលលំនាំស្រកានាគដ៏ល្អិតល្អន់ឆ្លាក់លើថ្មភក់ ដែលលាតសន្ធឹងត្រង់កាត់ដៃដ៏រឹងមាំរបស់ក្រុមអសុរៈ។ ជាងចម្លាក់ខ្មែរបានប្រើបន្ទាត់ត្រង់នៃខ្លួននាគ ដើម្បីបង្កើតចលនាទាញប្រកបដោយថាមពល។",
          en: "Notice the meticulously incised serpent scales running directly across the clenched forearms of the tug-of-war line—a compositional spine uniting 49 meters of carved sandstone into a single pulse of motion.",
        },
      },
      {
        id: "asura-crowns",
        indexLabel: "02",
        x: 47,
        y: 17,
        zoom: 2.35,
        title: { km: "ព្រះភ័ក្ត្រ និងមកុដអសុរៈ ៩២ អង្គ", en: "Crowned Visages of the 92 Asuras" },
        subtitle: { km: "សង្កេតភាពខុសគ្នារវាងអសុរៈ និងទេវតា", en: "Iconography of the Asuras" },
        detail: {
          km: "អសុរៈត្រូវបានសម្គាល់ដោយព្រះនេត្របើកធំៗ ទឹកមុខមាំមួន និងមកុដរាងជារង្វង់ផ្កាមានកំពូលច្រើនជាន់ ខុសពីទេវតានៅផ្នែកខាងជើងដែលមានមកុដស្រួចស្ងប់ស្ងាត់។",
          en: "The Asuras are distinguished by wide, fierce eyes and flared crested diadems—contrasting with the serene, conical-crowned Devas pulling the opposite half of the gallery.",
        },
      },
      {
        id: "rising-apsaras",
        indexLabel: "03",
        x: 78,
        y: 13,
        zoom: 2.4,
        title: { km: "ទេពអប្សរារាំហោះលើផ្ទៃមេឃា", en: "Celestial Apsaras Born from the Foam" },
        subtitle: { km: "ជាន់លើនៃផ្ទាំងចម្លាក់", en: "Upper Celestial Register" },
        detail: {
          km: "នៅផ្នែកខាងលើនៃជញ្ជាំង ទេពអប្សរារាប់រយអង្គហោះរាំចេញពីពពុះសមុទ្រទឹកដោះ ដោយដៃលើកផ្កាឈូក បង្កើតភាពស្រាលស្រទន់ផ្ទុយពីកម្លាំងទាញដ៏ធ្ងន់ធ្ងរខាងក្រោម។",
          en: "Floating above the straining figures, hundreds of miniature Apsaras emerge dancing from the churned foam—balancing the muscular tension below with weightless grace.",
        },
      },
      {
        id: "sea-creatures",
        indexLabel: "04",
        x: 73,
        y: 86,
        zoom: 2.3,
        title: { km: "មច្ឆា និងសត្វសមុទ្របាតទឹកដោះ", en: "Creatures of the Churning Depths" },
        subtitle: { km: "ជាន់ក្រោមនៃផ្ទាំងចម្លាក់", en: "Lower Marine Register" },
        detail: {
          km: "នៅជាន់ក្រោមបង្អស់ក្រោមជើងអ្នកទាញ ជាងចម្លាក់បានឆ្លាក់ត្រីធំៗ ក្រពើ និងនាគទឹកជាច្រើនដែលកំពុងបង្វិលតាមកម្លាំងទឹកហូរនៃសមុទ្រទឹកដោះ។",
          en: "Beneath the churning feet, the lower band teems with native Mekong-inspired fish, crocodiles, and mythical aquatic beasts swept up in the cosmic vortex.",
        },
      },
    ],
  },
  {
    id: "suryavarman-procession",
    heroPaintingId: "war-elephants",
    plateNo: "PLATE II · SOUTH GALLERY",
    title: {
      km: "ព្រះបាទសូរ្យវរ្ម័នទី២ គង់លើព្រះរាជបល្ល័ង្ក",
      en: "King Suryavarman II Enthroned in State",
    },
    templeLocation: {
      km: "ថែវជាន់ទី១ ទិសខាងត្បូង (ស្លាបខាងលិច) · ប្រាសាទអង្គរវត្ត",
      en: "First Enclosure, South Gallery (West Wing) · Angkor Wat",
    },
    era: { km: "គ.ស. ១១១៣–១១៥០", en: "1113–1150 CE" },
    dimensions: { km: "ផ្ទាំងប្រវត្តិសាស្ត្រប្រវែង ៩៤ ម៉ែត្រ", en: "94-Meter Historical Procession Frieze" },
    image: "/assets/reliefs/suryavarman-procession.jpg",
    credit: "Archival Photograph · Angkor Wat South Gallery (Wikimedia Commons)",
    overview: {
      km: "នេះគឺជារូបចម្លាក់ប្រវត្តិសាស្ត្រដ៏កម្របង្ហាញពីព្រះបាទសូរ្យវរ្ម័នទី២ (ស្ថាបនិកប្រាសាទអង្គរវត្ត) គង់លើព្រះរាជបល្ល័ង្កជើងនាគ ក្រោមម្លប់ក្លស់រាជ្យ ១៥ និងផ្លិតពិសិដ្ឋ មុនពេលបញ្ជាក្បួនទ័ពដំរីសឹក។",
      en: "The iconic carved portrait of Angkor Wat's builder, King Suryavarman II, seated upon a naga-footed wooden throne beneath 15 royal parasols and ceremonial fans as he convenes his imperial commanders.",
    },
    hotspots: [
      {
        id: "king-portrait",
        indexLabel: "01",
        x: 46,
        y: 23,
        zoom: 2.35,
        title: { km: "ព្រះភ័ក្ត្រ និងមកុដព្រះបាទសូរ្យវរ្ម័នទី២", en: "Portrait of King Suryavarman II" },
        subtitle: { km: "បរមវិស្ណុលោក · ស្ថាបនិកអង្គរវត្ត", en: "Paramavishnuloka · Builder of Angkor Wat" },
        detail: {
          km: "ព្រះអង្គពាក់មកុដស្រួច ក្រវិលវែង និងគ្រឿងសុរង្គមាសដាំត្បូង ដោយមានសិលាចារឹកខ្មែរបុរាណកត់ត្រាព្រះនាមព្រះអង្គ «បរមវិស្ណុលោក» នៅក្បែរផ្ទាំងចម្លាក់។",
          en: "Wearing a pointed diadem, pendant earrings, and jewelled collar, the monarch is explicitly identified by a nearby Old Khmer inscription bearing his posthumous title, Paramavishnuloka.",
        },
      },
      {
        id: "red-pigment",
        indexLabel: "02",
        x: 28,
        y: 22,
        zoom: 2.5,
        title: { km: "ដានពណ៌ក្រហមហង្សបាទ ៩០០ ឆ្នាំមុន", en: "Traces of Original 12th-Century Red Pigment" },
        subtitle: { km: "ភស្តុតាងថាអង្គរវត្តធ្លាប់លាបពណ៌ និងបិទមាស", en: "Proof Angkor Wat Was Once Painted & Gilded" },
        detail: {
          km: "សង្កេតមើលពណ៌ក្រហមចាស់នៅលើផ្ទៃថ្មភក់ជុំវិញព្រះមហាក្សត្រ៖ នេះជាដានថ្នាំពណ៌ធម្មជាតិបុរាណដែលបញ្ជាក់ថា ជញ្ជាំងអង្គរវត្តនាសតវត្សរ៍ទី១២ ធ្លាប់មានពណ៌ក្រហម ខ្មៅ និងបិទមាសភ្លឺចែងចាំង។",
          en: "Look closely at the ochre-vermilion patina preserved in the recessed stone behind the throne—authentic mineral pigment confirming that 12th-century galleries once glowed in lacquer red and gold leaf.",
        },
      },
      {
        id: "royal-parasols",
        indexLabel: "03",
        x: 19,
        y: 28,
        zoom: 2.25,
        title: { km: "ក្លស់រាជ្យ និងផ្លិតក្បាច់ភ្ញីទេស", en: "Ceremonial Parasols & Carved Fans" },
        subtitle: { km: "សញ្ញាសម្គាល់ឋានន្តរសក្តិសម័យអង្គរ", en: "Hierarchy Coded in Stone" },
        detail: {
          km: "នៅក្នុងចម្លាក់អង្គរវត្ត ចំនួនក្លស់ និងផ្លិតបង្ហាញពីឋានៈ៖ ព្រះមហាក្សត្រមានក្លស់ ១៥ និងផ្លិតជាច្រើនអមសងខាង រីឯព្រះអង្គម្ចាស់ និងមេទ័ពធំមានចំនួនក្លស់តិចជាងតាមលំដាប់។",
          en: "In Angkorian court protocol, parasol count encoded rank: Suryavarman II is shaded by 15 tiered umbrellas and filigree palm-leaf fans—far surpassing any prince or general in the procession.",
        },
      },
      {
        id: "naga-throne",
        indexLabel: "04",
        x: 75,
        y: 86,
        zoom: 2.4,
        title: { km: "ព្រះរាជបល្ល័ង្កឈើជើងនាគ", en: "Carved Naga-Footed Royal Throne" },
        subtitle: { km: "សិល្បៈគ្រឿងសង្ហារិមឈើសម័យអង្គរ", en: "Vanished Angkorian Woodwork Preserved in Stone" },
        detail: {
          km: "ទោះបីគ្រឿងសង្ហារិមឈើសម័យអង្គរពុកផុយអស់តាមពេលវេលាក៏ដោយ ចម្លាក់ថ្មនេះបានរក្សាទុកក្បាច់ជើងនាគ និងកម្រាលព្រំរាជវាំងយ៉ាងល្អិតល្អន់សម្រាប់អ្នកសិក្សាសម័យទំនើប។",
          en: "Because Angkor's royal timber furnishings perished in the tropics, stone carvings like these curving naga-head throne legs provide our sole visual record of palace craftsmanship.",
        },
      },
    ],
  },
  {
    id: "tonle-sap-naval",
    heroPaintingId: "tonle-sap-barges",
    plateNo: "PLATE III · BAYON OUTER GALLERY",
    title: {
      km: "ក្បួនទ័ពដំរី និងកងទ័ពជ័យជម្នះព្រះបាទជ័យវរ្ម័នទី៧",
      en: "Imperial Army & War Elephants of Jayavarman VII",
    },
    templeLocation: {
      km: "ថែវខាងក្រៅ · ប្រាសាទបាយ័ន (អង្គរធំ)",
      en: "Outer Gallery · The Bayon Temple, Angkor Thom",
    },
    era: { km: "គ.ស. ១១៨១–១២១៨", en: "1181–1218 CE" },
    dimensions: { km: "ថែវប្រវត្តិសាស្ត្រប្រវែង ១,២ គីឡូម៉ែត្រ", en: "1.2-Kilometer Historical Chronicle" },
    image: "/assets/reliefs/tonle-sap-naval.jpg",
    credit: "Archival Photograph · Bayon Outer Gallery (Wikimedia Commons)",
    overview: {
      km: "ខុសពីអង្គរវត្តដែលផ្តោតលើទេវកថា ថែវខាងក្រៅនៃប្រាសាទបាយ័នគឺជាកំណត់ត្រាប្រវត្តិសាស្ត្រពិតបង្ហាញពីកងទ័ពខ្មែរ ដំរីសឹក គងជ័យ និងជីវភាពប្រជារាស្ត្រក្នុងយុទ្ធនាការរំដោះរាជធានីអង្គរ។",
      en: "Unlike Angkor Wat's mythic epics, Bayon's 1.2 km outer gallery is a vivid real-life documentary—capturing Khmer infantry, armored war elephants, bronze war gongs, and citizens during the liberation of Angkor.",
    },
    hotspots: [
      {
        id: "war-elephant",
        indexLabel: "01",
        x: 78,
        y: 22,
        zoom: 2.3,
        title: { km: "ដំរីសឹកបំពាក់គ្រឿងតុបតែងរាជ្យ", en: "Armored Khmer War Elephant" },
        subtitle: { km: "កម្លាំងស្នូលនៃកងទ័ពចក្រភពខ្មែរ", en: "Backbone of Imperial Cavalry" },
        detail: {
          km: "សង្កេតមើលក្បាច់គ្រឿងប្រដាប់លើក្បាលដំរី និងអង្រឹងបញ្ជា (Howdah) នៅលើខ្នង ដែលមេទ័ពធំអង្គុយដឹកនាំកងពលឆ្លងកាត់ព្រៃភ្នំ។",
          en: "Examine the beaded brow plate, curling trunk, and carved timber howdah perched atop the elephant's back—carrying senior Khmer commanders above the infantry ranks.",
        },
      },
      {
        id: "bronze-war-gong",
        indexLabel: "02",
        x: 45,
        y: 62,
        zoom: 2.45,
        title: { km: "គងជ័យសំរឹទ្ធ និងអ្នករាំដាស់ស្មារតីទ័ព", en: "Ceremonial War Gong & Martial Dancer" },
        subtitle: { km: "តន្ត្រីសឹកខ្មែរបុរាណ", en: "Rhythm of the Marching Column" },
        detail: {
          km: "នៅចំកណ្តាលផ្ទាំង ទាហានពីរនាក់សែងគងសំរឹទ្ធដ៏ធំ ខណៈអ្នករាំម្នាក់កំពុងលើកដៃរាំក្បាច់ដាស់ទឹកចិត្តកងទ័ពឱ្យដើរព្រមគ្នា។",
          en: "Dead-center in the frieze, two bearers sling a massive bronze battle gong across a pole while an animated dancer leaps in front to keep marching cadence and morale high.",
        },
      },
      {
        id: "khmer-infantry",
        indexLabel: "03",
        x: 74,
        y: 54,
        zoom: 2.35,
        title: { km: "កងទ័ពថ្មើរជើងខ្មែរសម័យអង្គរធំ", en: "Disciplined Khmer Infantry Ranks" },
        subtitle: { km: "សក់ខ្លី ត្រចៀកវែង និងសំពត់ចងក្បិន", en: "Authentic 12th-Century Khmer Attire" },
        detail: {
          km: "ទាហានខ្មែរត្រូវបានឆ្លាក់យ៉ាងច្បាស់ដោយសក់កាត់ខ្លី ត្រចៀកចោះវែង ស្លៀកសំពត់ចងក្បិនរឹបណែន និងពាក់ខ្សែគាថាការពារខ្លួនដើរតម្រង់ជួរគ្នា។",
          en: "Khmer soldiers are unmistakably rendered with close-cropped hair, elongated earlobes, tightly wrapped sampot chong kben, and protective talismanic cords slung across their chests.",
        },
      },
      {
        id: "jungle-foliage",
        indexLabel: "04",
        x: 34,
        y: 16,
        zoom: 2.4,
        title: { km: "ព្រៃឈើ និងធម្មជាតិជុំវិញសមរភូមិ", en: "Carved Cambodian Forest Canopy" },
        subtitle: { km: "រចនាបថរៀបរាប់រឿងរបស់ជាងបាយ័ន", en: "Bayon's Environmental Storytelling" },
        detail: {
          km: "ជាងចម្លាក់ប្រាសាទបាយ័នមិនទុកចន្លោះទំនេរលើជញ្ជាំងទេ ដោយឆ្លាក់ដើមឈើ ស្លឹកឈើ និងសត្វព្រៃ ដើម្បីបង្ហាញពីការដង្ហែទ័ពឆ្លងកាត់ព្រៃស្រោងកម្ពុជា។",
          en: "Bayon's sculptors anchored the march in real geography, filling the upper backdrop with densely carved tropical palms and woodland boughs.",
        },
      },
    ],
  },
  {
    id: "angkor-apsaras",
    heroPaintingId: "apsara-dancers",
    plateNo: "PLATE IV · INNER SANCTUARY",
    title: {
      km: "ទេពអប្សរា និងទេវតាទាំងបួន (បណ្ណសារដើមសតវត្សរ៍ទី២០)",
      en: "Quartet of Celestial Devatas (Archival Plate)",
    },
    templeLocation: {
      km: "ជញ្ជាំងប្រាសាទអង្គរវត្ត · ជាង ៣.០០០ អង្គ",
      en: "Sanctuary Walls · Angkor Wat (3,000+ Unique Figures)",
    },
    era: { km: "សតវត្សរ៍ទី១២ · រចនាបថអង្គរវត្ត", en: "12th Century · Angkor Wat Style" },
    dimensions: { km: "ម៉ូដសក់ ៣៧ បែបផ្សេងគ្នា · គ្មានអង្គណាដូចគ្នាឡើយ", en: "37 Distinct Hairstyles · No Two Alike" },
    image: "/assets/reliefs/angkor-apsaras.jpg",
    credit: "Early 20th-Century Archival Plate · Wellcome Collection (CC BY 4.0)",
    overview: {
      km: "ក្នុងចំណោមរូបចម្លាក់ទេវតា និងទេពអប្សរាជាង ៣.០០០ អង្គនៅប្រាសាទអង្គរវត្ត គ្មានពីរអង្គណាដូចគ្នាបេះបិទឡើយ។ ផ្ទាំងបណ្ណសារដ៏កម្រនេះបង្ហាញឱ្យឃើញភាពចម្រុះនៃមកុដ ម៉ូដសក់ ក្បាច់ដៃ និងសំពត់ហូលសូត្រខ្មែរ។",
      en: "Across Angkor Wat's 3,000+ sandstone devatas, no two figures are identical. This crisp archival glass-plate captures four guardians side by side, showcasing extraordinary diversity in royal coiffures, hand mudras, and woven silk patterns.",
    },
    hotspots: [
      {
        id: "double-chignon",
        indexLabel: "01",
        x: 20,
        y: 28,
        zoom: 2.35,
        title: { km: "ម៉ូដសក់ភ្លោះ និងទឹកមុខស្ងប់ស្ងាត់", en: "Twin-Loop Chignon Coiffure" },
        subtitle: { km: "១ ក្នុងចំណោមម៉ូដសក់ទាំង ៣៧ នៃអង្គរវត្ត", en: "One of 37 Catalogued Angkor Hairstyles" },
        detail: {
          km: "សង្កេតមើលផ្នួងសក់បួងជាគូដ៏ស្រស់ស្អាត និងក្រវិលផ្កាឈូកវែង។ អ្នកស្រាវជ្រាវបានរកឃើញថា ម៉ូដសក់នីមួយៗអាចឆ្លុះបញ្ចាំងពីនារីរាជវាំងមកពីខេត្តផ្សេងៗនៃចក្រភពខ្មែរ។",
          en: "Notice the sculptural twin-looped topknot and floral ear pendants—scholars believe these 37 diverse hairstyles celebrated court women from every province of the Khmer Empire.",
        },
      },
      {
        id: "graceful-mudra",
        indexLabel: "02",
        x: 47,
        y: 30,
        zoom: 2.4,
        title: { km: "ផ្នួងសក់រាងស្លាប និងកាយវិការដៃរបាំ", en: "Plumed Crest & Classical Dance Gesture" },
        subtitle: { km: "ប្រភពនៃរបាំព្រះរាជទ្រព្យខ្មែរ", en: "Living Lineage of the Royal Ballet" },
        detail: {
          km: "ព្រះហស្តលើកប៉ះផ្នួងសក់កោងទន់ភ្លន់ ជាកាយវិការដូចគ្នាបេះបិទនឹងក្បាច់រាំក្នុងរបាំព្រះរាជទ្រព្យខ្មែរ ដែលនៅតែរស់រានរហូតមកដល់សព្វថ្ងៃ។",
          en: "Her arched wrist touching the cascading hair plume preserves the exact kinetic grammar still danced today in Cambodia's UNESCO-listed Royal Ballet.",
        },
      },
      {
        id: "lotus-bud",
        indexLabel: "03",
        x: 65,
        y: 72,
        zoom: 2.5,
        title: { km: "ព្រះហស្តទ្រផ្កាឈូកក្រពុំ និងសំពត់ផ្កា", en: "Sacred Lotus Bud & Woven Silk Sampot" },
        subtitle: { km: "សិល្បៈតម្បាញសូត្រសម័យអង្គរ", en: "12th-Century Khmer Silk Motifs" },
        detail: {
          km: "ម្រាមដៃទន់ភ្លន់ទ្រផ្កាឈូកក្រពុំ ខណៈសំពត់សូត្រខាងក្រោមមានឆ្លាក់លំនាំផ្កាចន្ទន៍ និងជាយភ្លីយ៉ាងល្អិតល្អន់ បង្ហាញពីសិល្បៈតម្បាញខ្មែរដ៏រុងរឿង។",
          en: "Delicate fingers cradle an unopened lotus bud above a finely incised floral silk sampot with folded pleated sashes—testimony to Angkor's master weavers.",
        },
      },
      {
        id: "triple-crown",
        indexLabel: "04",
        x: 84,
        y: 25,
        zoom: 2.4,
        title: { km: "មកុដមាសកំពូលបីសម័យអង្គរ", en: "Three-Spired Royal Gold Crown" },
        subtitle: { km: "ដូចគ្នានឹងគ្រឿងអលង្ការមាសដែលទើបវិលត្រឡប់", en: "Mirrors Repatriated Angkorian Goldwork" },
        detail: {
          km: "មកុដកំពូលបីដ៏ប្រណីតនេះ ត្រូវគ្នាបេះបិទនឹងមកុដមាសរាជវង្សអង្គរពិតប្រាកដដែលកម្ពុជាទើបទទួលត្រឡប់មកវិញនៅសារមន្ទីរជាតិភ្នំពេញ។",
          en: "This tiered three-spired diadem matches the actual hammered Angkorian gold crowns recently repatriated to the National Museum in Phnom Penh.",
        },
      },
    ],
  },
];
