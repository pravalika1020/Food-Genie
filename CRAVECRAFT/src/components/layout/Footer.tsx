import Link from "next/link";
import { CraveCraftLogo } from "@/components/brand/CraveCraftLogo";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-[#102A56] text-white pb-20 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <CraveCraftLogo light />
            <p className="text-sm text-blue-100 leading-relaxed">
              Good Food. Great Prices. Zero Hassle. Free delivery on orders ₹99+
              across Pan-India partner kitchens.
            </p>
            <p className="text-xs font-semibold text-emerald-400">
              Crave More. Spend Less. Order Smart.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-blue-200">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-blue-100">
              <li>
                <Link href="/restaurants" className="hover:text-white">
                  All Restaurants
                </Link>
              </li>
              <li>
                <Link href="/search?maxPrice=99" className="hover:text-white">
                  Meals Under ₹99
                </Link>
              </li>
              <li>
                <Link href="/offers" className="hover:text-white">
                  Offers & Coupons
                </Link>
              </li>
              <li>
                <Link href="/ai" className="hover:text-white">
                  CraveAI Assistant
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-blue-200">
              Customer Care
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-blue-100">
              <li>
                <Link href="/orders" className="hover:text-white">
                  Track & Order History
                </Link>
              </li>
              <li>
                <Link href="/favorites" className="hover:text-white">
                  Saved Favorites
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-white">
                  Profile & Addresses
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white">
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-blue-200">
              Partner Portals
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-blue-100">
              <li>
                <Link href="/restaurant-dashboard" className="hover:text-white">
                  Restaurant Partner Dashboard
                </Link>
              </li>
              <li>
                <Link href="/delivery-dashboard" className="hover:text-white">
                  Delivery Partner Dashboard
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white">
                  Admin Control Panel
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-blue-900 pt-6 text-xs text-blue-200 sm:flex-row">
          <p>
            © {new Date().getFullYear()} CraveCraft. AI-Powered Food Ordering
            Across India.
          </p>
          <p>Transparent Pricing: ₹0 Delivery at ₹99+ • Pan-India Delivery</p>
        </div>
      </div>
    </footer>
  );
}
