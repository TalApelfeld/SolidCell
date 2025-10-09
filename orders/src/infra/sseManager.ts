// orders/infra/sseManager.ts
import type { Response } from "express";

export interface OrderStatusUpdate {
  orderId: string;
  status:
    | "processing"
    | "inventory_reserved"
    | "payment_processing"
    | "fulfilled"
    | "cancelled";
  step?: number;
  totalSteps?: number;
  message: string;
  timestamp: string;
}

class SSEManager {
  private connections = new Map<string, Response>();

  addConnection(orderId: string, res: Response) {
    // Set SSE headers
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      // "Access-Control-Allow-Origin": "*",
      // "Access-Control-Allow-Headers": "Cache-Control",
      "X-Accel-Buffering": "no",
    });

    // Send initial connection confirmation
    res.write(
      `data: ${JSON.stringify({
        type: "connected",
        orderId,
        timestamp: new Date().toISOString(),
      })}\n\n`
    );

    this.connections.set(orderId, res);
    console.log(`[SSE] Client connected for order ${orderId}`);

    // Handle client disconnect
    res.on("close", () => {
      this.connections.delete(orderId);
      console.log(`[SSE] Client disconnected for order ${orderId}`);
    });
  }

  sendUpdate(orderId: string, update: OrderStatusUpdate) {
    const connection = this.connections.get(orderId);
    if (connection) {
      try {
        connection.write(`data: ${JSON.stringify(update)}\n\n`);
        console.log(`[SSE] Sent update to ${orderId}:`, update.status);
      } catch (error) {
        console.error(`[SSE] Error sending update to ${orderId}:`, error);
        this.connections.delete(orderId);
      }
    }
  }

  removeConnection(orderId: string) {
    const connection = this.connections.get(orderId);
    if (connection) {
      connection.end();
      this.connections.delete(orderId);
    }
  }
}

export const sseManager = new SSEManager();
