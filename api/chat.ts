import { handleChat, readJson, toResponse } from "./_lib.js";

export async function POST(request: Request): Promise<Response> {
  return toResponse(await handleChat(await readJson(request)));
}
