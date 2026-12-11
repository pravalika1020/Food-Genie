import fs from "fs";
import path from "path";
import type {
  AIConversation,
  AIMessage,
  Address,
  Cart,
  Complaint,
  Coupon,
  DeliveryAssignment,
  DeliveryPartner,
  Favorite,
  FoodCategory,
  FoodItem,
  NotificationItem,
  Offer,
  Order,
  PricingSettings,
  Profile,
  Restaurant,
  Review,
} from "@/types/domain";
import {
  DEMO_USERS,
  INITIAL_PRICING_SETTINGS,
  SEED_ADDRESSES,
  SEED_CATEGORIES,
  SEED_COMPLAINTS,
  SEED_COUPONS,
  SEED_DELIVERY_ASSIGNMENTS,
  SEED_DELIVERY_PARTNERS,
  SEED_FAVORITES,
  SEED_FOOD_ITEMS,
  SEED_NOTIFICATIONS,
  SEED_OFFERS,
  SEED_ORDERS,
  SEED_RESTAURANTS,
  SEED_REVIEWS,
} from "./seed-data";

export interface DemoUserRecord extends Profile {
  passwordHash: string;
}

export interface DemoDatabase {
  users: DemoUserRecord[];
  addresses: Address[];
  categories: FoodCategory[];
  restaurants: Restaurant[];
  foodItems: FoodItem[];
  carts: Cart[];
  orders: Order[];
  coupons: Coupon[];
  offers: Offer[];
  deliveryPartners: DeliveryPartner[];
  deliveryAssignments: DeliveryAssignment[];
  reviews: Review[];
  favorites: Favorite[];
  notifications: NotificationItem[];
  complaints: Complaint[];
  aiConversations: AIConversation[];
  aiMessages: AIMessage[];
  pricingSettings: PricingSettings;
}

const DB_FILE_PATH = path.join(process.cwd(), ".cravecraft-demo-db.json");

function createInitialDb(): DemoDatabase {
  return {
    users: structuredClone(DEMO_USERS),
    addresses: structuredClone(SEED_ADDRESSES),
    categories: structuredClone(SEED_CATEGORIES),
    restaurants: structuredClone(SEED_RESTAURANTS),
    foodItems: structuredClone(SEED_FOOD_ITEMS),
    carts: [],
    orders: structuredClone(SEED_ORDERS),
    coupons: structuredClone(SEED_COUPONS),
    offers: structuredClone(SEED_OFFERS),
    deliveryPartners: structuredClone(SEED_DELIVERY_PARTNERS),
    deliveryAssignments: structuredClone(SEED_DELIVERY_ASSIGNMENTS),
    reviews: structuredClone(SEED_REVIEWS),
    favorites: structuredClone(SEED_FAVORITES),
    notifications: structuredClone(SEED_NOTIFICATIONS),
    complaints: structuredClone(SEED_COMPLAINTS),
    aiConversations: [],
    aiMessages: [],
    pricingSettings: structuredClone(INITIAL_PRICING_SETTINGS),
  };
}

declare global {
  var __cravecraftDemoDb: DemoDatabase | undefined;
}

export function getDemoDb(): DemoDatabase {
  if (globalThis.__cravecraftDemoDb) {
    return globalThis.__cravecraftDemoDb;
  }

  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const raw = fs.readFileSync(DB_FILE_PATH, "utf-8");
      const parsed = JSON.parse(raw) as DemoDatabase;
      if (parsed && Array.isArray(parsed.restaurants) && Array.isArray(parsed.foodItems)) {
        let migrated = false;
        for (const item of parsed.foodItems) {
          if (!item.imageUrl.startsWith("/images/dishes/unique/") && !item.imageUrl.startsWith("data:")) {
            const uniquePath = path.join(process.cwd(), "public", "images", "dishes", "unique", `${item.id}.jpg`);
            if (fs.existsSync(uniquePath)) {
              item.imageUrl = `/images/dishes/unique/${item.id}.jpg`;
              migrated = true;
            }
          }
        }
        globalThis.__cravecraftDemoDb = parsed;
        if (migrated) {
          persistDemoDb(parsed);
        }
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh seed data if file is corrupt or unreadable
  }

  const initial = createInitialDb();
  globalThis.__cravecraftDemoDb = initial;
  persistDemoDb(initial);
  return initial;
}

export function persistDemoDb(db: DemoDatabase): void {
  globalThis.__cravecraftDemoDb = db;
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // Read-only filesystem environments (e.g., serverless ephemeral edge) stay in memory
  }
}

export function resetDemoDb(): DemoDatabase {
  const initial = createInitialDb();
  persistDemoDb(initial);
  return initial;
}
