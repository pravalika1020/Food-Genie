import { getActiveSmsProvider, isSmsGatewayConfigured } from "@/lib/auth/sms";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function isOpenAIConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export function isRazorpayConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  );
}

export function isGoogleMapsConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);
}

export function getPublicConfigStatus() {
  return {
    supabaseConfigured: isSupabaseConfigured(),
    openAIConfigured: isOpenAIConfigured(),
    razorpayConfigured: isRazorpayConfigured(),
    googleMapsConfigured: isGoogleMapsConfigured(),
    smsGatewayConfigured: isSmsGatewayConfigured(),
    smsProvider: getActiveSmsProvider(),
    mode: isSupabaseConfigured() ? "supabase" : "demo",
  } as const;
}
