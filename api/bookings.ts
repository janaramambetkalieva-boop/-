import { handleBooking, readJson, toResponse } from "./_lib.js";

export async function POST(request: Request): Promise<Response> {
  return toResponse(handleBooking(await readJson(request)));
}
