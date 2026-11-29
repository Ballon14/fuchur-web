import { NextResponse } from "next/server";
import { getPlans } from "@/lib/plans";

export const dynamic = "force-dynamic";

export async function GET() {
  const plans = await getPlans();
  return NextResponse.json({ plans });
}
