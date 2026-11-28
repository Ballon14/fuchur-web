import Stripe from "stripe";

export function getStripeClient(): Stripe | null {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey || secretKey.startsWith("sk_test_...") || secretKey.startsWith("sk_live_...")) {
    return null;
  }
  return new Stripe(secretKey);
}
