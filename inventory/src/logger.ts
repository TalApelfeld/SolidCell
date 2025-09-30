import { createLogger, format, transports } from "winston";

export const logger = createLogger({
  level: "info",
  format: format.combine(format.timestamp(), format.json()),
  defaultMeta: {
    service: "[inventory]",
  },
  transports: [
    // Send logs via HTTP
    new transports.Http({
      host: `${process.env.LOGS_HOST}`,
      port: 6000,
      path: "/logs",
      headers: {
        "Content-Type": "application/json",
      },
    }),

    // Also keep local console for development
    new transports.Console(),
  ],
});
