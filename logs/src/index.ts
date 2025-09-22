import express from "express";
import fs from "fs";
import type { Request, Response } from "express";
import { createLogger, format, transports } from "winston";
import type { UUID } from "crypto";

type Log = {
  level: string;
  message: string;
  timestamp: Date;
  service: string;
  userId: string;
  msgID: UUID;
};

const app = express();
app.use(express.json());

const logger = createLogger({
  format: format.combine(format.timestamp(), format.json()),
  transports: [new transports.File({ filename: "app.log" })],
});

// logger.info("User logged in", { userId: 123, ip: "192.168.1.1" });
// logger.error("test ERROR", { test: "hello test field", numbarTest: 1234 });

app.post("/logs", (req: Request<{}, any, Log>, res: Response) => {
  const { level, message, timestamp, service, userId } = req.body;

  logger.info(`[logs]`, req.body);
});

app.get("/health", (req, res) => {
  res
    .status(200)
    .json({ status: "healthy", timestamp: new Date().toISOString() });
});

app.listen(6000, () => {
  console.log("server started on 6000");
});
