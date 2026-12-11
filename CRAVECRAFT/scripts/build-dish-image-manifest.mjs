import fs from "fs";
import path from "path";

const rootDir = process.cwd();
const dbPath = path.join(rootDir, ".cravecraft-demo-db.json");
const dishesDir = path.join(rootDir, "public", "images", "dishes");
const manifestOut = process.argv[2] || path.join(rootDir, ".dish-image-manifest.json");

const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));
const items = db.foodItems;

function selectStrictDishPool(item) {
  const name = item.name.toLowerCase();
  const cat = (item.categoryName || "").toLowerCase();

  // Priority 1: Primary dish nouns ALWAYS win over flavor modifiers (like schezwan/paneer/butter/cheese)
  // Dosa, Pesarattu & Uttapam -> STRICTLY Dosa photos!
  if (/\b(ragi|millet)\s+(dosa|uttapam)\b/.test(name) || (/\b(dosa)\b/.test(name) && /\b(ragi|millet)\b/.test(name))) {
    return ["ragi_dosa_millet_pongal_breakfast.jpg", "andhra_ghee_roast_dosa.jpg", "masala-dosa.jpg"];
  }
  if (/\b(dosa|pesarattu|uttapam)\b/.test(name) || cat === "dosa & uttapam") {
    return ["andhra_ghee_roast_dosa.jpg", "masala-dosa.jpg"];
  }

  // Idli, Vada, Pongal, Appam, Upma -> STRICTLY Idli/Vada/Pongal photos!
  if (/\b(idli|vada|bonda|upma|appam)\b/.test(name) || cat === "idli, vada & breakfast") {
    if (/\b(ragi|millet|pongal)\b/.test(name)) {
      return ["ragi_dosa_millet_pongal_breakfast.jpg", "idli-vada.jpg"];
    }
    return ["idli-vada.jpg"];
  }

  // Burgers vs Pizza (strictly separated!)
  if (/\bburger\b/.test(name)) {
    return ["peri_peri_burger_1.jpg", "peri_peri_burger_2.jpg"];
  }
  if (/\bpizza\b/.test(name) || cat === "fast food & pizza") {
    return ["margherita_pepper_paneer_pizza.jpg"];
  }

  // Beverages
  if (/\blassi\b/.test(name)) {
    return ["mango_lassi_1.jpg", "mango_lassi_2.jpg", "mango-lassi.jpg"];
  }
  if (/\b(chai|coffee|tea|soda|juice|buttermilk|milkshake|cooler|drink|falooda|rose milk)\b/.test(name) || cat === "cool drinks & chai") {
    return ["beverages.jpg"];
  }

  // Desserts & Cakes & Ice Creams & Sweets
  if (/\b(ice cream|sundae|kulfi|gelato|sorbet)\b/.test(name) || cat === "ice creams") {
    return ["ice-cream.jpg"];
  }
  if (/\b(cake|brownie|pastry|truffle|cheesecake)\b/.test(name) || cat === "cakes") {
    return ["chocolate-cake.jpg"];
  }
  if (/\bgulab jamun\b/.test(name)) {
    return ["gulab-jamun.jpg"];
  }
  if (/\b(rasmalai|kaja|laddu|halwa|mysore pak|peda|barfi|jalebi|sweet)\b/.test(name) || cat === "sweets") {
    return ["rasmalai.jpg", "gulab-jamun.jpg"];
  }

  // Biryani & Pulao
  if (/\b(pulao|pulav|fry[\s-]?piece)\b/.test(name)) {
    return ["andhra_fry_pulao.jpg", "hyderabadi_dum_biryani.jpg", "chicken-biryani.jpg"];
  }
  if (/\bbiryani\b/.test(name) || cat === "biryani") {
    return ["hyderabadi_dum_biryani.jpg", "andhra_fry_pulao.jpg", "chicken-biryani.jpg"];
  }

  // Street snacks & Momos/Chinese
  if (/\bsamosa\b/.test(name)) {
    return ["samosa.jpg"];
  }
  if (/\b(punugulu|bajji|pakoda)\b/.test(name)) {
    return ["punugulu_mirchi_bajji_street_food.jpg"];
  }
  if (/\b(kachori|chaat)\b/.test(name) || cat === "samosa & chaat") {
    return ["samosa.jpg"];
  }
  if (/\b(momo|momos|manchurian|noodles|fried rice|schezwan|hakka|spring roll)\b/.test(name) || cat.includes("chinese") || cat.includes("momos")) {
    return ["tandoori_chicken_momos.jpg"];
  }

  // Healthy Bowls & Millet Food
  if (/\b(sangati|mudde)\b/.test(name) && item.dietaryType === "non_veg") {
    return ["butter-chicken.jpg"];
  }
  if (/\b(pongal|ragi|millet|quinoa|khichdi|poha|oats|salad|bowl)\b/.test(name) || cat === "healthy bowls" || cat === "millet food") {
    return ["millet-bowl.jpg", "ragi_dosa_millet_pongal_breakfast.jpg"];
  }

  // Thalis & Full Meals
  if (/\b(thali|meal|meals|bhojanam|dinner for two)\b/.test(name) || cat === "thalis") {
    return ["kakinada_veg_thali.jpg", "royal-thali.jpg"];
  }

  // North Indian Curries, Parathas & Breads
  if (item.dietaryType === "veg") {
    return ["paneer_butter_masala.jpg"];
  }
  return ["butter-chicken.jpg"];
}

const availableFiles = new Set(fs.readdirSync(dishesDir).filter((f) => /\.(jpg|jpeg|png)$/i.test(f)));
const nameCounter = new Map();
const poolCounter = new Map();

const manifest = items.map((item, idx) => {
  const normName = item.name.trim().toLowerCase();
  const seenCount = nameCounter.get(normName) || 0;
  nameCounter.set(normName, seenCount + 1);

  const pool = selectStrictDishPool(item).filter((f) => availableFiles.has(f));
  const safePool = pool.length > 0 ? pool : ["royal-thali.jpg"];

  const poolKey = safePool.join("|");
  const poolOffset = poolCounter.get(poolKey) || 0;
  poolCounter.set(poolKey, poolOffset + 1);

  const baseIndex = (poolOffset + seenCount) % safePool.length;
  const baseFile = safePool[baseIndex];

  return {
    id: item.id,
    name: item.name,
    categoryName: item.categoryName || "",
    baseFile,
    variantIndex: idx,
    plateSlot: (poolOffset + seenCount * 3) % 8,
    cropSlot: (idx + seenCount * 5) % 8,
    toneSlot: (idx * 3 + seenCount * 7) % 8,
    flipX: ((poolOffset + seenCount) % 2) === 1,
  };
});

fs.writeFileSync(manifestOut, JSON.stringify(manifest, null, 2), "utf8");
console.log(`Strict manifest created for ${manifest.length} items -> ${manifestOut}`);
