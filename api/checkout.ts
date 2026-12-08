import { readJson, toResponse } from "./_lib.js";
import { createCheckout } from "./_stripe.js";

export async function POST(request: Request): Promise<Response> {
  const origin = new URL(request.url).origin;
  return toResponse(await createCheckout(await readJson(request), origin));
}
