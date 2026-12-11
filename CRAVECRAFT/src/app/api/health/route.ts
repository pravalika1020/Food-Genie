import { NextResponse } from "next/server";
import { getPublicConfigStatus } from "@/lib/env";
import { getPricingSettings } from "@/lib/data/catalog-repo";

export async function GET() {
  const pricing = await getPricingSettings();
  return NextResponse.json({
    ok: true,
    config: getPublicConfigStatus(),
    pricing,
  });
}
