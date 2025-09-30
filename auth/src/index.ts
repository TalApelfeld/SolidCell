import dotenv from "dotenv";
dotenv.config({
  path: `.env.${process.env.NODE_ENV}`,
});
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { startGoogleAuth, handleGoogleCallback } from "./auth.js";
import { requireAuth } from "./middleware.js";

const app = express();
app.use(express.json());
app.use(cookieParser());

// app.use(
//   cors({
//     origin: process.env.CLIENT_ORIGIN,
//     credentials: true,
//   })
// );

app.get("/health", (req, res) => {
  res
    .status(200)
    .json({ status: "healthy", timestamp: new Date().toISOString() });
});

//// Auth endpoints
app.get("/auth/google", startGoogleAuth);
app.get("/auth/google/callback", handleGoogleCallback);

app.post("/logout", (req, res) => {
  res.clearCookie(process.env.COOKIE_NAME!);
  return res.json({ ok: true });
});

// Who am I (for SPA bootstrapping)
app.get("/me", async (req, res) => {
  const token = req.cookies[process.env.COOKIE_NAME!];
  if (!token) return res.json({ user: null });
  try {
    const payload = (await import("jsonwebtoken")).default.verify(
      token,
      process.env.JWT_SECRET!
    ) as any;
    return res.json({
      user: {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
        picture: payload.picture,
      },
    });
  } catch {
    return res.json({ user: null });
  }
});

// Example protected API
app.get("/api/orders", requireAuth, (req, res) => {
  res.json([{ id: 1, owner: (req as any).user.id, total: 123.45 }]);
});

const port = Number(process.env.PORT ?? 4000);

app.listen(port, "0.0.0.0", () =>
  console.log(`API listening on http://localhost:${port}`)
);
