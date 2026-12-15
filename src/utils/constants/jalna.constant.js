export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://jalnalokjyot.vercel.app"
).replace(/\/$/, "");

export const JALNA_TALUKAS = [
  {
    slug: "jalna",
    nameMr: "जालना",
    nameEn: "Jalna",
    seoTitle: "Jalna News Today | जालना शहर व तालुका बातम्या – Jalna Lokjyot",
    seoDescription:
      "जालना शहर आणि जालना तालुक्यातील ताज्या घडामोडी, महापालिका, राजकारण, बाजार समिती, शिक्षण व स्थानिक प्रश्न वाचा.",
  },
  {
    slug: "ambad",
    nameMr: "अंबड",
    nameEn: "Ambad",
    seoTitle: "Ambad News | अंबड तालुका ताज्या बातम्या – Jalna Lokjyot",
    seoDescription:
      "अंबड तालुक्यातील शेती, बाजारभाव, मत्स्योदरी देवी परिसर, ग्रामपंचायत आणि स्थानिक घडामोडींच्या ताज्या बातम्या.",
  },
  {
    slug: "bhokardan",
    nameMr: "भोकरदन",
    nameEn: "Bhokardan",
    seoTitle: "Bhokardan News | भोकरदन तालुका ताज्या बातम्या – Jalna Lokjyot",
    seoDescription:
      "भोकरदन तालुक्यातील राजकारण, सिंचन, कृषी, विकासकामे आणि ग्रामीण भागातील ताज्या बातम्या.",
  },
  {
    slug: "partur",
    nameMr: "परतूर",
    nameEn: "Partur",
    seoTitle: "Partur News | परतूर तालुका ताज्या बातम्या – Jalna Lokjyot",
    seoDescription:
      "परतूर शहर व तालुक्यातील ताज्या घडामोडी, रेल्वे, व्यापार, कृषी आणि नागरी प्रश्नांवरील विश्वसनीय बातम्या.",
  },
  {
    slug: "ghansawangi",
    nameMr: "घनसावंगी",
    nameEn: "Ghansawangi",
    seoTitle: "Ghansawangi News | घनसावंगी तालुका ताज्या बातम्या – Jalna Lokjyot",
    seoDescription:
      "घनसावंगी तालुक्यातील शेती, पाणीप्रश्न, शिक्षण, आरोग्य आणि ग्रामीण विकास विषयक ताज्या बातम्या.",
  },
  {
    slug: "badnapur",
    nameMr: "बदनापूर",
    nameEn: "Badnapur",
    seoTitle: "Badnapur News | बदनापूर तालुका ताज्या बातम्या – Jalna Lokjyot",
    seoDescription:
      "बदनापूर शहर आणि तालुक्यातील कृषी संशोधन केंद्र, महामार्ग, उद्योग आणि स्थानिक घडामोडींच्या बातम्या.",
  },
  {
    slug: "mantha",
    nameMr: "मंठा",
    nameEn: "Mantha",
    seoTitle: "Mantha News | मंठा तालुका ताज्या बातम्या – Jalna Lokjyot",
    seoDescription:
      "मंठा तालुक्यातील ताज्या बातम्या, शेतकरी प्रश्न, बाजारपेठ आणि गावोगावीच्या महत्त्वाच्या घडामोडी.",
  },
  {
    slug: "jafrabad",
    nameMr: "जाफराबाद",
    nameEn: "Jafrabad",
    seoTitle: "Jafrabad News | जाफराबाद तालुका ताज्या बातम्या – Jalna Lokjyot",
    seoDescription:
      "जाफराबाद तालुक्यातील स्थानिक प्रशासन, शेती, शिक्षण, रस्ते आणि जनहिताच्या ताज्या बातम्या.",
  },
];

export const JALNA_TALUKA_MAP = Object.fromEntries(
  JALNA_TALUKAS.map((t) => [t.slug, t])
);

export const CITIZEN_ISSUE_CATEGORIES = [
  { value: "road_damage", labelMr: "रस्ते व खड्डे", labelEn: "Road Damage" },
  { value: "water_shortage", labelMr: "पाणी टंचाई", labelEn: "Water Shortage" },
  { value: "electricity", labelMr: "वीज समस्या", labelEn: "Electricity Issues" },
  { value: "garbage_drainage", labelMr: "कचरा व गटार", labelEn: "Garbage & Drainage" },
  { value: "school_facilities", labelMr: "शाळा व शिक्षण सुविधा", labelEn: "School Facilities" },
  { value: "hospital_health", labelMr: "रुग्णालय व आरोग्य", labelEn: "Hospital & Health" },
  { value: "other_civic", labelMr: "इतर नागरी प्रश्न", labelEn: "Other Civic Issue" },
];
