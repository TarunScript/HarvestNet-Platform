/**
 * Global Crop Database & Variety Engine
 * Provides categorized global crops, context-sensitive varieties, and visual themes.
 */

export interface CropInfo {
  name: string;
  category: CropCategory;
  varieties: string[];
  visualType: string;
  badgeColor: string;
  tint: string;
  defaultSoil: string;
}

export type CropCategory =
  | "Cereals"
  | "Pulses / Legumes"
  | "Oilseeds"
  | "Cash Crops"
  | "Horticulture / Vegetables"
  | "Fruits / Plantation"
  | "Other";

export interface CropCategoryGroup {
  category: CropCategory;
  crops: string[];
}

export const CROP_DATABASE: Record<string, CropInfo> = {
  // ── Cereals ──
  Wheat: {
    name: "Wheat",
    category: "Cereals",
    varieties: [
      "HD-2967",
      "PBW-343",
      "DBW-187",
      "Sharbati",
      "Durum",
      "Spring Wheat",
      "Winter Wheat",
      "Hard Red Winter",
      "Soft White",
      "Other / Custom",
    ],
    visualType: "wheat",
    badgeColor: "#d97706",
    tint: "rgba(217, 119, 6, 0.18)",
    defaultSoil: "Loam",
  },
  Rice: {
    name: "Rice",
    category: "Cereals",
    varieties: [
      "Basmati",
      "IR64",
      "Jasmine",
      "Sona Masoori",
      "Ponni",
      "Swarna",
      "Calrose",
      "Koshihikari",
      "Non-Basmati Hybrid",
      "Other / Custom",
    ],
    visualType: "rice",
    badgeColor: "#16a34a",
    tint: "rgba(22, 163, 74, 0.18)",
    defaultSoil: "Clay Loam",
  },
  "Maize / Corn": {
    name: "Maize / Corn",
    category: "Cereals",
    varieties: [
      "Pioneer Hybrid",
      "Sweet Corn",
      "Dent Corn",
      "Flint Corn",
      "Baby Corn",
      "Popcorn",
      "DKC-9108",
      "Other / Custom",
    ],
    visualType: "maize",
    badgeColor: "#ea580c",
    tint: "rgba(234, 88, 12, 0.18)",
    defaultSoil: "Sandy Loam",
  },
  Barley: {
    name: "Barley",
    category: "Cereals",
    varieties: ["Two-Row Malting", "Six-Row Feed", "Hulless", "RD-2035", "Other / Custom"],
    visualType: "wheat",
    badgeColor: "#b45309",
    tint: "rgba(180, 83, 9, 0.18)",
    defaultSoil: "Loam",
  },
  Oats: {
    name: "Oats",
    category: "Cereals",
    varieties: ["Kent", "UPO-212", "Rolled Oat Hybrid", "Other / Custom"],
    visualType: "wheat",
    badgeColor: "#a16207",
    tint: "rgba(161, 98, 7, 0.18)",
    defaultSoil: "Sandy Loam",
  },
  Sorghum: {
    name: "Sorghum",
    category: "Cereals",
    varieties: ["Grain Sorghum", "Sweet Sorghum", "CSH-16", "M-35-1", "Other / Custom"],
    visualType: "maize",
    badgeColor: "#c2410c",
    tint: "rgba(194, 65, 12, 0.18)",
    defaultSoil: "Clay Loam",
  },
  Millet: {
    name: "Millet",
    category: "Cereals",
    varieties: ["Pearl Millet (Bajra)", "Finger Millet (Ragi)", "Foxtail", "Proso", "Other / Custom"],
    visualType: "wheat",
    badgeColor: "#ca8a04",
    tint: "rgba(202, 138, 4, 0.18)",
    defaultSoil: "Sandy",
  },
  Rye: {
    name: "Rye",
    category: "Cereals",
    varieties: ["Winter Rye", "Spring Rye", "Hybrid Rye", "Other / Custom"],
    visualType: "wheat",
    badgeColor: "#854d0e",
    tint: "rgba(133, 77, 14, 0.18)",
    defaultSoil: "Sandy Loam",
  },

  // ── Pulses / Legumes ──
  Soybean: {
    name: "Soybean",
    category: "Pulses / Legumes",
    varieties: ["JS-335", "JS-9560", "NRC-37", "Roundup Ready", "Non-GMO Food Grade", "Other / Custom"],
    visualType: "legumes",
    badgeColor: "#2563eb",
    tint: "rgba(37, 99, 235, 0.18)",
    defaultSoil: "Clay Loam",
  },
  Chickpea: {
    name: "Chickpea",
    category: "Pulses / Legumes",
    varieties: ["Desi (JG-11)", "Kabuli (Dollar)", "Jaki 9218", "Other / Custom"],
    visualType: "legumes",
    badgeColor: "#d97706",
    tint: "rgba(217, 119, 6, 0.18)",
    defaultSoil: "Black Soil",
  },
  Lentil: {
    name: "Lentil",
    category: "Pulses / Legumes",
    varieties: ["Red Lentil (Masoor)", "Brown Lentil", "Green Lentil", "Pusa Ageti", "Other / Custom"],
    visualType: "legumes",
    badgeColor: "#dc2626",
    tint: "rgba(220, 38, 38, 0.18)",
    defaultSoil: "Loam",
  },
  Peas: {
    name: "Peas",
    category: "Pulses / Legumes",
    varieties: ["Green Pea (Arkel)", "Field Pea", "Snow Pea", "Other / Custom"],
    visualType: "legumes",
    badgeColor: "#16a34a",
    tint: "rgba(22, 163, 74, 0.18)",
    defaultSoil: "Sandy Loam",
  },
  Beans: {
    name: "Beans",
    category: "Pulses / Legumes",
    varieties: ["Kidney Bean (Rajma)", "Black Bean", "Pinto Bean", "Mung Bean", "Other / Custom"],
    visualType: "legumes",
    badgeColor: "#9333ea",
    tint: "rgba(147, 51, 234, 0.18)",
    defaultSoil: "Loam",
  },

  // ── Oilseeds ──
  Mustard: {
    name: "Mustard",
    category: "Oilseeds",
    varieties: ["Pusa Bold", "Pusa Jai Kisan", "Varuna", "Yellow Mustard", "Other / Custom"],
    visualType: "oilseeds",
    badgeColor: "#eab308",
    tint: "rgba(234, 179, 8, 0.18)",
    defaultSoil: "Loam",
  },
  "Groundnut / Peanut": {
    name: "Groundnut / Peanut",
    category: "Oilseeds",
    varieties: ["Virginia", "Runner", "Spanish", "TAG-24", "JL-24", "Other / Custom"],
    visualType: "legumes",
    badgeColor: "#d97706",
    tint: "rgba(217, 119, 6, 0.18)",
    defaultSoil: "Sandy Loam",
  },
  Sunflower: {
    name: "Sunflower",
    category: "Oilseeds",
    varieties: ["KBSH-44", "High Oleic Hybrid", "Standard Oilseed", "Other / Custom"],
    visualType: "oilseeds",
    badgeColor: "#f59e0b",
    tint: "rgba(245, 158, 11, 0.18)",
    defaultSoil: "Clay Loam",
  },
  Sesame: {
    name: "Sesame",
    category: "Oilseeds",
    varieties: ["White Sesame", "Black Sesame", "RT-351", "Other / Custom"],
    visualType: "oilseeds",
    badgeColor: "#ca8a04",
    tint: "rgba(202, 138, 4, 0.18)",
    defaultSoil: "Sandy Loam",
  },
  "Rapeseed / Canola": {
    name: "Rapeseed / Canola",
    category: "Oilseeds",
    varieties: ["Hyola", "Spring Canola", "Winter Canola", "Other / Custom"],
    visualType: "oilseeds",
    badgeColor: "#eab308",
    tint: "rgba(234, 179, 8, 0.18)",
    defaultSoil: "Loam",
  },

  // ── Cash Crops ──
  Cotton: {
    name: "Cotton",
    category: "Cash Crops",
    varieties: ["Bt Cotton (Bollgard II)", "American Upland", "Egyptian Long Staple", "RCH-659", "Other / Custom"],
    visualType: "cotton",
    badgeColor: "#475569",
    tint: "rgba(71, 85, 105, 0.18)",
    defaultSoil: "Black Cotton Soil",
  },
  Sugarcane: {
    name: "Sugarcane",
    category: "Cash Crops",
    varieties: ["Co-0238", "Co-86032", "CoLk 94184", "Ratoon Cane", "Other / Custom"],
    visualType: "sugarcane",
    badgeColor: "#0d9488",
    tint: "rgba(13, 148, 136, 0.18)",
    defaultSoil: "Loam",
  },
  Tobacco: {
    name: "Tobacco",
    category: "Cash Crops",
    varieties: ["Virginia Flue-Cured", "Burley", "Bidi Tobacco", "Other / Custom"],
    visualType: "vegetables",
    badgeColor: "#854d0e",
    tint: "rgba(133, 77, 14, 0.18)",
    defaultSoil: "Sandy Loam",
  },

  // ── Horticulture / Vegetables ──
  Potato: {
    name: "Potato",
    category: "Horticulture / Vegetables",
    varieties: ["Kufri Jyoti", "Kufri Pukhraj", "Russet Burbank", "Yukon Gold", "Other / Custom"],
    visualType: "vegetables",
    badgeColor: "#65a30d",
    tint: "rgba(101, 163, 13, 0.18)",
    defaultSoil: "Sandy Loam",
  },
  Tomato: {
    name: "Tomato",
    category: "Horticulture / Vegetables",
    varieties: ["Roma", "Beefsteak", "Cherry", "Abhinav Hybrid", "Pusa Ruby", "Other / Custom"],
    visualType: "vegetables",
    badgeColor: "#ef4444",
    tint: "rgba(239, 68, 68, 0.18)",
    defaultSoil: "Loam",
  },
  Onion: {
    name: "Onion",
    category: "Horticulture / Vegetables",
    varieties: ["Red Onion (Nasik)", "Yellow Onion", "White Onion", "Bhima Super", "Other / Custom"],
    visualType: "vegetables",
    badgeColor: "#9333ea",
    tint: "rgba(147, 51, 234, 0.18)",
    defaultSoil: "Sandy Loam",
  },
  Chili: {
    name: "Chili",
    category: "Horticulture / Vegetables",
    varieties: ["Guntur Sannam", "Byadgi", "Bird's Eye", "Jalapeno", "Other / Custom"],
    visualType: "vegetables",
    badgeColor: "#dc2626",
    tint: "rgba(220, 38, 38, 0.18)",
    defaultSoil: "Loam",
  },
  "Other Vegetables": {
    name: "Other Vegetables",
    category: "Horticulture / Vegetables",
    varieties: ["Cabbage", "Cauliflower", "Carrot", "Eggplant / Brinjal", "Okra / Ladyfinger", "Other / Custom"],
    visualType: "vegetables",
    badgeColor: "#16a34a",
    tint: "rgba(22, 163, 74, 0.18)",
    defaultSoil: "Loam",
  },

  // ── Fruits / Plantation ──
  Banana: {
    name: "Banana",
    category: "Fruits / Plantation",
    varieties: ["Grand Naine (G9)", "Robusta", "Cavendish", "Red Banana", "Other / Custom"],
    visualType: "fruits",
    badgeColor: "#eab308",
    tint: "rgba(234, 179, 8, 0.18)",
    defaultSoil: "Loam",
  },
  Apple: {
    name: "Apple",
    category: "Fruits / Plantation",
    varieties: ["Royal Delicious", "Gala", "Fuji", "Granny Smith", "Other / Custom"],
    visualType: "fruits",
    badgeColor: "#dc2626",
    tint: "rgba(220, 38, 38, 0.18)",
    defaultSoil: "Loam",
  },
  Grapes: {
    name: "Grapes",
    category: "Fruits / Plantation",
    varieties: ["Thompson Seedless", "Sharad Seedless", "Cabernet", "Other / Custom"],
    visualType: "fruits",
    badgeColor: "#7e22ce",
    tint: "rgba(126, 34, 206, 0.18)",
    defaultSoil: "Sandy Loam",
  },
  Mango: {
    name: "Mango",
    category: "Fruits / Plantation",
    varieties: ["Alphonso", "Kesar", "Dasheri", "Tommy Atkins", "Other / Custom"],
    visualType: "fruits",
    badgeColor: "#f59e0b",
    tint: "rgba(245, 158, 11, 0.18)",
    defaultSoil: "Alluvial Loam",
  },
  Coffee: {
    name: "Coffee",
    category: "Fruits / Plantation",
    varieties: ["Arabica", "Robusta", "Catimor", "Other / Custom"],
    visualType: "fruits",
    badgeColor: "#78350f",
    tint: "rgba(120, 53, 15, 0.18)",
    defaultSoil: "Volcanic Loam",
  },
  Tea: {
    name: "Tea",
    category: "Fruits / Plantation",
    varieties: ["Assam", "Darjeeling", "Green Tea Clone", "Other / Custom"],
    visualType: "vegetables",
    badgeColor: "#15803d",
    tint: "rgba(21, 128, 61, 0.18)",
    defaultSoil: "Acidic Loam",
  },

  // ── Other ──
  Fallow: {
    name: "Fallow",
    category: "Other",
    varieties: ["Seasonal Fallow", "Cover Crop Residue", "Tilled Soil", "Other / Custom"],
    visualType: "fallow",
    badgeColor: "#64748b",
    tint: "rgba(100, 116, 139, 0.18)",
    defaultSoil: "Loam",
  },
  "Mixed Crop": {
    name: "Mixed Crop",
    category: "Other",
    varieties: ["Intercropping", "Polyculture", "Other / Custom"],
    visualType: "generic",
    badgeColor: "#059669",
    tint: "rgba(5, 150, 105, 0.18)",
    defaultSoil: "Loam",
  },
};

export const CROP_CATEGORY_GROUPS: CropCategoryGroup[] = [
  {
    category: "Cereals",
    crops: ["Wheat", "Rice", "Maize / Corn", "Barley", "Oats", "Sorghum", "Millet", "Rye"],
  },
  {
    category: "Pulses / Legumes",
    crops: ["Soybean", "Chickpea", "Lentil", "Peas", "Beans"],
  },
  {
    category: "Oilseeds",
    crops: ["Mustard", "Groundnut / Peanut", "Sunflower", "Sesame", "Rapeseed / Canola"],
  },
  {
    category: "Cash Crops",
    crops: ["Cotton", "Sugarcane", "Tobacco"],
  },
  {
    category: "Horticulture / Vegetables",
    crops: ["Potato", "Tomato", "Onion", "Chili", "Other Vegetables"],
  },
  {
    category: "Fruits / Plantation",
    crops: ["Banana", "Apple", "Grapes", "Mango", "Coffee", "Tea"],
  },
  {
    category: "Other",
    crops: ["Fallow", "Mixed Crop"],
  },
];

export const ALL_CROPS_LIST = Object.keys(CROP_DATABASE);

/**
 * Returns available varieties for a crop name, including default fallback.
 */
export function getVarietiesForCrop(cropName: string): string[] {
  const info = CROP_DATABASE[cropName];
  if (info && info.varieties.length > 0) {
    return ["Unknown / Not specified", ...info.varieties];
  }
  return ["Unknown / Not specified", "Standard Variety", "Other / Custom"];
}

/**
 * Resolves a crop visual category from any string (crop name or category).
 */
export function getCropVisualType(cropName = ""): string {
  const c = cropName.toLowerCase().trim();

  if (c.includes("wheat") || c.includes("barley") || c.includes("oat") || c.includes("rye") || c.includes("millet")) {
    return "wheat";
  }
  if (c.includes("rice") || c.includes("paddy")) {
    return "rice";
  }
  if (c.includes("maize") || c.includes("corn") || c.includes("sorghum")) {
    return "maize";
  }
  if (c.includes("cotton")) {
    return "cotton";
  }
  if (c.includes("sugarcane") || c.includes("cane")) {
    return "sugarcane";
  }
  if (
    c.includes("soy") ||
    c.includes("bean") ||
    c.includes("chickpea") ||
    c.includes("gram") ||
    c.includes("lentil") ||
    c.includes("pea") ||
    c.includes("pulse") ||
    c.includes("peanut") ||
    c.includes("groundnut")
  ) {
    return "legumes";
  }
  if (c.includes("mustard") || c.includes("sunflower") || c.includes("sesame") || c.includes("canola") || c.includes("rapeseed")) {
    return "oilseeds";
  }
  if (
    c.includes("potato") ||
    c.includes("tomato") ||
    c.includes("onion") ||
    c.includes("chili") ||
    c.includes("vegetable") ||
    c.includes("cabbage") ||
    c.includes("carrot") ||
    c.includes("eggplant")
  ) {
    return "vegetables";
  }
  if (c.includes("banana") || c.includes("apple") || c.includes("grape") || c.includes("mango") || c.includes("coffee") || c.includes("tea") || c.includes("fruit")) {
    return "fruits";
  }
  if (c.includes("fallow") || c.includes("bare")) {
    return "fallow";
  }

  return "generic";
}
