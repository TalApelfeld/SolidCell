import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const { JWT_SECRET = "dev", COOKIE_NAME = "appSession" } = process.env;

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies[COOKIE_NAME];
  if (!token) return res.status(401).json({ error: "Unauthenticated" });

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    (req as any).user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
    };
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid session" });
  }
}
