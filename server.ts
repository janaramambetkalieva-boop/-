import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { handleBooking, handleChat } from "./api/_lib.js";
import { checkoutStatus, createCheckout } from "./api/_stripe.js";

// Local dev / self-hosted server. On Vercel the same API logic runs
// as serverless functions from the api/ folder instead of this file.

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProduction = process.env.NODE_ENV === "production";

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/chat", async (req, res) => {
    const result = await handleChat(req.body);
    res.status(result.status).json(result.body);
  });

  app.post("/api/bookings", async (req, res) => {
    const result = await handleBooking(req.body);
    res.status(result.status).json(result.body);
  });

  app.post("/api/checkout", async (req, res) => {
    const origin = `${req.protocol}://${req.get("host")}`;
    const result = await createCheckout(req.body, origin);
    res.status(result.status).json(result.body);
  });

  app.get("/api/checkout-status", async (req, res) => {
    const sessionId =
      typeof req.query.session_id === "string" ? req.query.session_id : null;
    const result = await checkoutStatus(sessionId);
    res.status(result.status).json(result.body);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Mehmet Katlanc Barbershop server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
