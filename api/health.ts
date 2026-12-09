import { dbHealth } from "./_db.js";

export async function GET(): Promise<Response> {
  return Response.json({ status: "ok", db: await dbHealth() });
}
