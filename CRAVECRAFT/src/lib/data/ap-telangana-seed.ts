import type { DietaryType, FoodItem, Restaurant } from "@/types/domain";
import { calculateDiscountPercent } from "@/lib/pricing/calculator";

const BASE_TS = "2026-01-12T10:00:00.000Z";
const PARTNER_ID = "00000000-0000-4000-8000-000000000004";
const HYD_OWNER_ID = "00000000-0000-4000-8000-000000000002";

const CAT = {
  biryani: { id: "11111111-1111-4111-8111-111111111101", name: "Biryani" },
  north: { id: "11111111-1111-4111-8111-111111111102", name: "North Indian" },
  south: { id: "11111111-1111-4111-8111-111111111103", name: "South Indian" },
  fastfood: { id: "11111111-1111-4111-8111-111111111104", name: "Fast Food & Pizza" },
  healthy: { id: "11111111-1111-4111-8111-111111111105", name: "Healthy Bowls" },
  chinese: { id: "11111111-1111-4111-8111-111111111106", name: "Chinese & Momos" },
  sweets: { id: "11111111-1111-4111-8111-111111111107", name: "Sweets" },
  thalis: { id: "11111111-1111-4111-8111-111111111108", name: "Thalis" },
  millet: { id: "11111111-1111-4111-8111-111111111109", name: "Millet Food" },
  samosa: { id: "11111111-1111-4111-8111-111111111110", name: "Samosa & Chaat" },
  icecream: { id: "11111111-1111-4111-8111-111111111111", name: "Ice Creams" },
  cakes: { id: "11111111-1111-4111-8111-111111111112", name: "Cakes" },
  drinks: { id: "11111111-1111-4111-8111-111111111113", name: "Cool Drinks & Chai" },
} as const;

type CatKey = keyof typeof CAT;

interface HotelSeedSpec {
  num: number; // 23..54 -> 22222222-2222-4222-8222-2222222222NN
  name: string;
  slug: string;
  city: string;
  area: string;
  address: string;
  cuisines: string[];
  description: string;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  deliveryTimeMins: number;
  isVegOnly: boolean;
  lat: number;
  lng: number;
  hydOwner?: boolean;
}

interface DishSeedSpec {
  hotelNum: number;
  cat: CatKey;
  name: string;
  description: string;
  imageUrl: string;
  dietary: DietaryType;
  origPaise: number;
  sellPaise: number;
  ingredients: string[];
  spice: "mild" | "medium" | "spicy";
  calories: number;
  rating: number;
  orders: number;
  trending?: boolean;
  recommended?: boolean;
}

const HOTEL_SPECS: HotelSeedSpec[] = [
  // ============ ANDHRA PRADESH ============
  {
    num: 23,
    name: "Jagadamba Royal Biryani & Fry Piece",
    slug: "jagadamba-royal-biryani-vizag",
    city: "Visakhapatnam",
    area: "Jagadamba Junction",
    address: "14-2-91 Jagadamba Main Road",
    cuisines: ["Biryani", "North Indian", "Sweets"],
    description: "Visakhapatnam favorite famous for Bamboo Chicken Biryani, Raju Gari Kodi Pulao, and ghee sweets.",
    imageUrl: "/images/dishes/chicken-biryani.jpg",
    rating: 4.8,
    reviewCount: 410,
    deliveryTimeMins: 24,
    isVegOnly: false,
    lat: 17.7115,
    lng: 83.2981,
  },
  {
    num: 24,
    name: "MVP Millet & Tiffin Express",
    slug: "mvp-millet-tiffin-express-vizag",
    city: "Visakhapatnam",
    area: "MVP Colony",
    address: "Sector 5, MVP Double Road",
    cuisines: ["South Indian", "Millet Food", "Thalis"],
    description: "Pure veg Vizag tiffin kitchen serving ragi dosa, Andhra meals thali, and filter coffee.",
    imageUrl: "/images/dishes/masala-dosa.jpg",
    rating: 4.7,
    reviewCount: 280,
    deliveryTimeMins: 19,
    isVegOnly: true,
    lat: 17.7418,
    lng: 83.3324,
  },
  {
    num: 25,
    name: "Bezawada Spice & Avakaya Kitchen",
    slug: "bezawada-spice-avakaya-vijayawada",
    city: "Vijayawada",
    area: "MG Road",
    address: "40-5-12 Bandar Road, Labbipet",
    cuisines: ["Biryani", "South Indian", "North Indian"],
    description: "Iconic Vijayawada kitchen famous for boneless chicken pulao, gongura mutton masala, and avakaya meals.",
    imageUrl: "/images/dishes/chicken-biryani.jpg",
    rating: 4.8,
    reviewCount: 520,
    deliveryTimeMins: 23,
    isVegOnly: false,
    lat: 16.5062,
    lng: 80.648,
  },
  {
    num: 26,
    name: "Kanaka Durga Pure Veg Tiffins & Meals",
    slug: "kanaka-durga-veg-vijayawada",
    city: "Vijayawada",
    area: "Benz Circle",
    address: "28 Benz Circle Flyover Service Road",
    cuisines: ["South Indian", "Thalis", "Samosa & Chaat"],
    description: "Vijayawada pure vegetarian dining for crispy pesarattu, punugulu chaat, and banana-leaf meals.",
    imageUrl: "/images/dishes/royal-thali.jpg",
    rating: 4.7,
    reviewCount: 390,
    deliveryTimeMins: 20,
    isVegOnly: true,
    lat: 16.4971,
    lng: 80.6531,
  },
  {
    num: 27,
    name: "Governorpet Sweets & Cold Parlour",
    slug: "governorpet-sweets-vijayawada",
    city: "Vijayawada",
    area: "Governorpet",
    address: "11 Eluru Road, Governorpet",
    cuisines: ["Sweets", "Ice Creams", "Cakes", "Cool Drinks & Chai"],
    description: "Beloved Vijayawada mithai, cakes, Belgian sundaes, and chilled Alphonso mango lassi destination.",
    imageUrl: "/images/dishes/rasmalai.jpg",
    rating: 4.9,
    reviewCount: 310,
    deliveryTimeMins: 18,
    isVegOnly: false,
    lat: 16.5131,
    lng: 80.6311,
  },
  {
    num: 28,
    name: "Sapthagiri Pure Veg Bhavan",
    slug: "sapthagiri-pure-veg-tirupati",
    city: "Tirupati",
    area: "Tirumala Bypass",
    address: "102 Tirumala Bypass Road",
    cuisines: ["South Indian", "Thalis", "Sweets"],
    description: "Devotee-favorite Tirupati pure veg kitchen serving ghee pongal, idli vada, and Andhra temple meals.",
    imageUrl: "/images/dishes/idli-vada.jpg",
    rating: 4.8,
    reviewCount: 610,
    deliveryTimeMins: 18,
    isVegOnly: true,
    lat: 13.6288,
    lng: 79.4192,
  },
  {
    num: 29,
    name: "Rayala Grand Biryani & Kebabs",
    slug: "rayala-grand-biryani-tirupati",
    city: "Tirupati",
    area: "Korlagunta",
    address: "45 AIR Bypass Road, Korlagunta",
    cuisines: ["Biryani", "North Indian", "Cool Drinks & Chai"],
    description: "Tirupati hotspot for smoky dum chicken biryani, pepper tikka bowls, and cold coffee.",
    imageUrl: "/images/dishes/butter-chicken.jpg",
    rating: 4.6,
    reviewCount: 295,
    deliveryTimeMins: 24,
    isVegOnly: false,
    lat: 13.6215,
    lng: 79.4271,
  },
  {
    num: 30,
    name: "Guntur Mirchi & Gongura Darbar",
    slug: "guntur-mirchi-gongura-darbar",
    city: "Guntur",
    area: "Brodipet",
    address: "4th Lane, Brodipet Main Road",
    cuisines: ["Biryani", "South Indian", "Millet Food"],
    description: "Authentic fiery Guntur chilli gongura chicken biryani, karam dosa, and ragi mudde meals.",
    imageUrl: "/images/dishes/chicken-biryani.jpg",
    rating: 4.8,
    reviewCount: 380,
    deliveryTimeMins: 22,
    isVegOnly: false,
    lat: 16.3067,
    lng: 80.4365,
  },
  {
    num: 31,
    name: "Arundelpet Veg & Chaats",
    slug: "arundelpet-veg-chaats-guntur",
    city: "Guntur",
    area: "Arundelpet",
    address: "7th Cross, Arundelpet",
    cuisines: ["Samosa & Chaat", "Millet Food", "Sweets"],
    description: "Evening Guntur street food haven for crispy samosas, healthy millet bowls, and gulab jamun.",
    imageUrl: "/images/dishes/samosa.jpg",
    rating: 4.6,
    reviewCount: 215,
    deliveryTimeMins: 20,
    isVegOnly: true,
    lat: 16.3041,
    lng: 80.4412,
  },
  {
    num: 32,
    name: "Godavari Rose Milk & Ruchulu",
    slug: "godavari-rose-milk-ruchulu-rajahmundry",
    city: "Rajahmundry",
    area: "Danavaipeta",
    address: "22 Main Road, Danavaipeta",
    cuisines: ["Biryani", "Sweets", "Cool Drinks & Chai"],
    description: "Rajahmundry landmark famous for Godavari chicken fry biryani, Atreyapuram sweets & chilled coolers.",
    imageUrl: "/images/dishes/mango-lassi.jpg",
    rating: 4.8,
    reviewCount: 330,
    deliveryTimeMins: 21,
    isVegOnly: false,
    lat: 17.0005,
    lng: 81.804,
  },
  {
    num: 33,
    name: "Kambala Tank Tiffin & Millet Cafe",
    slug: "kambala-tank-tiffin-rajahmundry",
    city: "Rajahmundry",
    area: "Tilak Road",
    address: "9 Tilak Road, Kambala Tank",
    cuisines: ["South Indian", "Millet Food", "Thalis"],
    description: "Pure veg Godavari tiffin cafe offering korra millet idli, ghee pesarattu, and homestyle Andhra thalis.",
    imageUrl: "/images/dishes/millet-bowl.jpg",
    rating: 4.7,
    reviewCount: 195,
    deliveryTimeMins: 19,
    isVegOnly: true,
    lat: 17.0049,
    lng: 81.7892,
  },
  {
    num: 34,
    name: "Kakinada Subbayya Mess & Kaja House",
    slug: "kakinada-subbayya-mess-kaja",
    city: "Kakinada",
    area: "Bhanugudi Junction",
    address: "18 Bhanugudi Junction",
    cuisines: ["Thalis", "Sweets", "Ice Creams"],
    description: "Famous Kakinada vegetarian banana-leaf hospitality paired with khoya sweets and ice creams.",
    imageUrl: "/images/dishes/royal-thali.jpg",
    rating: 4.9,
    reviewCount: 440,
    deliveryTimeMins: 21,
    isVegOnly: true,
    lat: 16.9891,
    lng: 82.2475,
  },
  {
    num: 35,
    name: "Sarpavaram Coastal Biryani & Rolls",
    slug: "sarpavaram-coastal-biryani-kakinada",
    city: "Kakinada",
    area: "Sarpavaram",
    address: "64 ADB Road, Sarpavaram Junction",
    cuisines: ["Biryani", "Chinese & Momos", "Cool Drinks & Chai"],
    description: "Kakinada favorite for spicy fry-piece biryani, wok noodles, steamed momos & cold coffee.",
    imageUrl: "/images/dishes/chicken-biryani.jpg",
    rating: 4.6,
    reviewCount: 225,
    deliveryTimeMins: 24,
    isVegOnly: false,
    lat: 17.0072,
    lng: 82.2408,
  },
  {
    num: 36,
    name: "Nellore Spice & Coastal Kitchen",
    slug: "nellore-spice-coastal-kitchen",
    city: "Nellore",
    area: "Magunta Layout",
    address: "31 Magunta Layout Main Road",
    cuisines: ["Biryani", "North Indian", "South Indian"],
    description: "Authentic Nellore spicy chicken fry biryani, ghee karam idlis & pepper chicken bowls.",
    imageUrl: "/images/dishes/butter-chicken.jpg",
    rating: 4.7,
    reviewCount: 270,
    deliveryTimeMins: 23,
    isVegOnly: false,
    lat: 14.4426,
    lng: 79.9865,
  },
  {
    num: 37,
    name: "Trunk Road Sweets & Tiffin Palace",
    slug: "trunk-road-sweets-tiffin-nellore",
    city: "Nellore",
    area: "Trunk Road",
    address: "12 Gandhi Bomma Center, Trunk Road",
    cuisines: ["South Indian", "Thalis", "Sweets"],
    description: "Pure veg Nellore heritage kitchen for ghee karam dosa, Andhra meals & warm gulab jamun.",
    imageUrl: "/images/dishes/gulab-jamun.jpg",
    rating: 4.6,
    reviewCount: 190,
    deliveryTimeMins: 20,
    isVegOnly: true,
    lat: 14.4494,
    lng: 79.9882,
  },
  {
    num: 38,
    name: "Konda Reddy Fort Spice House",
    slug: "konda-reddy-fort-spice-kurnool",
    city: "Kurnool",
    area: "Nandyal Checkpost",
    address: "55 Nandyal Checkpost Road",
    cuisines: ["Biryani", "Millet Food", "South Indian"],
    description: "Kurnool classic serving Rayalaseema ragi sangati, uggani-karam dosa, and dum biryani.",
    imageUrl: "/images/dishes/chicken-biryani.jpg",
    rating: 4.7,
    reviewCount: 260,
    deliveryTimeMins: 22,
    isVegOnly: false,
    lat: 15.8281,
    lng: 78.0373,
  },
  {
    num: 39,
    name: "Ballari Chowrasta Fast Food & Bakery",
    slug: "ballari-chowrasta-bakery-kurnool",
    city: "Kurnool",
    area: "Ballari Chowrasta",
    address: "19 Bellary Road Circle",
    cuisines: ["Fast Food & Pizza", "Cakes", "Cool Drinks & Chai"],
    description: "Kurnool youth hangout for peri-peri chicken burgers, Margherita pizzas, and Dutch truffle cakes.",
    imageUrl: "/images/dishes/chocolate-cake.jpg",
    rating: 4.5,
    reviewCount: 175,
    deliveryTimeMins: 23,
    isVegOnly: false,
    lat: 15.8211,
    lng: 78.0279,
  },
  {
    num: 40,
    name: "Anantapur Royal Ruchulu",
    slug: "anantapur-royal-ruchulu",
    city: "Anantapur",
    area: "Saptagiri Circle",
    address: "82 Subhash Road, Saptagiri Circle",
    cuisines: ["Biryani", "Millet Food", "South Indian"],
    description: "Anantapur pride serving ragi mudde natu kodi masala, ghee idli vada, and spicy biryani.",
    imageUrl: "/images/dishes/masala-dosa.jpg",
    rating: 4.7,
    reviewCount: 245,
    deliveryTimeMins: 21,
    isVegOnly: false,
    lat: 14.6819,
    lng: 77.6006,
  },
  {
    num: 41,
    name: "Apsara Circle Grand Mess & Thali",
    slug: "apsara-circle-grand-mess-kadapa",
    city: "Kadapa",
    area: "Apsara Circle",
    address: "17 Apsara Circle, Kadapa",
    cuisines: ["Thalis", "Biryani", "Millet Food"],
    description: "Kadapa all-day mess famous for gongura chicken pulao, Andhra banana-leaf meals & foxtail millet upma.",
    imageUrl: "/images/dishes/royal-thali.jpg",
    rating: 4.8,
    reviewCount: 280,
    deliveryTimeMins: 20,
    isVegOnly: false,
    lat: 14.4685,
    lng: 78.8261,
  },
  {
    num: 42,
    name: "Proddatur Khova & Royal Biryani Palace",
    slug: "proddatur-khova-biryani-kadapa",
    city: "Kadapa",
    area: "Proddatur Road",
    address: "29 Proddatur Main Road, Kadapa",
    cuisines: ["Sweets", "Biryani", "Cool Drinks & Chai"],
    description: "Famous Kadapa-Proddatur kitchen known for rich khoya gulab jamun, saffron dum biryani, and mango lassi.",
    imageUrl: "/images/dishes/gulab-jamun.jpg",
    rating: 4.8,
    reviewCount: 255,
    deliveryTimeMins: 21,
    isVegOnly: false,
    lat: 14.4762,
    lng: 78.8091,
  },

  // ============ TELANGANA ============
  {
    num: 43,
    name: "Paradise & Bawarchi Heritage Dum",
    slug: "paradise-bawarchi-heritage-hyderabad",
    city: "Hyderabad",
    area: "Secunderabad",
    address: "110 SD Road, Secunderabad",
    cuisines: ["Biryani", "North Indian", "Sweets"],
    description: "Iconic Hyderabad-Secunderabad heritage kitchen for saffron dum biryani, butter chicken & double ka meetha.",
    imageUrl: "/images/dishes/chicken-biryani.jpg",
    rating: 4.9,
    reviewCount: 920,
    deliveryTimeMins: 25,
    isVegOnly: false,
    lat: 17.4416,
    lng: 78.4872,
    hydOwner: true,
  },
  {
    num: 44,
    name: "Charminar Irani Chai & Bakery",
    slug: "charminar-irani-chai-jubilee-hills",
    city: "Hyderabad",
    area: "Jubilee Hills",
    address: "Road No. 36, Jubilee Hills",
    cuisines: ["Cool Drinks & Chai", "Cakes", "Samosa & Chaat", "Sweets"],
    description: "Hyderabad all-time favorite for Irani masala chai, crispy onion samosas, rasmalai & truffle pastry.",
    imageUrl: "/images/dishes/beverages.jpg",
    rating: 4.8,
    reviewCount: 640,
    deliveryTimeMins: 19,
    isVegOnly: false,
    lat: 17.4319,
    lng: 78.4071,
    hydOwner: true,
  },
  {
    num: 45,
    name: "Gachibowli Millet & Wellness Kitchen",
    slug: "gachibowli-millet-wellness-hyderabad",
    city: "Hyderabad",
    area: "Gachibowli",
    address: "Financial District Main Road, Gachibowli",
    cuisines: ["Millet Food", "Healthy Bowls", "South Indian"],
    description: "IT-corridor healthy kitchen in Hyderabad serving ragi dosa, quinoa millet bowls, and steamed veg dishes.",
    imageUrl: "/images/dishes/millet-bowl.jpg",
    rating: 4.7,
    reviewCount: 415,
    deliveryTimeMins: 21,
    isVegOnly: true,
    lat: 17.4401,
    lng: 78.3489,
    hydOwner: true,
  },
  {
    num: 46,
    name: "Madhapur Telangana Spice Mess",
    slug: "madhapur-telangana-spice-hyderabad",
    city: "Hyderabad",
    area: "Madhapur",
    address: "Image Hospital Road, Madhapur",
    cuisines: ["Thalis", "North Indian", "Ice Creams"],
    description: "Authentic Telangana spicy chicken curry bowls, Maharaja veg thalis, and cold sundaes in HITEC City.",
    imageUrl: "/images/dishes/royal-thali.jpg",
    rating: 4.7,
    reviewCount: 485,
    deliveryTimeMins: 22,
    isVegOnly: false,
    lat: 17.4483,
    lng: 78.3915,
  },
  {
    num: 47,
    name: "Kakatiya Royal Spice & Biryani",
    slug: "kakatiya-royal-spice-warangal",
    city: "Warangal",
    area: "Hanamkonda",
    address: "7-1-245 Hanamkonda Chowrasta",
    cuisines: ["Biryani", "Thalis", "Sweets"],
    description: "Warangal's top-rated kitchen serving Telangana spicy kodi pulao, regional veg thalis, and warm sweets.",
    imageUrl: "/images/dishes/chicken-biryani.jpg",
    rating: 4.8,
    reviewCount: 360,
    deliveryTimeMins: 22,
    isVegOnly: false,
    lat: 18.0072,
    lng: 79.5582,
  },
  {
    num: 48,
    name: "Kazipet Tiffins, Momos & Cafe",
    slug: "kazipet-tiffins-momos-warangal",
    city: "Warangal",
    area: "Kazipet",
    address: "Station Road, Kazipet",
    cuisines: ["South Indian", "Chinese & Momos", "Cool Drinks & Chai"],
    description: "Popular Warangal student & family stop for ghee masala dosa, Schezwan momos, and masala chai.",
    imageUrl: "/images/dishes/masala-dosa.jpg",
    rating: 4.6,
    reviewCount: 240,
    deliveryTimeMins: 20,
    isVegOnly: false,
    lat: 17.9784,
    lng: 79.5112,
  },
  {
    num: 49,
    name: "Indur Telangana Dhaba & Biryani",
    slug: "indur-telangana-dhaba-nizamabad",
    city: "Nizamabad",
    area: "Khaleelwadi",
    address: "18 Khaleelwadi Main Road",
    cuisines: ["Biryani", "North Indian", "Thalis"],
    description: "Nizamabad's iconic family dhaba serving Hyderabadi-Telangana chicken biryani, butter chicken & veg thali.",
    imageUrl: "/images/dishes/butter-chicken.jpg",
    rating: 4.7,
    reviewCount: 280,
    deliveryTimeMins: 23,
    isVegOnly: false,
    lat: 18.6725,
    lng: 78.0941,
  },
  {
    num: 50,
    name: "Subhash Nagar Sweets & Chaat",
    slug: "subhash-nagar-sweets-nizamabad",
    city: "Nizamabad",
    area: "Subhash Nagar",
    address: "5-6-88 Subhash Nagar Road",
    cuisines: ["Samosa & Chaat", "Sweets", "Cool Drinks & Chai"],
    description: "Pure veg Nizamabad destination for hot samosa chaat, saffron rasmalai, and Alphonso mango lassi.",
    imageUrl: "/images/dishes/samosa.jpg",
    rating: 4.6,
    reviewCount: 190,
    deliveryTimeMins: 19,
    isVegOnly: true,
    lat: 18.6789,
    lng: 78.1004,
  },
  {
    num: 51,
    name: "Manair Riverview Spice Kitchen",
    slug: "manair-riverview-karimnagar",
    city: "Karimnagar",
    area: "Tower Circle",
    address: "33 Tower Circle Road, Karimnagar",
    cuisines: ["Biryani", "North Indian", "South Indian"],
    description: "Karimnagar specialty kitchen serving Telangana baghara chicken, crispy ghee dosa & dum biryani.",
    imageUrl: "/images/dishes/chicken-biryani.jpg",
    rating: 4.7,
    reviewCount: 265,
    deliveryTimeMins: 22,
    isVegOnly: false,
    lat: 18.4386,
    lng: 79.1288,
  },
  {
    num: 52,
    name: "Kothirampur Bakery & Ice Creams",
    slug: "kothirampur-bakery-karimnagar",
    city: "Karimnagar",
    area: "Kothirampur",
    address: "9-4-12 Kothirampur Main Road",
    cuisines: ["Cakes", "Ice Creams", "Fast Food & Pizza"],
    description: "Karimnagar dessert & fast-food parlour serving truffle cake slices, Belgian sundaes, and burgers.",
    imageUrl: "/images/dishes/ice-cream.jpg",
    rating: 4.8,
    reviewCount: 210,
    deliveryTimeMins: 20,
    isVegOnly: false,
    lat: 18.4421,
    lng: 79.1394,
  },
  {
    num: 53,
    name: "Lakaram Lake Biryani & Meals",
    slug: "lakaram-lake-biryani-khammam",
    city: "Khammam",
    area: "Wyra Road",
    address: "41 Wyra Road, Near Lakaram Tank",
    cuisines: ["Biryani", "Thalis", "North Indian"],
    description: "Khammam lakeside restaurant serving spicy natu chicken biryani, egg biryani, and Andhra-Telangana thalis.",
    imageUrl: "/images/dishes/chicken-biryani.jpg",
    rating: 4.7,
    reviewCount: 230,
    deliveryTimeMins: 22,
    isVegOnly: false,
    lat: 17.2473,
    lng: 80.1514,
  },
  {
    num: 54,
    name: "Deccan Gateway Hotel & Tiffins",
    slug: "deccan-gateway-nalgonda",
    city: "Nalgonda",
    area: "Clock Tower",
    address: "14 Clock Tower Circle, Nalgonda",
    cuisines: ["South Indian", "Millet Food", "North Indian"],
    description: "Nalgonda highway-favorite hotel offering crispy masala dosa, millet pongal bowls, and chicken tikka meals.",
    imageUrl: "/images/dishes/idli-vada.jpg",
    rating: 4.6,
    reviewCount: 185,
    deliveryTimeMins: 21,
    isVegOnly: false,
    lat: 17.0575,
    lng: 79.2684,
  },
];

const DISH_SPECS: DishSeedSpec[] = [
  // 23: Jagadamba Royal Biryani & Fry Piece (Vizag)
  { hotelNum: 23, cat: "biryani", name: "Vizag Bamboo Chicken Dum Biryani", description: "Smoky bamboo-infused Andhra basmati chicken biryani with mirchi ka salan.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 21900, sellPaise: 15900, ingredients: ["basmati rice", "chicken", "ghee", "mint", "spices"], spice: "spicy", calories: 610, rating: 4.8, orders: 840, trending: true, recommended: true },
  { hotelNum: 23, cat: "north", name: "Andhra Fry-Piece Chicken & Jeera Rice", description: "Crisp roasted spiced chicken fry pieces over fragrant jeera rice.", imageUrl: "/images/dishes/butter-chicken.jpg", dietary: "non_veg", origPaise: 19900, sellPaise: 14500, ingredients: ["chicken", "jeera rice", "curry leaves", "pepper"], spice: "spicy", calories: 550, rating: 4.7, orders: 590, recommended: true },
  { hotelNum: 23, cat: "sweets", name: "Warm Cardamom Gulab Jamun (3 Pcs)", description: "Soft khoya gulab jamuns steeped in warm rose cardamom syrup.", imageUrl: "/images/dishes/gulab-jamun.jpg", dietary: "veg", origPaise: 7900, sellPaise: 5900, ingredients: ["khoya", "cardamom", "sugar syrup"], spice: "mild", calories: 310, rating: 4.8, orders: 420 },

  // 24: MVP Millet & Tiffin Express (Vizag - Veg)
  { hotelNum: 24, cat: "millet", name: "Crispy Ragi Karam Ghee Dosa", description: "Millet ragi batter dosa roasted crisp in desi ghee with ginger chutney.", imageUrl: "/images/dishes/masala-dosa.jpg", dietary: "veg", origPaise: 10900, sellPaise: 7900, ingredients: ["ragi", "ghee", "ginger chutney"], spice: "medium", calories: 330, rating: 4.7, orders: 540, recommended: true },
  { hotelNum: 24, cat: "thalis", name: "Vizag Homestyle Veg Full Meals Thali", description: "Steamed rice, mudda pappu, sambar, bendakaya fry, curd & bobbatlu sweet.", imageUrl: "/images/dishes/royal-thali.jpg", dietary: "veg", origPaise: 16900, sellPaise: 11900, ingredients: ["rice", "toor dal", "sambar", "curd", "bobbatlu"], spice: "medium", calories: 720, rating: 4.8, orders: 620, trending: true, recommended: true },
  { hotelNum: 24, cat: "south", name: "Hot Ghee Idli & Medu Vada Trio", description: "Steamed idlis and crispy medu vada served with peanut & coconut chutneys.", imageUrl: "/images/dishes/idli-vada.jpg", dietary: "veg", origPaise: 8500, sellPaise: 6500, ingredients: ["idli", "urad dal", "coconut chutney"], spice: "mild", calories: 300, rating: 4.6, orders: 480 },

  // 25: Bezawada Spice & Avakaya Kitchen (Vijayawada)
  { hotelNum: 25, cat: "biryani", name: "Vijayawada Boneless Chicken Pulao", description: "Signature Bezawada spicy boneless chicken pulao cooked with cashews & ghee.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 21900, sellPaise: 15900, ingredients: ["boneless chicken", "basmati rice", "cashew", "guntur chilli"], spice: "spicy", calories: 600, rating: 4.9, orders: 960, trending: true, recommended: true },
  { hotelNum: 25, cat: "north", name: "Gongura Chicken Masala & Butter Naan", description: "Tangy sorrel-leaf gongura chicken curry paired with 2 soft butter naans.", imageUrl: "/images/dishes/butter-chicken.jpg", dietary: "non_veg", origPaise: 22900, sellPaise: 16900, ingredients: ["chicken", "gongura leaves", "butter naan", "garlic"], spice: "spicy", calories: 630, rating: 4.8, orders: 710, recommended: true },
  { hotelNum: 25, cat: "drinks", name: "Chilled Mango & Buttermilk Lassi", description: "Refreshing cooling mango lassi crafted to balance fiery Andhra spices.", imageUrl: "/images/dishes/mango-lassi.jpg", dietary: "veg", origPaise: 9900, sellPaise: 7500, ingredients: ["alphonso mango", "curd", "mint"], spice: "mild", calories: 240, rating: 4.7, orders: 450 },

  // 26: Kanaka Durga Pure Veg Tiffins & Meals (Vijayawada - Veg)
  { hotelNum: 26, cat: "south", name: "Vijayawada MLA Pesarattu Upma", description: "Crispy green moong dosa stuffed with ghee jeera upma and allam ginger chutney.", imageUrl: "/images/dishes/masala-dosa.jpg", dietary: "veg", origPaise: 11900, sellPaise: 8900, ingredients: ["green moong", "rava upma", "ginger chutney", "ghee"], spice: "medium", calories: 380, rating: 4.8, orders: 730, recommended: true },
  { hotelNum: 26, cat: "thalis", name: "Andhra Banana-Leaf Veg Deluxe Thali", description: "Avakaya pickle, gongura pachadi, pappu, pulihora, rice, sambar, curd & sweet.", imageUrl: "/images/dishes/royal-thali.jpg", dietary: "veg", origPaise: 18900, sellPaise: 13500, ingredients: ["rice", "avakaya", "pappu", "pulihora", "curd"], spice: "medium", calories: 780, rating: 4.9, orders: 890, trending: true, recommended: true },
  { hotelNum: 26, cat: "samosa", name: "Crispy Onion Samosa & Punugulu Chaat", description: "Hot evening tea-time onion samosas & golden punugulu with spicy tomato chutney.", imageUrl: "/images/dishes/samosa.jpg", dietary: "veg", origPaise: 7500, sellPaise: 5500, ingredients: ["onion", "rice batter", "tomato chutney"], spice: "medium", calories: 310, rating: 4.7, orders: 560 },

  // 27: Governorpet Sweets & Cold Parlour (Vijayawada)
  { hotelNum: 27, cat: "sweets", name: "Saffron Kesar Rasmalai & Kaja Box", description: "Creamy saffron pistachio rasmalai paired with traditional crispy syrup kaja.", imageUrl: "/images/dishes/rasmalai.jpg", dietary: "veg", origPaise: 14900, sellPaise: 10900, ingredients: ["chenna", "saffron", "pistachio", "sugar syrup"], spice: "mild", calories: 410, rating: 4.9, orders: 640, trending: true, recommended: true },
  { hotelNum: 27, cat: "icecream", name: "Belgian Choco & Mango Sundae", description: "Three rich ice cream scoops with chocolate fudge & toasted cashew bits.", imageUrl: "/images/dishes/ice-cream.jpg", dietary: "veg", origPaise: 15900, sellPaise: 11500, ingredients: ["belgian chocolate", "mango scoop", "cashew"], spice: "mild", calories: 370, rating: 4.8, orders: 520, recommended: true },
  { hotelNum: 27, cat: "cakes", name: "Belgian Dark Truffle Pastry Slice", description: "Moist dark chocolate cake layered with silky cocoa ganache.", imageUrl: "/images/dishes/chocolate-cake.jpg", dietary: "egg", origPaise: 16900, sellPaise: 12500, ingredients: ["dark chocolate", "cocoa", "cream"], spice: "mild", calories: 400, rating: 4.8, orders: 480 },

  // 28: Sapthagiri Pure Veg Bhavan (Tirupati - Veg)
  { hotelNum: 28, cat: "south", name: "Tirupati Special Ghee Idli & Vada", description: "Steamed fluffy idlis drizzled with cow ghee & karam podi alongside crisp vada.", imageUrl: "/images/dishes/idli-vada.jpg", dietary: "veg", origPaise: 9500, sellPaise: 6900, ingredients: ["idli", "urad vada", "ghee", "peanut chutney"], spice: "mild", calories: 320, rating: 4.9, orders: 920, trending: true, recommended: true },
  { hotelNum: 28, cat: "thalis", name: "Sapthagiri Temple-Style Veg Meals", description: "Pure satvik Andhra meal with steamed rice, sambar, rasam, dal, curry & laddoo sweet.", imageUrl: "/images/dishes/royal-thali.jpg", dietary: "veg", origPaise: 17900, sellPaise: 12900, ingredients: ["rice", "sambar", "rasam", "toor dal", "boondi sweet"], spice: "mild", calories: 740, rating: 4.8, orders: 810, recommended: true },
  { hotelNum: 28, cat: "south", name: "Tirumala Road Ghee Masala Dosa", description: "Golden crispy masala dosa roasted in pure ghee with roasted chana chutney.", imageUrl: "/images/dishes/masala-dosa.jpg", dietary: "veg", origPaise: 10900, sellPaise: 7900, ingredients: ["rice batter", "potato", "ghee", "sambar"], spice: "mild", calories: 370, rating: 4.8, orders: 760 },

  // 29: Rayala Grand Biryani & Kebabs (Tirupati)
  { hotelNum: 29, cat: "biryani", name: "Tirupati Rayala Spicy Chicken Biryani", description: "Double-spiced basmati chicken dum biryani served with mirchi salan & curd raita.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 20900, sellPaise: 14900, ingredients: ["basmati rice", "chicken", "mint", "guntur chilli"], spice: "spicy", calories: 590, rating: 4.7, orders: 670, recommended: true },
  { hotelNum: 29, cat: "north", name: "Pepper Chicken Tikka & Parotta", description: "Charred black-pepper chicken masala paired with 2 flaky parottas.", imageUrl: "/images/dishes/butter-chicken.jpg", dietary: "non_veg", origPaise: 18900, sellPaise: 13900, ingredients: ["chicken", "black pepper", "parotta", "yogurt"], spice: "spicy", calories: 540, rating: 4.6, orders: 490 },
  { hotelNum: 29, cat: "drinks", name: "Cold Coffee & Ginger Masala Chai", description: "Refreshing chilled chocolate cold coffee paired with brewed masala chai.", imageUrl: "/images/dishes/beverages.jpg", dietary: "veg", origPaise: 11500, sellPaise: 8500, ingredients: ["coffee", "milk", "ginger tea"], spice: "mild", calories: 220, rating: 4.7, orders: 410 },

  // 30: Guntur Mirchi & Gongura Darbar (Guntur)
  { hotelNum: 30, cat: "biryani", name: "Guntur Gongura Chicken Biryani", description: "Fiery Guntur red chillies & tangy gongura leaves tossed with chicken dum biryani.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 20900, sellPaise: 15500, ingredients: ["basmati rice", "chicken", "gongura", "guntur mirchi"], spice: "spicy", calories: 600, rating: 4.9, orders: 790, trending: true, recommended: true },
  { hotelNum: 30, cat: "south", name: "Guntur Mirchi Karam Ghee Dosa", description: "Crispy masala dosa smeared with spicy Guntur red chilli garlic karam & ghee.", imageUrl: "/images/dishes/masala-dosa.jpg", dietary: "veg", origPaise: 10900, sellPaise: 7900, ingredients: ["rice batter", "guntur karam", "ghee", "garlic"], spice: "spicy", calories: 360, rating: 4.8, orders: 640, recommended: true },
  { hotelNum: 30, cat: "millet", name: "Ragi Sangati & Natu Kodi Curry", description: "Traditional Rayalaseema-Guntur finger-millet sangati with spicy country-style chicken.", imageUrl: "/images/dishes/millet-bowl.jpg", dietary: "non_veg", origPaise: 19900, sellPaise: 14500, ingredients: ["ragi millet", "chicken", "garlic", "red chilli"], spice: "spicy", calories: 550, rating: 4.8, orders: 560 },

  // 31: Arundelpet Veg & Chaats (Guntur - Veg)
  { hotelNum: 31, cat: "samosa", name: "Guntur Mirchi Bajji & Aloo Samosa", description: "Hot evening crispy potato samosas & stuffed mirchi bajji with onion lemon masala.", imageUrl: "/images/dishes/samosa.jpg", dietary: "veg", origPaise: 7900, sellPaise: 5900, ingredients: ["potato", "gram flour", "chilli", "onion"], spice: "spicy", calories: 330, rating: 4.7, orders: 610, recommended: true },
  { hotelNum: 31, cat: "millet", name: "Foxtail Millet Lemon & Curd Bowl", description: "Wholesome korra millet comfort meal with roasted peanuts & curd tempering.", imageUrl: "/images/dishes/millet-bowl.jpg", dietary: "veg", origPaise: 12900, sellPaise: 9500, ingredients: ["foxtail millet", "curd", "peanuts", "curry leaves"], spice: "mild", calories: 360, rating: 4.6, orders: 390 },
  { hotelNum: 31, cat: "sweets", name: "Hot Cardamom Gulab Jamun (3 Pcs)", description: "Warm syrup-drenched khoya gulab jamuns.", imageUrl: "/images/dishes/gulab-jamun.jpg", dietary: "veg", origPaise: 7900, sellPaise: 5900, ingredients: ["khoya", "cardamom", "sugar syrup"], spice: "mild", calories: 310, rating: 4.7, orders: 340 },

  // 32: Godavari Rose Milk & Ruchulu (Rajahmundry)
  { hotelNum: 32, cat: "drinks", name: "Rajahmundry Rose Milk & Mango Lassi", description: "Famous chilled Godavari khoya rose milk & thick Alphonso mango lassi.", imageUrl: "/images/dishes/mango-lassi.jpg", dietary: "veg", origPaise: 10900, sellPaise: 7900, ingredients: ["chilled milk", "khoya", "rose syrup", "mango"], spice: "mild", calories: 270, rating: 4.9, orders: 740, trending: true, recommended: true },
  { hotelNum: 32, cat: "biryani", name: "Godavari Chicken Fry-Piece Biryani", description: "Fragrant Konaseema-style dum rice topped with crispy spiced chicken fry.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 20900, sellPaise: 14900, ingredients: ["basmati rice", "chicken fry", "cashew", "ghee"], spice: "spicy", calories: 590, rating: 4.8, orders: 680, recommended: true },
  { hotelNum: 32, cat: "sweets", name: "Kesar Rasmalai & Sweet Halwa Bowl", description: "Rich saffron-pistachio rasmalai chilled to perfection.", imageUrl: "/images/dishes/rasmalai.jpg", dietary: "veg", origPaise: 13900, sellPaise: 9900, ingredients: ["chenna", "saffron", "pistachio"], spice: "mild", calories: 340, rating: 4.8, orders: 470 },

  // 33: Kambala Tank Tiffin & Millet Cafe (Rajahmundry - Veg)
  { hotelNum: 33, cat: "millet", name: "Korra Millet Idli & Karam Vada", description: "Healthy steamed foxtail millet idlis & crisp vada with coconut chutney.", imageUrl: "/images/dishes/idli-vada.jpg", dietary: "veg", origPaise: 9500, sellPaise: 6900, ingredients: ["foxtail millet", "urad dal", "coconut chutney"], spice: "mild", calories: 310, rating: 4.7, orders: 490, recommended: true },
  { hotelNum: 33, cat: "south", name: "Godavari Crisp Ghee Pesarattu", description: "Green moong dosa topped with chopped onions, ginger, and jeera.", imageUrl: "/images/dishes/masala-dosa.jpg", dietary: "veg", origPaise: 10500, sellPaise: 7500, ingredients: ["green moong", "onion", "ginger", "ghee"], spice: "medium", calories: 350, rating: 4.7, orders: 440 },
  { hotelNum: 33, cat: "thalis", name: "Godavari Homestyle Veg Thali", description: "Steamed rice, gutti vankaya, dal, sambar, curd, papad & sweet.", imageUrl: "/images/dishes/royal-thali.jpg", dietary: "veg", origPaise: 16900, sellPaise: 11900, ingredients: ["rice", "brinjal curry", "dal", "curd"], spice: "medium", calories: 700, rating: 4.8, orders: 510 },

  // 34: Kakinada Subbayya Mess & Kaja House (Kakinada - Veg)
  { hotelNum: 34, cat: "thalis", name: "Subbayya Special Banana-Leaf Thali", description: "Legendary Kakinada 12-item vegetarian feast with avakaya, panasa pottu & sweet kaja.", imageUrl: "/images/dishes/royal-thali.jpg", dietary: "veg", origPaise: 21900, sellPaise: 15900, ingredients: ["rice", "panasa curry", "pappu", "avakaya", "kaja"], spice: "medium", calories: 820, rating: 4.9, orders: 910, trending: true, recommended: true },
  { hotelNum: 34, cat: "sweets", name: "Kakinada Famous Madatha Kaja & Rasmalai", description: "Crispy layered sugar-glazed kaja paired with saffron milk rasmalai.", imageUrl: "/images/dishes/rasmalai.jpg", dietary: "veg", origPaise: 12900, sellPaise: 9500, ingredients: ["ghee", "flour", "saffron", "chenna"], spice: "mild", calories: 420, rating: 4.9, orders: 690, recommended: true },
  { hotelNum: 34, cat: "icecream", name: "Belgian Chocolate & Mango Scoop Sundae", description: "Cooling triple scoop ice cream dessert with dark fudge & nuts.", imageUrl: "/images/dishes/ice-cream.jpg", dietary: "veg", origPaise: 14900, sellPaise: 10900, ingredients: ["chocolate ice cream", "mango", "nuts"], spice: "mild", calories: 360, rating: 4.7, orders: 390 },

  // 35: Sarpavaram Coastal Biryani & Rolls (Kakinada)
  { hotelNum: 35, cat: "biryani", name: "Kakinada Coastal Chicken Biryani", description: "Aromatic coastal masala chicken biryani with egg & raita.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 19900, sellPaise: 14500, ingredients: ["basmati rice", "chicken", "egg", "garam masala"], spice: "spicy", calories: 580, rating: 4.7, orders: 560, recommended: true },
  { hotelNum: 35, cat: "chinese", name: "Schezwan Veg Noodles & 6 Momos", description: "Street-style smoky noodles with steamed momos & spicy red chilli dip.", imageUrl: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80", dietary: "veg", origPaise: 16900, sellPaise: 12500, ingredients: ["noodles", "momos", "garlic", "chilli sauce"], spice: "spicy", calories: 520, rating: 4.6, orders: 430 },
  { hotelNum: 35, cat: "drinks", name: "Cold Coffee & Ginger Chai Duo", description: "Creamy iced coffee and steaming masala chai combo.", imageUrl: "/images/dishes/beverages.jpg", dietary: "veg", origPaise: 10900, sellPaise: 7900, ingredients: ["coffee", "milk", "ginger tea"], spice: "mild", calories: 220, rating: 4.7, orders: 350 },

  // 36: Nellore Spice & Coastal Kitchen (Nellore)
  { hotelNum: 36, cat: "biryani", name: "Nellore Nalli & Chicken Spice Biryani", description: "Bold Nellore-spiced dum chicken biryani served with tangy salan.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 20900, sellPaise: 15500, ingredients: ["basmati rice", "chicken", "guntur mirchi", "spices"], spice: "spicy", calories: 590, rating: 4.8, orders: 640, recommended: true },
  { hotelNum: 36, cat: "north", name: "Nellore Pepper Chicken Fry & Roti", description: "Dry-roasted black pepper curry-leaf chicken served with 2 wheat rotis.", imageUrl: "/images/dishes/butter-chicken.jpg", dietary: "non_veg", origPaise: 19900, sellPaise: 14500, ingredients: ["chicken", "black pepper", "curry leaves", "roti"], spice: "spicy", calories: 530, rating: 4.7, orders: 480 },
  { hotelNum: 36, cat: "south", name: "Nellore Ghee Karam Idli Plate", description: "Soft steamed idlis generously coated with ghee & Nellore erra karam podi.", imageUrl: "/images/dishes/idli-vada.jpg", dietary: "veg", origPaise: 8900, sellPaise: 6500, ingredients: ["idli", "ghee", "red chilli podi"], spice: "medium", calories: 310, rating: 4.7, orders: 510 },

  // 37: Trunk Road Sweets & Tiffin Palace (Nellore - Veg)
  { hotelNum: 37, cat: "south", name: "Nellore Erra Karam Masala Dosa", description: "Iconic crispy dosa with spicy Nellore red karam paste & potato masala.", imageUrl: "/images/dishes/masala-dosa.jpg", dietary: "veg", origPaise: 9900, sellPaise: 7500, ingredients: ["rice batter", "karam paste", "potato", "ghee"], spice: "spicy", calories: 360, rating: 4.8, orders: 580, recommended: true },
  { hotelNum: 37, cat: "thalis", name: "Nellore Vegetarian Full Meals Thali", description: "Rice, pappu, vankaya pulusu, sambar, curd & sweet kaja.", imageUrl: "/images/dishes/royal-thali.jpg", dietary: "veg", origPaise: 16900, sellPaise: 11900, ingredients: ["rice", "pappu", "curd", "sambar"], spice: "medium", calories: 720, rating: 4.7, orders: 450 },
  { hotelNum: 37, cat: "sweets", name: "Nellore Malai Khova & Gulab Jamun", description: "Warm caramelized milk khova & syrupy gulab jamuns.", imageUrl: "/images/dishes/gulab-jamun.jpg", dietary: "veg", origPaise: 9900, sellPaise: 7500, ingredients: ["khoya", "ghee", "cardamom"], spice: "mild", calories: 340, rating: 4.8, orders: 390 },

  // 38: Konda Reddy Fort Spice House (Kurnool)
  { hotelNum: 38, cat: "biryani", name: "Kurnool Royal Chicken Dum Biryani", description: "Rich Kurnool-spiced basmati dum biryani with crispy fried onions & raita.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 19900, sellPaise: 14500, ingredients: ["basmati rice", "chicken", "fried onion", "saffron"], spice: "spicy", calories: 580, rating: 4.8, orders: 610, recommended: true },
  { hotelNum: 38, cat: "millet", name: "Kurnool Ragi Sangati & Chicken Curry", description: "Wholesome finger-millet sangati served with Rayalaseema spicy chicken masala.", imageUrl: "/images/dishes/millet-bowl.jpg", dietary: "non_veg", origPaise: 18900, sellPaise: 13900, ingredients: ["ragi millet", "chicken", "ghee", "spices"], spice: "spicy", calories: 540, rating: 4.8, orders: 530 },
  { hotelNum: 38, cat: "south", name: "Kurnool Uggani Dosa & Karam Chutney", description: "Crisp spiced dosa paired with roasted gram-peanut karam chutney.", imageUrl: "/images/dishes/masala-dosa.jpg", dietary: "veg", origPaise: 9500, sellPaise: 6900, ingredients: ["rice batter", "karam chutney", "ghee"], spice: "medium", calories: 340, rating: 4.6, orders: 410 },

  // 39: Ballari Chowrasta Fast Food & Bakery (Kurnool)
  { hotelNum: 39, cat: "fastfood", name: "Kurnool Peri-Peri Chicken Burger", description: "Crispy spiced chicken fillet with cheddar cheese in a toasted brioche bun.", imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80", dietary: "non_veg", origPaise: 15900, sellPaise: 11500, ingredients: ["chicken", "cheese", "peri-peri", "bun"], spice: "spicy", calories: 500, rating: 4.6, orders: 390, recommended: true },
  { hotelNum: 39, cat: "fastfood", name: "Oven Fresh Margherita Cheese Pizza", description: "Hand-tossed mozzarella cheese pizza with herb tomato basil sauce.", imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80", dietary: "veg", origPaise: 18900, sellPaise: 13500, ingredients: ["mozzarella", "tomato basil", "crust"], spice: "mild", calories: 580, rating: 4.5, orders: 340 },
  { hotelNum: 39, cat: "cakes", name: "Belgian Truffle Chocolate Cake Slice", description: "Decadent layered dark chocolate sponge with rich ganache.", imageUrl: "/images/dishes/chocolate-cake.jpg", dietary: "egg", origPaise: 15900, sellPaise: 11900, ingredients: ["dark chocolate", "cocoa", "cream"], spice: "mild", calories: 410, rating: 4.8, orders: 420 },

  // 40: Anantapur Royal Ruchulu (Anantapur)
  { hotelNum: 40, cat: "millet", name: "Anantapur Ragi Mudde & Chicken Curry", description: "Authentic Rayalaseema ragi mudde served with aromatic spicy chicken masala.", imageUrl: "/images/dishes/millet-bowl.jpg", dietary: "non_veg", origPaise: 18900, sellPaise: 13900, ingredients: ["ragi millet", "chicken", "ghee", "garlic"], spice: "spicy", calories: 540, rating: 4.8, orders: 560, recommended: true },
  { hotelNum: 40, cat: "biryani", name: "Anantapur Spiced Chicken Biryani", description: "Aromatic saffron dum chicken biryani served with cool onion raita.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 19900, sellPaise: 14500, ingredients: ["basmati rice", "chicken", "spices"], spice: "spicy", calories: 580, rating: 4.7, orders: 520 },
  { hotelNum: 40, cat: "south", name: "Ghee Karam Idli & Crispy Vada", description: "3 soft idlis & 1 vada with peanut chutney & ghee karam podi.", imageUrl: "/images/dishes/idli-vada.jpg", dietary: "veg", origPaise: 8500, sellPaise: 6500, ingredients: ["idli", "urad dal", "peanut chutney"], spice: "medium", calories: 310, rating: 4.7, orders: 430 },

  // 41: Apsara Circle Grand Mess & Thali (Kadapa)
  { hotelNum: 41, cat: "biryani", name: "Kadapa Gongura Chicken Pulao", description: "Apsara Circle signature spicy chicken pulao cooked with fresh gongura greens.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 19900, sellPaise: 14900, ingredients: ["basmati rice", "chicken", "gongura", "ghee"], spice: "spicy", calories: 590, rating: 4.8, orders: 640, trending: true, recommended: true },
  { hotelNum: 41, cat: "thalis", name: "Apsara Grand Andhra Veg Thali", description: "Pulihora, mudda pappu, sambar, avakaya, gutti vankaya, rice, curd & sweet.", imageUrl: "/images/dishes/royal-thali.jpg", dietary: "veg", origPaise: 16900, sellPaise: 12500, ingredients: ["rice", "pappu", "avakaya", "gutti vankaya", "curd"], spice: "medium", calories: 750, rating: 4.8, orders: 580, recommended: true },
  { hotelNum: 41, cat: "millet", name: "Kadapa Korra Millet Upma Bowl", description: "Nutritious foxtail millet upma tempered with mustard, cashews & ghee.", imageUrl: "/images/dishes/millet-bowl.jpg", dietary: "veg", origPaise: 10900, sellPaise: 7900, ingredients: ["foxtail millet", "cashew", "ghee"], spice: "mild", calories: 350, rating: 4.7, orders: 410 },

  // 42: Proddatur Khova & Royal Biryani Palace (Kadapa)
  { hotelNum: 42, cat: "sweets", name: "Proddatur Palkova & Gulab Jamun Duo", description: "Rich slow-reduced milk palkova sweet paired with warm cardamom gulab jamuns.", imageUrl: "/images/dishes/gulab-jamun.jpg", dietary: "veg", origPaise: 11900, sellPaise: 8900, ingredients: ["milk khoya", "cardamom", "saffron"], spice: "mild", calories: 380, rating: 4.9, orders: 720, trending: true, recommended: true },
  { hotelNum: 42, cat: "biryani", name: "Proddatur Royal Chicken Dum Biryani", description: "Long-grain saffron biryani layered with spiced tender chicken & mint raita.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 20900, sellPaise: 14900, ingredients: ["basmati rice", "chicken", "saffron", "mint"], spice: "spicy", calories: 590, rating: 4.8, orders: 650, recommended: true },
  { hotelNum: 42, cat: "drinks", name: "Chilled Saffron Alphonso Mango Lassi", description: "Thick creamy mango lassi with pistachio & saffron garnish.", imageUrl: "/images/dishes/mango-lassi.jpg", dietary: "veg", origPaise: 9900, sellPaise: 7500, ingredients: ["mango", "curd", "saffron"], spice: "mild", calories: 250, rating: 4.8, orders: 490 },

  // 43: Paradise & Bawarchi Heritage Dum (Hyderabad)
  { hotelNum: 43, cat: "biryani", name: "Hyderabadi Royal Zafrani Chicken Biryani", description: "World-famous Secunderabad dum pukht chicken biryani with double saffron & mirchi ka salan.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 24900, sellPaise: 18500, ingredients: ["basmati rice", "chicken", "saffron", "birista", "mint"], spice: "medium", calories: 620, rating: 4.9, orders: 1850, trending: true, recommended: true },
  { hotelNum: 43, cat: "north", name: "Nizami Butter Chicken & Garlic Naan", description: "Creamy makhani chicken gravy paired with 2 freshly baked butter garlic naans.", imageUrl: "/images/dishes/butter-chicken.jpg", dietary: "non_veg", origPaise: 25900, sellPaise: 18900, ingredients: ["chicken", "butter", "cream", "garlic naan"], spice: "mild", calories: 680, rating: 4.8, orders: 1120, recommended: true },
  { hotelNum: 43, cat: "sweets", name: "Hyderabadi Double Ka Meetha & Jamun", description: "Royal saffron milk bread pudding topped with almonds & warm gulab jamun.", imageUrl: "/images/dishes/gulab-jamun.jpg", dietary: "veg", origPaise: 11900, sellPaise: 8900, ingredients: ["khoya", "saffron milk", "almonds", "cardamom"], spice: "mild", calories: 380, rating: 4.8, orders: 840 },

  // 44: Charminar Irani Chai & Bakery (Hyderabad)
  { hotelNum: 44, cat: "drinks", name: "Irani Dum Chai & Cold Coffee Combo", description: "Rich slow-simmered Hyderabadi Irani chai paired with Belgian cold coffee.", imageUrl: "/images/dishes/beverages.jpg", dietary: "veg", origPaise: 11900, sellPaise: 8900, ingredients: ["khoya tea", "cardamom", "espresso", "milk"], spice: "mild", calories: 240, rating: 4.9, orders: 1210, trending: true, recommended: true },
  { hotelNum: 44, cat: "samosa", name: "Hyderabadi Irani Onion Samosa (4 Pcs)", description: "Crisp triangular patti samosas stuffed with spiced caramelized onions & poha.", imageUrl: "/images/dishes/samosa.jpg", dietary: "veg", origPaise: 8900, sellPaise: 6500, ingredients: ["onion", "poha", "coriander", "spices"], spice: "medium", calories: 320, rating: 4.8, orders: 980, recommended: true },
  { hotelNum: 44, cat: "cakes", name: "Belgian Truffle Dark Chocolate Cake Slice", description: "Bakery fresh dark chocolate truffle slice with velvety cocoa frosting.", imageUrl: "/images/dishes/chocolate-cake.jpg", dietary: "egg", origPaise: 16900, sellPaise: 12500, ingredients: ["dark chocolate", "cocoa", "cream"], spice: "mild", calories: 410, rating: 4.8, orders: 730 },

  // 45: Gachibowli Millet & Wellness Kitchen (Hyderabad - Veg)
  { hotelNum: 45, cat: "millet", name: "High-Protein Millet & Paneer Wellness Bowl", description: "Roasted paneer, foxtail millet, sprouts & mint herb dressing.", imageUrl: "/images/dishes/millet-bowl.jpg", dietary: "veg", origPaise: 17900, sellPaise: 12900, ingredients: ["foxtail millet", "paneer", "sprouts", "olive oil"], spice: "mild", calories: 430, rating: 4.8, orders: 690, trending: true, recommended: true },
  { hotelNum: 45, cat: "south", name: "Ragi Ghee Masala Dosa & Sambar", description: "Crisp finger-millet dosa served with homestyle drumstick sambar & chutney.", imageUrl: "/images/dishes/masala-dosa.jpg", dietary: "veg", origPaise: 11900, sellPaise: 8900, ingredients: ["ragi", "rice batter", "potato", "sambar"], spice: "mild", calories: 340, rating: 4.7, orders: 540, recommended: true },
  { hotelNum: 45, cat: "chinese", name: "Steamed Whole-Wheat Veg Momos (6 Pcs)", description: "Light steamed vegetable dumplings with roasted tomato garlic dip.", imageUrl: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80", dietary: "veg", origPaise: 12900, sellPaise: 9500, ingredients: ["mixed veg", "ginger", "garlic dip"], spice: "medium", calories: 290, rating: 4.6, orders: 460 },

  // 46: Madhapur Telangana Spice Mess (Hyderabad)
  { hotelNum: 46, cat: "north", name: "Telangana Spicy Chicken Fry & Baghara Rice", description: "Madhapur favorite fiery chicken roast paired with fragrant baghara pulao.", imageUrl: "/images/dishes/butter-chicken.jpg", dietary: "non_veg", origPaise: 21900, sellPaise: 15900, ingredients: ["chicken", "baghara rice", "curry leaves", "pepper"], spice: "spicy", calories: 610, rating: 4.8, orders: 780, trending: true, recommended: true },
  { hotelNum: 46, cat: "thalis", name: "Telangana Maharaja Veg Meals Thali", description: "Gutti vankaya, pachi pulusu, dal fry, jeera rice, 2 rotis & sweet.", imageUrl: "/images/dishes/royal-thali.jpg", dietary: "veg", origPaise: 19900, sellPaise: 14500, ingredients: ["rice", "brinjal", "dal", "roti", "sweet"], spice: "medium", calories: 770, rating: 4.7, orders: 620, recommended: true },
  { hotelNum: 46, cat: "icecream", name: "Belgian Choco & Mango Triple Sundae", description: "Chilled triple-scoop Belgian chocolate & mango ice cream sundae.", imageUrl: "/images/dishes/ice-cream.jpg", dietary: "veg", origPaise: 15900, sellPaise: 11500, ingredients: ["chocolate ice cream", "mango", "nuts"], spice: "mild", calories: 380, rating: 4.8, orders: 510 },

  // 47: Kakatiya Royal Spice & Biryani (Warangal)
  { hotelNum: 47, cat: "biryani", name: "Warangal Kodi Pulao & Dum Biryani", description: "Signature Telangana spiced chicken pulao cooked with coriander & mint.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 19900, sellPaise: 14900, ingredients: ["basmati rice", "chicken", "coriander", "ghee"], spice: "spicy", calories: 590, rating: 4.8, orders: 740, trending: true, recommended: true },
  { hotelNum: 47, cat: "thalis", name: "Kakatiya Special Telangana Veg Thali", description: "Pachi pulusu, bendakaya fry, dal, rice, chapati & kesar sweet.", imageUrl: "/images/dishes/royal-thali.jpg", dietary: "veg", origPaise: 17900, sellPaise: 12900, ingredients: ["rice", "pachi pulusu", "dal", "chapati"], spice: "medium", calories: 720, rating: 4.7, orders: 530, recommended: true },
  { hotelNum: 47, cat: "sweets", name: "Saffron Rasmalai & Hot Jamun Plate", description: "Chilled kesar rasmalai & warm khoya gulab jamun combo.", imageUrl: "/images/dishes/rasmalai.jpg", dietary: "veg", origPaise: 12900, sellPaise: 9500, ingredients: ["chenna", "khoya", "saffron"], spice: "mild", calories: 370, rating: 4.8, orders: 420 },

  // 48: Kazipet Tiffins, Momos & Cafe (Warangal)
  { hotelNum: 48, cat: "south", name: "Kazipet Ghee Karam Masala Dosa", description: "Crisp butter-ghee dosa with spiced potato filling & coconut chutney.", imageUrl: "/images/dishes/masala-dosa.jpg", dietary: "veg", origPaise: 9900, sellPaise: 7500, ingredients: ["rice batter", "potato", "ghee", "coconut chutney"], spice: "medium", calories: 350, rating: 4.7, orders: 520, recommended: true },
  { hotelNum: 48, cat: "chinese", name: "Schezwan Chicken Noodles & Momos", description: "Hot wok-tossed Schezwan chicken noodles paired with 4 steamed momos.", imageUrl: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80", dietary: "non_veg", origPaise: 17900, sellPaise: 13500, ingredients: ["noodles", "chicken", "momos", "schezwan sauce"], spice: "spicy", calories: 560, rating: 4.6, orders: 460 },
  { hotelNum: 48, cat: "drinks", name: "Kadak Ginger Chai & Cold Coffee", description: "Hot spiced ginger chai alongside chilled espresso coffee.", imageUrl: "/images/dishes/beverages.jpg", dietary: "veg", origPaise: 9900, sellPaise: 7500, ingredients: ["tea leaves", "ginger", "coffee", "milk"], spice: "mild", calories: 210, rating: 4.7, orders: 390 },

  // 49: Indur Telangana Dhaba & Biryani (Nizamabad)
  { hotelNum: 49, cat: "biryani", name: "Nizamabad Zafrani Chicken Biryani", description: "Aromatic long-grain chicken dum biryani served with mirchi salan & raita.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 19900, sellPaise: 14500, ingredients: ["basmati rice", "chicken", "saffron", "mint"], spice: "spicy", calories: 580, rating: 4.8, orders: 590, recommended: true },
  { hotelNum: 49, cat: "north", name: "Dhaba Butter Chicken & Tandoori Naan", description: "Smoky char-grilled chicken simmered in rich tomato butter gravy with 2 naans.", imageUrl: "/images/dishes/butter-chicken.jpg", dietary: "non_veg", origPaise: 22900, sellPaise: 16900, ingredients: ["chicken", "butter", "tomato", "naan"], spice: "mild", calories: 640, rating: 4.7, orders: 480 },
  { hotelNum: 49, cat: "thalis", name: "Indur Family Veg Maharaja Thali", description: "Paneer curry, dal tadka, jeera rice, 2 butter rotis, raita & sweet.", imageUrl: "/images/dishes/royal-thali.jpg", dietary: "veg", origPaise: 19900, sellPaise: 14500, ingredients: ["paneer", "dal", "jeera rice", "roti"], spice: "medium", calories: 740, rating: 4.7, orders: 410 },

  // 50: Subhash Nagar Sweets & Chaat (Nizamabad - Veg)
  { hotelNum: 50, cat: "samosa", name: "Crispy Aloo Samosa Chaat (2 Pcs)", description: "Flaky hot samosas topped with yogurt, chole, mint & sweet tamarind chutneys.", imageUrl: "/images/dishes/samosa.jpg", dietary: "veg", origPaise: 7900, sellPaise: 5900, ingredients: ["potato", "chole", "curd", "tamarind chutney"], spice: "medium", calories: 330, rating: 4.7, orders: 470, recommended: true },
  { hotelNum: 50, cat: "sweets", name: "Saffron Pistachio Rasmalai (2 Pcs)", description: "Soft cottage cheese patties soaked in chilled saffron cardamom milk.", imageUrl: "/images/dishes/rasmalai.jpg", dietary: "veg", origPaise: 12900, sellPaise: 9500, ingredients: ["chenna", "saffron milk", "pistachio"], spice: "mild", calories: 320, rating: 4.8, orders: 420 },
  { hotelNum: 50, cat: "drinks", name: "Chilled Alphonso Mango Lassi", description: "Thick creamy mango curd lassi garnished with saffron.", imageUrl: "/images/dishes/mango-lassi.jpg", dietary: "veg", origPaise: 9900, sellPaise: 7500, ingredients: ["mango", "curd", "saffron"], spice: "mild", calories: 250, rating: 4.8, orders: 380 },

  // 51: Manair Riverview Spice Kitchen (Karimnagar)
  { hotelNum: 51, cat: "biryani", name: "Karimnagar Baghara & Chicken Biryani", description: "Spiced Telangana chicken masala served alongside fragrant baghara dum rice.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 20900, sellPaise: 15500, ingredients: ["basmati rice", "chicken", "ghee", "garam masala"], spice: "spicy", calories: 590, rating: 4.8, orders: 620, trending: true, recommended: true },
  { hotelNum: 51, cat: "north", name: "Telangana Pepper Chicken & Wheat Roti", description: "Fiery home-style Telangana pepper chicken fry paired with 3 soft rotis.", imageUrl: "/images/dishes/butter-chicken.jpg", dietary: "non_veg", origPaise: 19900, sellPaise: 14500, ingredients: ["chicken", "black pepper", "garlic", "wheat roti"], spice: "spicy", calories: 540, rating: 4.7, orders: 470 },
  { hotelNum: 51, cat: "south", name: "Crispy Ghee Masala Dosa & Chutney", description: "Golden crispy masala dosa with peanut & coconut chutneys.", imageUrl: "/images/dishes/masala-dosa.jpg", dietary: "veg", origPaise: 9900, sellPaise: 7500, ingredients: ["rice batter", "potato", "ghee", "peanut chutney"], spice: "medium", calories: 350, rating: 4.7, orders: 440 },

  // 52: Kothirampur Bakery & Ice Creams (Karimnagar)
  { hotelNum: 52, cat: "cakes", name: "Belgian Dutch Truffle Cake Slice", description: "Velvety layered chocolate sponge with rich ganache frosting.", imageUrl: "/images/dishes/chocolate-cake.jpg", dietary: "egg", origPaise: 16900, sellPaise: 12500, ingredients: ["dark chocolate", "cocoa", "cream"], spice: "mild", calories: 410, rating: 4.8, orders: 490, recommended: true },
  { hotelNum: 52, cat: "icecream", name: "Triple Scoop Choco & Mango Sundae", description: "Three creamy scoops with chocolate fudge & toasted almonds.", imageUrl: "/images/dishes/ice-cream.jpg", dietary: "veg", origPaise: 14900, sellPaise: 10900, ingredients: ["chocolate ice cream", "mango", "almonds"], spice: "mild", calories: 370, rating: 4.8, orders: 450 },
  { hotelNum: 52, cat: "fastfood", name: "Crispy Peri-Peri Chicken Burger", description: "Spiced crispy chicken patty with melted cheese & garlic mayo.", imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80", dietary: "non_veg", origPaise: 15900, sellPaise: 11500, ingredients: ["chicken", "bun", "cheese", "peri-peri"], spice: "spicy", calories: 510, rating: 4.6, orders: 380 },

  // 53: Lakaram Lake Biryani & Meals (Khammam)
  { hotelNum: 53, cat: "biryani", name: "Khammam Natu Chicken Dum Biryani", description: "Bold Khammam-style spiced chicken biryani layered with caramelized onions & raita.", imageUrl: "/images/dishes/chicken-biryani.jpg", dietary: "non_veg", origPaise: 19900, sellPaise: 14900, ingredients: ["basmati rice", "chicken", "guntur chilli", "mint"], spice: "spicy", calories: 590, rating: 4.8, orders: 560, recommended: true },
  { hotelNum: 53, cat: "thalis", name: "Lakaram Andhra-Telangana Veg Thali", description: "Mudda pappu, pachi pulusu, brinjal fry, steamed rice, curd & sweet.", imageUrl: "/images/dishes/royal-thali.jpg", dietary: "veg", origPaise: 17900, sellPaise: 12900, ingredients: ["rice", "dal", "brinjal", "curd"], spice: "medium", calories: 720, rating: 4.7, orders: 440 },
  { hotelNum: 53, cat: "biryani", name: "Khammam Masala Egg Biryani Bowl", description: "Aromatic dum rice layered with two masala-roasted eggs & onion raita.", imageUrl: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80", dietary: "egg", origPaise: 13900, sellPaise: 9900, ingredients: ["basmati rice", "egg", "spices"], spice: "medium", calories: 480, rating: 4.6, orders: 410 },

  // 54: Deccan Gateway Hotel & Tiffins (Nalgonda)
  { hotelNum: 54, cat: "south", name: "Deccan Ghee Idli & Crispy Vada Plate", description: "Soft steamed idlis & crisp vada with spicy tomato-peanut chutneys.", imageUrl: "/images/dishes/idli-vada.jpg", dietary: "veg", origPaise: 8900, sellPaise: 6500, ingredients: ["idli", "urad dal", "ghee", "peanut chutney"], spice: "mild", calories: 310, rating: 4.7, orders: 450, recommended: true },
  { hotelNum: 54, cat: "millet", name: "Healthy Foxtail Millet Pongal Bowl", description: "Warm tempered millet pongal cooked with moong dal, pepper & cashews.", imageUrl: "/images/dishes/millet-bowl.jpg", dietary: "veg", origPaise: 11900, sellPaise: 8500, ingredients: ["foxtail millet", "moong dal", "cashew", "ghee"], spice: "mild", calories: 360, rating: 4.6, orders: 360 },
  { hotelNum: 54, cat: "north", name: "Spicy Chicken Tikka & Jeera Rice Bowl", description: "Char-grilled spiced chicken tikka pieces over aromatic jeera rice.", imageUrl: "/images/dishes/butter-chicken.jpg", dietary: "non_veg", origPaise: 18900, sellPaise: 13900, ingredients: ["chicken", "jeera rice", "spices", "mint chutney"], spice: "spicy", calories: 530, rating: 4.7, orders: 430 },
];

export const AP_TELANGANA_RESTAURANTS: Restaurant[] = HOTEL_SPECS.map((h) => ({
  id: `22222222-2222-4222-8222-2222222222${String(h.num).padStart(2, "0")}`,
  ownerId: h.hydOwner ? HYD_OWNER_ID : PARTNER_ID,
  name: h.name,
  slug: h.slug,
  description: h.description,
  cuisines: h.cuisines,
  address: h.address,
  city: h.city,
  area: h.area,
  phone: `+91 98000 110${String(h.num).padStart(2, "0")}`,
  imageUrl: h.imageUrl,
  bannerUrl: h.imageUrl,
  rating: h.rating,
  reviewCount: h.reviewCount,
  deliveryTimeMins: h.deliveryTimeMins,
  isVegOnly: h.isVegOnly,
  isApproved: true,
  isOpen: true,
  isDemo: false,
  latitude: h.lat,
  longitude: h.lng,
  createdAt: BASE_TS,
  updatedAt: BASE_TS,
}));

const hotelNameByNum = new Map(HOTEL_SPECS.map((h) => [h.num, h.name]));

export const AP_TELANGANA_FOOD_ITEMS: FoodItem[] = DISH_SPECS.map((d, idx) => {
  const dishNum = 76 + idx; // 33333333-...76 through ...171
  const cat = CAT[d.cat];
  const restName = hotelNameByNum.get(d.hotelNum) ?? "CraveCraft Partner";
  const slugBase = `${d.hotelNum}-${d.name}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return {
    id: `33333333-3333-4333-8333-33333333${String(3300 + dishNum).padStart(4, "0")}`,
    restaurantId: `22222222-2222-4222-8222-2222222222${String(d.hotelNum).padStart(2, "0")}`,
    restaurantName: restName,
    categoryId: cat.id,
    categoryName: cat.name,
    name: d.name,
    slug: slugBase,
    description: d.description,
    imageUrl: d.imageUrl,
    dietaryType: d.dietary,
    originalPricePaise: d.origPaise,
    sellingPricePaise: d.sellPaise,
    discountPercent: calculateDiscountPercent(d.origPaise, d.sellPaise),
    taxRateBps: 500,
    ingredients: d.ingredients,
    spiceLevel: d.spice,
    calories: d.calories,
    servings: 1,
    rating: d.rating,
    reviewCount: Math.round(d.orders / 3.5),
    orderCount: d.orders,
    isAvailable: true,
    isTrending: Boolean(d.trending),
    isRecommended: Boolean(d.recommended),
    isDemo: false,
    createdAt: BASE_TS,
    updatedAt: BASE_TS,
  };
});
