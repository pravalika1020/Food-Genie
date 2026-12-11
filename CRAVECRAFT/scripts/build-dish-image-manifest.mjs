import fs from "fs";
import path from "path";

const rootDir = process.cwd();
const dbPath = path.join(rootDir, ".cravecraft-demo-db.json");
const dishesDir = path.join(rootDir, "public", "images", "dishes");
const manifestOut = process.argv[2] || path.join(rootDir, ".dish-image-manifest.json");

const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));
const items = db.foodItems;

function selectPool(item) {
  const text = `${item.name} ${item.categoryName || ""} ${item.description || ""}`.toLowerCase();

  if (/\blassi\b/.test(text)) {
    return ["mango_lassi_1.jpg", "mango_lassi_2.jpg", "mango-lassi.jpg", "beverages.jpg"];
  }
  if (/\b(chai|coffee|tea|soda|juice|buttermilk|milkshake|cooler|drink|falooda)\b/.test(text) || item.categoryName === "Cool Drinks & Chai") {
    return ["beverages.jpg", "mango_lassi_2.jpg", "mango_lassi_1.jpg", "mango-lassi.jpg"];
  }
  if (/\bburger\b/.test(text)) {
    return ["peri_peri_burger_1.jpg", "peri_peri_burger_2.jpg", "margherita_pepper_paneer_pizza.jpg"];
  }
  if (/\bpizza\b/.test(text) || item.categoryName === "Fast Food & Pizza") {
    return ["margherita_pepper_paneer_pizza.jpg", "peri_peri_burger_2.jpg", "peri_peri_burger_1.jpg"];
  }
  if (/\b(momo|momos|manchurian|noodles|fried rice|schezwan|chinese|hakka|spring roll|chilli)\b/.test(text) || /chinese|momos/i.test(item.categoryName || "")) {
    return ["tandoori_chicken_momos.jpg", "punugulu_mirchi_bajji_street_food.jpg", "samosa.jpg"];
  }
  if (/\b(pulao|pulav|fry[\s-]?piece)\b/.test(text)) {
    return ["andhra_fry_pulao.jpg", "hyderabadi_dum_biryani.jpg", "chicken-biryani.jpg"];
  }
  if (/\bbiryani\b/.test(text) || item.categoryName === "Biryani") {
    return ["hyderabadi_dum_biryani.jpg", "andhra_fry_pulao.jpg", "chicken-biryani.jpg"];
  }
  if (/\b(ragi|millet|pongal|khichdi|quinoa|oats|salad|healthy)\b/.test(text) || /millet|healthy/i.test(item.categoryName || "")) {
    return ["ragi_dosa_millet_pongal_breakfast.jpg", "millet-bowl.jpg", "kakinada_veg_thali.jpg"];
  }
  if (/\b(idli|vada|punugulu|bonda|upma|appam|poha)\b/.test(text) || /idli/i.test(item.categoryName || "")) {
    return ["idli-vada.jpg", "ragi_dosa_millet_pongal_breakfast.jpg", "punugulu_mirchi_bajji_street_food.jpg", "andhra_ghee_roast_dosa.jpg"];
  }
  if (/\b(dosa|pesarattu|uttapam|roast)\b/.test(text) || /dosa|south indian/i.test(item.categoryName || "")) {
    return ["andhra_ghee_roast_dosa.jpg", "masala-dosa.jpg", "ragi_dosa_millet_pongal_breakfast.jpg", "idli-vada.jpg"];
  }
  if (/\b(thali|meal|meals|bhojanam)\b/.test(text) || item.categoryName === "Thalis") {
    return ["kakinada_veg_thali.jpg", "royal-thali.jpg"];
  }
  if (/\b(samosa|bajji|chaat|pakoda|kachori|vada pav|cutlet)\b/.test(text) || /samosa|chaat/i.test(item.categoryName || "")) {
    return ["punugulu_mirchi_bajji_street_food.jpg", "samosa.jpg", "tandoori_chicken_momos.jpg"];
  }
  if (/\b(ice cream|sundae|kulfi|gelato|sorbet)\b/.test(text) || item.categoryName === "Ice Creams") {
    return ["ice-cream.jpg", "mango_lassi_2.jpg", "rasmalai.jpg"];
  }
  if (/\b(cake|brownie|pastry|truffle|cheesecake)\b/.test(text) || item.categoryName === "Cakes") {
    return ["chocolate-cake.jpg", "rasmalai.jpg", "gulab-jamun.jpg"];
  }
  if (/\b(gulab jamun|rasmalai|jalebi|kaja|laddu|halwa|sweet|mysore pak|peda|barfi)\b/.test(text) || item.categoryName === "Sweets") {
    return ["rasmalai.jpg", "gulab-jamun.jpg", "chocolate-cake.jpg"];
  }
  if (/\b(paneer|dal|palak|kofta|chole|rajma)\b/.test(text)) {
    return ["paneer_butter_masala.jpg", "royal-thali.jpg", "butter-chicken.jpg"];
  }
  if (/\b(paratha|roti|naan|kulcha|poori|bhatura)\b/.test(text) || /paratha|roti/i.test(item.categoryName || "")) {
    return ["paneer_butter_masala.jpg", "butter-chicken.jpg", "royal-thali.jpg", "kakinada_veg_thali.jpg"];
  }
  return ["butter-chicken.jpg", "paneer_butter_masala.jpg", "royal-thali.jpg"];
}

const availableFiles = new Set(fs.readdirSync(dishesDir).filter((f) => /\.(jpg|jpeg|png)$/i.test(f)));
const nameCounter = new Map();
const poolCounter = new Map();

const manifest = items.map((item, idx) => {
  const normName = item.name.trim().toLowerCase();
  const seenCount = nameCounter.get(normName) || 0;
  nameCounter.set(normName, seenCount + 1);

  const pool = selectPool(item).filter((f) => availableFiles.has(f));
  const safePool = pool.length > 0 ? pool : ["royal-thali.jpg"];

  const poolKey = safePool.join("|");
  const poolOffset = poolCounter.get(poolKey) || 0;
  poolCounter.set(poolKey, poolOffset + 1);

  // If duplicate dish name, force advancing base photo by seenCount; otherwise spread across pool
  const baseIndex = (poolOffset + seenCount) % safePool.length;
  const baseFile = safePool[baseIndex];

  return {
    id: item.id,
    name: item.name,
    baseFile,
    variantIndex: idx,
    cropSlot: (idx + seenCount * 3) % 12,
    toneSlot: (idx * 5 + seenCount * 7) % 12,
    flipX: ((idx + seenCount) % 2) === 1,
  };
});

fs.writeFileSync(manifestOut, JSON.stringify(manifest, null, 2), "utf8");
console.log(`Manifest created for ${manifest.length} items -> ${manifestOut}`);
