-- ============================================================================
-- CraveCraft Database Schema Migration 002: Row Level Security (RLS) & Storage
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.owns_restaurant(rest_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.restaurants r
    LEFT JOIN public.restaurant_users ru ON ru.restaurant_id = r.id
    WHERE r.id = rest_id AND (r.owner_id = auth.uid() OR ru.user_id = auth.uid())
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurant_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "Users read own profile or admin reads all" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.is_admin());
CREATE POLICY "Users update own non-privileged profile" ON public.profiles
  FOR UPDATE USING (id = auth.uid() OR public.is_admin());

-- addresses
CREATE POLICY "Users manage own addresses" ON public.addresses
  FOR ALL USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

-- restaurants
CREATE POLICY "Public reads approved restaurants or owner/admin reads" ON public.restaurants
  FOR SELECT USING (is_approved = TRUE OR public.owns_restaurant(id) OR public.is_admin());
CREATE POLICY "Authenticated users register restaurant" ON public.restaurants
  FOR INSERT WITH CHECK (auth.uid() = owner_id OR public.is_admin());
CREATE POLICY "Owners and admin update restaurant" ON public.restaurants
  FOR UPDATE USING (public.owns_restaurant(id) OR public.is_admin());

-- restaurant_users
CREATE POLICY "Owners and admins manage restaurant_users" ON public.restaurant_users
  FOR ALL USING (public.owns_restaurant(restaurant_id) OR public.is_admin());

-- food_categories
CREATE POLICY "Public reads active categories" ON public.food_categories
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admins manage categories" ON public.food_categories
  FOR ALL USING (public.is_admin());

-- food_items
CREATE POLICY "Public reads food items of approved restaurants" ON public.food_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.restaurants r WHERE r.id = restaurant_id AND r.is_approved = TRUE)
    OR public.owns_restaurant(restaurant_id)
    OR public.is_admin()
  );
CREATE POLICY "Restaurant owners manage own food items" ON public.food_items
  FOR ALL USING (public.owns_restaurant(restaurant_id) OR public.is_admin())
  WITH CHECK (public.owns_restaurant(restaurant_id) OR public.is_admin());

-- carts & cart_items
CREATE POLICY "Users manage own cart" ON public.carts
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users manage own cart items" ON public.cart_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid())
  );

-- platform_settings
CREATE POLICY "Public reads platform settings" ON public.platform_settings
  FOR SELECT USING (TRUE);
CREATE POLICY "Admins update platform settings" ON public.platform_settings
  FOR ALL USING (public.is_admin());

-- coupons & offers
CREATE POLICY "Public reads active coupons" ON public.coupons
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admins manage coupons" ON public.coupons
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public reads active offers" ON public.offers
  FOR SELECT USING (is_active = TRUE OR (restaurant_id IS NOT NULL AND public.owns_restaurant(restaurant_id)) OR public.is_admin());
CREATE POLICY "Owners and admins manage offers" ON public.offers
  FOR ALL USING ((restaurant_id IS NOT NULL AND public.owns_restaurant(restaurant_id)) OR public.is_admin());

-- delivery_partners
CREATE POLICY "Delivery partners and admins view delivery partners" ON public.delivery_partners
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Delivery partners register and update self" ON public.delivery_partners
  FOR INSERT WITH CHECK (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Delivery partners and admins update" ON public.delivery_partners
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin());

-- orders & order_items
CREATE POLICY "Relevant parties read orders" ON public.orders
  FOR SELECT USING (
    customer_id = auth.uid()
    OR public.owns_restaurant(restaurant_id)
    OR EXISTS (SELECT 1 FROM public.delivery_partners dp WHERE dp.id = delivery_partner_id AND dp.user_id = auth.uid())
    OR (status = 'ready_for_pickup' AND delivery_partner_id IS NULL AND EXISTS (SELECT 1 FROM public.delivery_partners dp WHERE dp.user_id = auth.uid() AND dp.is_verified = TRUE))
    OR public.is_admin()
  );

CREATE POLICY "Customers create own orders" ON public.orders
  FOR INSERT WITH CHECK (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "Authorized roles update orders" ON public.orders
  FOR UPDATE USING (
    customer_id = auth.uid()
    OR public.owns_restaurant(restaurant_id)
    OR EXISTS (SELECT 1 FROM public.delivery_partners dp WHERE dp.id = delivery_partner_id AND dp.user_id = auth.uid())
    OR public.is_admin()
  );

CREATE POLICY "Relevant parties read order items" ON public.order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders o WHERE o.id = order_id AND (
        o.customer_id = auth.uid()
        OR public.owns_restaurant(o.restaurant_id)
        OR EXISTS (SELECT 1 FROM public.delivery_partners dp WHERE dp.id = o.delivery_partner_id AND dp.user_id = auth.uid())
        OR public.is_admin()
      )
    )
  );

-- payments
CREATE POLICY "Users and admins read own payments" ON public.payments
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

-- delivery_assignments
CREATE POLICY "Partners and admins manage assignments" ON public.delivery_assignments
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.delivery_partners dp WHERE dp.id = delivery_partner_id AND dp.user_id = auth.uid())
    OR public.is_admin()
  );

-- reviews
CREATE POLICY "Public reads reviews" ON public.reviews
  FOR SELECT USING (TRUE);
CREATE POLICY "Authenticated users write reviews" ON public.reviews
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- favorites
CREATE POLICY "Users manage own favorites" ON public.favorites
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- notifications
CREATE POLICY "Users manage own notifications" ON public.notifications
  FOR ALL USING (user_id = auth.uid() OR public.is_admin());

-- ai_conversations & ai_messages
CREATE POLICY "Users manage own AI conversations" ON public.ai_conversations
  FOR ALL USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Users manage own AI messages" ON public.ai_messages
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.ai_conversations c WHERE c.id = conversation_id AND (c.user_id = auth.uid() OR public.is_admin()))
  );

-- complaints
CREATE POLICY "Users read/create own complaints; admins manage all" ON public.complaints
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Users create complaints" ON public.complaints
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admins update complaints" ON public.complaints
  FOR UPDATE USING (public.is_admin());

-- Storage bucket for food images
INSERT INTO storage.buckets (id, name, public)
VALUES ('food-images', 'food-images', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public reads food images" ON storage.objects
  FOR SELECT USING (bucket_id = 'food-images');

CREATE POLICY "Authenticated users upload food images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'food-images' AND auth.role() = 'authenticated');
