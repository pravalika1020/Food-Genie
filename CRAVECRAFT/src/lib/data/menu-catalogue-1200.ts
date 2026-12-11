import type { DietaryType, FoodItem } from "@/types/domain";
import { calculateDiscountPercent } from "@/lib/pricing/calculator";

const BASE_TS = "2026-01-12T10:00:00.000Z";

export const CATALOG_EXTRA_CATEGORIES = [
  {
    id: "11111111-1111-4111-8111-111111111114",
    name: "Dosa & Uttapam",
    slug: "dosa-uttapam",
    description:
      "400 crispy dosa, pesarattu, ragi dosa, neer dosa & uttapam varieties",
    imageUrl: "/images/dishes/masala-dosa.jpg",
    sortOrder: 14,
    isActive: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111115",
    name: "Idli, Vada & Breakfast",
    slug: "idli-vada-breakfast",
    description:
      "400 regional idli, vada, punugulu, bonda, pongal, upma & appam dishes",
    imageUrl: "/images/dishes/idli-vada.jpg",
    sortOrder: 15,
    isActive: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111116",
    name: "Paratha, Roti & Breads",
    slug: "paratha-roti-breads",
    description:
      "400 stuffed parathas, tandoori rotis, naans, kulchas, poori & bhatura",
    imageUrl: "/images/dishes/butter-chicken.jpg",
    sortOrder: 16,
    isActive: true,
  },
];

interface HotelRef {
  id: string;
  name: string;
  city: string;
}

const H: Record<string, HotelRef> = {
  hyd1: { id: "22222222-2222-4222-8222-222222222201", name: "SpiceCraft Kitchen", city: "Hyderabad" },
  hyd2: { id: "22222222-2222-4222-8222-222222222243", name: "Paradise & Bawarchi Heritage Dum", city: "Hyderabad" },
  hyd3: { id: "22222222-2222-4222-8222-222222222245", name: "Gachibowli Millet & Wellness Kitchen", city: "Hyderabad" },
  hyd4: { id: "22222222-2222-4222-8222-222222222246", name: "Madhapur Telangana Spice Mess", city: "Hyderabad" },
  blr1: { id: "22222222-2222-4222-8222-222222222202", name: "GreenBowl Bistro", city: "Bengaluru" },
  che1: { id: "22222222-2222-4222-8222-222222222203", name: "Dosa & Filter Co.", city: "Chennai" },
  mum1: { id: "22222222-2222-4222-8222-222222222204", name: "Urban Crust & Grill", city: "Mumbai" },
  del1: { id: "22222222-2222-4222-8222-222222222205", name: "WokExpress Asia", city: "Delhi NCR" },
  kol1: { id: "22222222-2222-4222-8222-222222222206", name: "Bengal Kathi & Curry", city: "Kolkata" },
  pun1: { id: "22222222-2222-4222-8222-222222222207", name: "Deccan Misal & Thali", city: "Pune" },
  ahm1: { id: "22222222-2222-4222-8222-222222222208", name: "Kathiyawadi Rasoi", city: "Ahmedabad" },
  jai1: { id: "22222222-2222-4222-8222-222222222209", name: "PinkCity Dal Baati", city: "Jaipur" },
  koc1: { id: "22222222-2222-4222-8222-222222222210", name: "Malabar Spice Co.", city: "Kochi" },
  chd1: { id: "22222222-2222-4222-8222-222222222211", name: "Punjabi Tandoor Hub", city: "Chandigarh" },
  lko1: { id: "22222222-2222-4222-8222-222222222212", name: "Awadh Dum Darbar", city: "Lucknow" },
  ind1: { id: "22222222-2222-4222-8222-222222222213", name: "Malwa Poha & Chaat", city: "Indore" },
  bhu1: { id: "22222222-2222-4222-8222-222222222214", name: "Kalinga Spice Kitchen", city: "Bhubaneswar" },
  guw1: { id: "22222222-2222-4222-8222-222222222215", name: "Brahmaputra Momos & Bowls", city: "Guwahati" },
  goa1: { id: "22222222-2222-4222-8222-222222222216", name: "Konkan Shack & Grill", city: "Goa" },
  viz1: { id: "22222222-2222-4222-8222-222222222217", name: "Vizag Coastal Tiffin", city: "Visakhapatnam" },
  viz2: { id: "22222222-2222-4222-8222-222222222224", name: "MVP Millet & Tiffin Express", city: "Visakhapatnam" },
  pat1: { id: "22222222-2222-4222-8222-222222222218", name: "Magadh Litti & Thali", city: "Patna" },
  kad1: { id: "22222222-2222-4222-8222-222222222220", name: "Kadapa Tiffin & Millet House", city: "Kadapa" },
  kad2: { id: "22222222-2222-4222-8222-222222222241", name: "Apsara Circle Grand Mess & Thali", city: "Kadapa" },
  vij1: { id: "22222222-2222-4222-8222-222222222226", name: "Kanaka Durga Pure Veg Tiffins & Meals", city: "Vijayawada" },
  vij2: { id: "22222222-2222-4222-8222-222222222225", name: "Bezawada Spice & Avakaya Kitchen", city: "Vijayawada" },
  tir1: { id: "22222222-2222-4222-8222-222222222228", name: "Sapthagiri Pure Veg Bhavan", city: "Tirupati" },
  gun1: { id: "22222222-2222-4222-8222-222222222230", name: "Guntur Mirchi & Gongura Darbar", city: "Guntur" },
  gun2: { id: "22222222-2222-4222-8222-222222222231", name: "Arundelpet Veg & Chaats", city: "Guntur" },
  rjy1: { id: "22222222-2222-4222-8222-222222222233", name: "Kambala Tank Tiffin & Millet Cafe", city: "Rajahmundry" },
  kak1: { id: "22222222-2222-4222-8222-222222222234", name: "Kakinada Subbayya Mess & Kaja House", city: "Kakinada" },
  nel1: { id: "22222222-2222-4222-8222-222222222237", name: "Trunk Road Sweets & Tiffin Palace", city: "Nellore" },
  kur1: { id: "22222222-2222-4222-8222-222222222238", name: "Konda Reddy Fort Spice House", city: "Kurnool" },
  atp1: { id: "22222222-2222-4222-8222-222222222240", name: "Anantapur Royal Ruchulu", city: "Anantapur" },
  war1: { id: "22222222-2222-4222-8222-222222222248", name: "Kazipet Tiffins, Momos & Cafe", city: "Warangal" },
  niz1: { id: "22222222-2222-4222-8222-222222222249", name: "Indur Telangana Dhaba & Biryani", city: "Nizamabad" },
  kar1: { id: "22222222-2222-4222-8222-222222222251", name: "Manair Riverview Spice Kitchen", city: "Karimnagar" },
  khm1: { id: "22222222-2222-4222-8222-222222222253", name: "Lakaram Lake Biryani & Meals", city: "Khammam" },
  nal1: { id: "22222222-2222-4222-8222-222222222254", name: "Deccan Gateway Hotel & Tiffins", city: "Nalgonda" },
};

interface BaseStyleSpec {
  base: string;
  basePaise: number;
  imageUrl: string;
  hotels: HotelRef[];
  famousCities: string[];
  dietaryOverride?: DietaryType;
}

const DOSA_BASES: BaseStyleSpec[] = [
  { base: "Plain Dosa", basePaise: 6500, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.che1, H.blr1, H.kad1, H.vij1], famousCities: ["Chennai", "Bengaluru", "Kadapa", "Vijayawada", "Hyderabad"] },
  { base: "Masala Dosa", basePaise: 8500, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.blr1, H.che1, H.kad1, H.hyd3, H.mum1], famousCities: ["Bengaluru", "Chennai", "Kadapa", "Hyderabad", "Tirupati", "Mumbai"] },
  { base: "Mysore Masala Dosa", basePaise: 9900, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.blr1, H.che1, H.hyd3], famousCities: ["Bengaluru", "Tirupati", "Hyderabad"] },
  { base: "Onion Dosa", basePaise: 8500, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.vij1, H.gun2, H.kad1, H.hyd3], famousCities: ["Vijayawada", "Guntur", "Kadapa", "Hyderabad"] },
  { base: "Rava Dosa", basePaise: 9500, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.che1, H.blr1, H.hyd3, H.rjy1], famousCities: ["Chennai", "Bengaluru", "Hyderabad", "Rajahmundry"] },
  { base: "Onion Rava Dosa", basePaise: 10500, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.hyd3, H.che1, H.vij1, H.war1], famousCities: ["Hyderabad", "Chennai", "Vijayawada", "Warangal"] },
  { base: "Ghee Roast Dosa", basePaise: 10900, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.kad1, H.che1, H.tir1, H.nel1], famousCities: ["Kadapa", "Chennai", "Tirupati", "Nellore", "Bengaluru"] },
  { base: "Paper Roast Dosa", basePaise: 10500, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.che1, H.tir1, H.blr1], famousCities: ["Chennai", "Tirupati", "Bengaluru"] },
  { base: "Set Dosa", basePaise: 9500, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.blr1, H.atp1, H.kur1], famousCities: ["Bengaluru", "Anantapur", "Kurnool"] },
  { base: "Neer Dosa", basePaise: 9500, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.blr1, H.koc1, H.goa1], famousCities: ["Bengaluru", "Kochi", "Goa"] },
  { base: "Pesarattu", basePaise: 8500, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.vij1, H.viz1, H.rjy1, H.kak1], famousCities: ["Vijayawada", "Visakhapatnam", "Rajahmundry", "Kakinada", "Guntur"] },
  { base: "MLA Pesarattu", basePaise: 9900, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.vij1, H.viz2, H.rjy1, H.kak1], famousCities: ["Vijayawada", "Visakhapatnam", "Rajahmundry", "Kakinada"] },
  { base: "Ragi Dosa", basePaise: 9500, imageUrl: "/images/dishes/millet-bowl.jpg", hotels: [H.kad1, H.viz2, H.kur1, H.atp1], famousCities: ["Kadapa", "Visakhapatnam", "Kurnool", "Anantapur", "Tirupati"] },
  { base: "Wheat Dosa", basePaise: 7900, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.che1, H.nel1, H.nal1], famousCities: ["Chennai", "Nellore", "Nalgonda"] },
  { base: "Millet Dosa", basePaise: 9900, imageUrl: "/images/dishes/millet-bowl.jpg", hotels: [H.hyd3, H.viz2, H.kad1, H.blr1], famousCities: ["Hyderabad", "Visakhapatnam", "Kadapa", "Bengaluru"] },
  { base: "Cheese Dosa", basePaise: 11500, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.mum1, H.pun1, H.ahm1, H.ind1], famousCities: ["Mumbai", "Pune", "Ahmedabad", "Indore"] },
  { base: "Paneer Dosa", basePaise: 11900, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.del1, H.hyd3, H.mum1, H.jai1], famousCities: ["Delhi NCR", "Hyderabad", "Mumbai", "Jaipur"] },
  { base: "Egg Dosa", basePaise: 9900, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.hyd4, H.kad2, H.vij2, H.gun1], famousCities: ["Hyderabad", "Kadapa", "Vijayawada", "Guntur"], dietaryOverride: "egg" },
  { base: "Chicken Keema Dosa", basePaise: 14900, imageUrl: "/images/dishes/masala-dosa.jpg", hotels: [H.hyd1, H.hyd4, H.vij2, H.kol1], famousCities: ["Hyderabad", "Vijayawada", "Kolkata", "Warangal"], dietaryOverride: "non_veg" },
  { base: "Uttapam", basePaise: 8900, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.che1, H.mum1, H.pun1, H.tir1], famousCities: ["Chennai", "Mumbai", "Pune", "Tirupati", "Nagpur"] },
];

const DOSA_MODIFIERS = [
  "Classic",
  "Ghee",
  "Butter",
  "Cheese",
  "Paneer",
  "Onion",
  "Tomato",
  "Capsicum",
  "Mixed Vegetable",
  "Mysore Masala",
  "Spicy",
  "Podi",
  "Schezwan",
  "Corn Cheese",
  "Mushroom",
  "Spinach",
  "Chilli Cheese",
  "Masala",
  "Mini",
  "Family",
];

const BREAKFAST_BASES: BaseStyleSpec[] = [
  { base: "Idli", basePaise: 5900, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.che1, H.kad1, H.tir1, H.vij1], famousCities: ["Chennai", "Kadapa", "Tirupati", "Vijayawada", "Hyderabad"] },
  { base: "Thatte Idli", basePaise: 7900, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.blr1, H.atp1], famousCities: ["Bengaluru", "Anantapur"] },
  { base: "Button Idli", basePaise: 7500, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.blr1, H.che1], famousCities: ["Bengaluru", "Chennai"] },
  { base: "Rava Idli", basePaise: 7900, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.blr1, H.tir1, H.rjy1], famousCities: ["Bengaluru", "Tirupati", "Rajahmundry"] },
  { base: "Kanchipuram Idli", basePaise: 8500, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.che1, H.tir1, H.nel1], famousCities: ["Chennai", "Tirupati", "Nellore"] },
  { base: "Podi Idli", basePaise: 7900, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.kad1, H.gun2, H.che1, H.hyd3], famousCities: ["Kadapa", "Guntur", "Chennai", "Hyderabad", "Nellore"] },
  { base: "Sambar Idli", basePaise: 6900, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.che1, H.tir1, H.nel1, H.vij1], famousCities: ["Chennai", "Tirupati", "Nellore", "Vijayawada"] },
  { base: "Medu Vada", basePaise: 6900, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.blr1, H.che1, H.kad1, H.mum1], famousCities: ["Bengaluru", "Chennai", "Kadapa", "Mumbai"] },
  { base: "Sambar Vada", basePaise: 7500, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.che1, H.tir1, H.nel1], famousCities: ["Chennai", "Tirupati", "Nellore"] },
  { base: "Rasam Vada", basePaise: 7500, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.che1, H.nel1, H.tir1], famousCities: ["Chennai", "Nellore", "Tirupati"] },
  { base: "Mysore Bonda", basePaise: 6900, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.hyd3, H.vij1, H.war1, H.kad1], famousCities: ["Hyderabad", "Vijayawada", "Warangal", "Kadapa", "Guntur"] },
  { base: "Punugulu", basePaise: 6500, imageUrl: "/images/dishes/samosa.jpg", hotels: [H.vij1, H.gun2, H.rjy1, H.viz1], famousCities: ["Vijayawada", "Guntur", "Rajahmundry", "Visakhapatnam", "Kakinada"] },
  { base: "Pongal", basePaise: 8500, imageUrl: "/images/dishes/millet-bowl.jpg", hotels: [H.che1, H.tir1, H.nel1, H.khm1], famousCities: ["Chennai", "Tirupati", "Nellore", "Khammam"] },
  { base: "Ven Pongal", basePaise: 8900, imageUrl: "/images/dishes/millet-bowl.jpg", hotels: [H.che1, H.blr1, H.tir1], famousCities: ["Chennai", "Bengaluru", "Tirupati"] },
  { base: "Rava Pongal", basePaise: 8500, imageUrl: "/images/dishes/millet-bowl.jpg", hotels: [H.blr1, H.che1, H.viz2], famousCities: ["Bengaluru", "Chennai", "Visakhapatnam"] },
  { base: "Upma", basePaise: 6500, imageUrl: "/images/dishes/millet-bowl.jpg", hotels: [H.vij1, H.viz1, H.kad1, H.rjy1], famousCities: ["Vijayawada", "Visakhapatnam", "Kadapa", "Rajahmundry"] },
  { base: "Semiya Upma", basePaise: 6900, imageUrl: "/images/dishes/millet-bowl.jpg", hotels: [H.kad1, H.kur1, H.atp1, H.nal1], famousCities: ["Kadapa", "Kurnool", "Anantapur", "Nalgonda"] },
  { base: "Vegetable Upma", basePaise: 7500, imageUrl: "/images/dishes/millet-bowl.jpg", hotels: [H.viz2, H.hyd3, H.pun1], famousCities: ["Visakhapatnam", "Hyderabad", "Pune"] },
  { base: "Appam", basePaise: 9500, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.koc1, H.che1], famousCities: ["Kochi", "Chennai"] },
  { base: "Idiyappam", basePaise: 9500, imageUrl: "/images/dishes/idli-vada.jpg", hotels: [H.koc1, H.che1], famousCities: ["Kochi", "Chennai"] },
];

const BREAKFAST_MODIFIERS = [
  "Classic",
  "Ghee",
  "Butter",
  "Karam Podi",
  "Sambar",
  "Coconut Chutney",
  "Peanut Chutney",
  "Tomato Chutney",
  "Mixed Chutney",
  "Cheese",
  "Paneer",
  "Vegetable",
  "Masala",
  "Mini",
  "Special",
  "Spicy",
  "Pepper",
  "Cashew",
  "Curry Leaf",
  "Family",
];

const BREAD_BASES: BaseStyleSpec[] = [
  { base: "Aloo Paratha", basePaise: 7900, imageUrl: "/images/dishes/royal-thali.jpg", hotels: [H.del1, H.chd1, H.lko1, H.pat1], famousCities: ["Delhi NCR", "Chandigarh", "Lucknow", "Patna", "Indore"] },
  { base: "Gobi Paratha", basePaise: 8500, imageUrl: "/images/dishes/royal-thali.jpg", hotels: [H.chd1, H.del1, H.jai1], famousCities: ["Chandigarh", "Delhi NCR", "Jaipur"] },
  { base: "Paneer Paratha", basePaise: 9900, imageUrl: "/images/dishes/butter-chicken.jpg", hotels: [H.del1, H.chd1, H.hyd1, H.ind1], famousCities: ["Delhi NCR", "Chandigarh", "Hyderabad", "Indore"] },
  { base: "Onion Paratha", basePaise: 7900, imageUrl: "/images/dishes/royal-thali.jpg", hotels: [H.del1, H.jai1, H.pat1], famousCities: ["Delhi NCR", "Jaipur", "Patna"] },
  { base: "Mooli Paratha", basePaise: 7900, imageUrl: "/images/dishes/royal-thali.jpg", hotels: [H.chd1, H.del1, H.lko1], famousCities: ["Chandigarh", "Delhi NCR", "Lucknow"] },
  { base: "Methi Paratha", basePaise: 8500, imageUrl: "/images/dishes/royal-thali.jpg", hotels: [H.ahm1, H.pun1, H.ind1], famousCities: ["Ahmedabad", "Pune", "Indore"] },
  { base: "Lachha Paratha", basePaise: 7900, imageUrl: "/images/dishes/butter-chicken.jpg", hotels: [H.hyd1, H.del1, H.kol1, H.lko1], famousCities: ["Hyderabad", "Delhi NCR", "Kolkata", "Lucknow"] },
  { base: "Ajwain Paratha", basePaise: 7500, imageUrl: "/images/dishes/royal-thali.jpg", hotels: [H.jai1, H.ahm1, H.pun1], famousCities: ["Jaipur", "Ahmedabad", "Pune"] },
  { base: "Missi Roti", basePaise: 6500, imageUrl: "/images/dishes/royal-thali.jpg", hotels: [H.jai1, H.chd1, H.del1], famousCities: ["Jaipur", "Chandigarh", "Delhi NCR"] },
  { base: "Tandoori Roti", basePaise: 4900, imageUrl: "/images/dishes/butter-chicken.jpg", hotels: [H.del1, H.chd1, H.hyd2, H.niz1], famousCities: ["Delhi NCR", "Chandigarh", "Hyderabad", "Nizamabad", "Karimnagar"] },
  { base: "Butter Roti", basePaise: 5500, imageUrl: "/images/dishes/butter-chicken.jpg", hotels: [H.del1, H.hyd1, H.kar1, H.bhu1], famousCities: ["Delhi NCR", "Hyderabad", "Karimnagar", "Bhubaneswar"] },
  { base: "Rumali Roti", basePaise: 6500, imageUrl: "/images/dishes/butter-chicken.jpg", hotels: [H.hyd2, H.lko1, H.kol1, H.guw1], famousCities: ["Hyderabad", "Lucknow", "Kolkata", "Guwahati"] },
  { base: "Plain Naan", basePaise: 5900, imageUrl: "/images/dishes/butter-chicken.jpg", hotels: [H.del1, H.kol1, H.hyd1, H.bhu1], famousCities: ["Delhi NCR", "Kolkata", "Hyderabad", "Bhubaneswar"] },
  { base: "Butter Naan", basePaise: 6900, imageUrl: "/images/dishes/butter-chicken.jpg", hotels: [H.hyd2, H.del1, H.mum1, H.chd1], famousCities: ["Hyderabad", "Delhi NCR", "Mumbai", "Chandigarh", "Vijayawada"] },
  { base: "Garlic Naan", basePaise: 7900, imageUrl: "/images/dishes/butter-chicken.jpg", hotels: [H.hyd2, H.del1, H.mum1, H.pun1], famousCities: ["Hyderabad", "Delhi NCR", "Mumbai", "Pune"] },
  { base: "Cheese Naan", basePaise: 9900, imageUrl: "/images/dishes/butter-chicken.jpg", hotels: [H.mum1, H.pun1, H.hyd1, H.del1], famousCities: ["Mumbai", "Pune", "Hyderabad", "Delhi NCR"] },
  { base: "Kulcha", basePaise: 7500, imageUrl: "/images/dishes/royal-thali.jpg", hotels: [H.chd1, H.del1, H.jai1, H.ind1], famousCities: ["Chandigarh", "Delhi NCR", "Jaipur", "Indore"] },
  { base: "Amritsari Kulcha", basePaise: 9900, imageUrl: "/images/dishes/royal-thali.jpg", hotels: [H.chd1, H.del1, H.lko1], famousCities: ["Chandigarh", "Delhi NCR", "Lucknow"] },
  { base: "Poori", basePaise: 6900, imageUrl: "/images/dishes/royal-thali.jpg", hotels: [H.ahm1, H.mum1, H.pun1, H.vij1], famousCities: ["Ahmedabad", "Mumbai", "Pune", "Vijayawada", "Bhubaneswar"] },
  { base: "Bhatura", basePaise: 8500, imageUrl: "/images/dishes/royal-thali.jpg", hotels: [H.del1, H.chd1, H.ind1, H.jai1], famousCities: ["Delhi NCR", "Chandigarh", "Indore", "Jaipur"] },
];

const BREAD_MODIFIERS = [
  "Classic",
  "Butter",
  "Ghee",
  "Cheese",
  "Paneer",
  "Onion",
  "Garlic",
  "Chilli",
  "Mint",
  "Methi",
  "Aloo",
  "Mixed Vegetable",
  "Masala",
  "Stuffed",
  "Tandoori",
  "Whole Wheat",
  "Mini",
  "Family",
  "Amritsari",
  "Spicy",
];

function inferDietary(name: string, override?: DietaryType): DietaryType {
  if (override) return override;
  const lower = name.toLowerCase();
  if (lower.includes("chicken keema")) return "non_veg";
  if (lower.includes("egg ")) return "egg";
  return "veg";
}

function inferSpice(mod: string): "mild" | "medium" | "spicy" {
  if (/spicy|chilli|schezwan|karam podi|podi|pepper|masala/i.test(mod)) {
    return "spicy";
  }
  if (/classic|butter|ghee|cheese|mini|coconut|whole wheat/i.test(mod)) {
    return "mild";
  }
  return "medium";
}

function buildSectionItems(params: {
  startNumber: number;
  categoryId: string;
  categoryName: string;
  bases: BaseStyleSpec[];
  modifiers: string[];
}): FoodItem[] {
  const result: FoodItem[] = [];
  let seq = params.startNumber;

  for (let bIdx = 0; bIdx < params.bases.length; bIdx++) {
    const spec = params.bases[bIdx];
    for (let mIdx = 0; mIdx < params.modifiers.length; mIdx++) {
      const mod = params.modifiers[mIdx];
      const code = `FD${String(seq).padStart(4, "0")}`;
      const name = `${mod} ${spec.base}`;
      const hotel = spec.hotels[(bIdx + mIdx) % spec.hotels.length];

      const modifierSurcharge =
        mod === "Family"
          ? 6000
          : mod === "Mini"
          ? -1500
          : /Cheese|Paneer|Amritsari|Stuffed|Cashew|Special/i.test(mod)
          ? 2500
          : /Ghee|Butter|Tandoori|Mysore|Schezwan/i.test(mod)
          ? 1500
          : 500;

      const sellPaise = Math.max(4500, spec.basePaise + modifierSurcharge);
      const origPaise = Math.round((sellPaise * 1.28) / 100) * 100 + 900;
      const numId = String(seq).padStart(12, "0");

      result.push({
        id: `fd000000-0000-4000-8000-${numId}`,
        restaurantId: hotel.id,
        restaurantName: hotel.name,
        categoryId: params.categoryId,
        categoryName: params.categoryName,
        name,
        slug: `${code.toLowerCase()}-${name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")}`,
        description: `${name} (${code}) prepared fresh in ${hotel.city} — signature ${spec.base.toLowerCase()} specialty from ${hotel.name}.`,
        imageUrl: spec.imageUrl,
        dietaryType: inferDietary(name, spec.dietaryOverride),
        originalPricePaise: origPaise,
        sellingPricePaise: sellPaise,
        discountPercent: calculateDiscountPercent(origPaise, sellPaise),
        taxRateBps: 500,
        ingredients: [spec.base.toLowerCase(), mod.toLowerCase(), hotel.city.toLowerCase()],
        spiceLevel: inferSpice(mod),
        calories: 280 + ((bIdx * 17 + mIdx * 13) % 240),
        servings: mod === "Family" ? 3 : 1,
        rating: Number((4.4 + ((seq % 5) * 0.1)).toFixed(1)),
        reviewCount: 40 + (seq % 120),
        orderCount: 150 + (seq % 450),
        isAvailable: true,
        isTrending: mIdx < 2,
        isRecommended: mIdx === 0 || mIdx === 1 || mIdx === 10,
        isDemo: true,
        catalogCode: code,
        isCatalogVariant: true,
        famousCities: spec.famousCities,
        createdAt: BASE_TS,
        updatedAt: BASE_TS,
      });

      seq += 1;
    }
  }

  return result;
}

export const CATALOG_1200_ITEMS: FoodItem[] = [
  ...buildSectionItems({
    startNumber: 1,
    categoryId: CATALOG_EXTRA_CATEGORIES[0].id,
    categoryName: CATALOG_EXTRA_CATEGORIES[0].name,
    bases: DOSA_BASES,
    modifiers: DOSA_MODIFIERS,
  }),
  ...buildSectionItems({
    startNumber: 401,
    categoryId: CATALOG_EXTRA_CATEGORIES[1].id,
    categoryName: CATALOG_EXTRA_CATEGORIES[1].name,
    bases: BREAKFAST_BASES,
    modifiers: BREAKFAST_MODIFIERS,
  }),
  ...buildSectionItems({
    startNumber: 801,
    categoryId: CATALOG_EXTRA_CATEGORIES[2].id,
    categoryName: CATALOG_EXTRA_CATEGORIES[2].name,
    bases: BREAD_BASES,
    modifiers: BREAD_MODIFIERS,
  }),
];
