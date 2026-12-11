import { NextResponse } from "next/server";
import { getCurrentUser, requireUser } from "@/lib/auth/session";
import {
  listNotifications,
  markNotificationsRead,
} from "@/lib/data/order-repo";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ notifications: [] });
  const notifications = await listNotifications(user.id);
  return NextResponse.json({ notifications });
}

export async function PATCH() {
  const { user, error } = await requireUser();
  if (error) return error;
  await markNotificationsRead(user.id);
  const notifications = await listNotifications(user.id);
  return NextResponse.json({ notifications });
}
