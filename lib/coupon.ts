/**
 * Generates a unique coupon code based on the prize format.
 * Format example: MAMA-PROFI-X7B9
 * The [XXXX] placeholder gets replaced with 4 random alphanumeric characters.
 */
export function generateCouponCode(formatoCupon: string): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" // Removed confusing chars: 0,O,1,I
  let code = ""
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return formatoCupon.replace("[XXXX]", code)
}
