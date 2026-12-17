type ClipboardWriter = { writeText(value: string): Promise<void> };

export async function copyCouponCode(code: string, clipboard?: ClipboardWriter) {
  try {
    if (!clipboard) return false;
    await clipboard.writeText(code);
    return true;
  } catch {
    return false;
  }
}
