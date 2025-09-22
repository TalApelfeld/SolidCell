// Frontend React component example
// OrderStatusTracker.tsx

import { useEffect, useState } from "react";

interface OrderStatusUpdate {
  orderId: string;
  status: string;
  step: number;
  totalSteps: number;
  message: string;
  timestamp: string;
}

interface OrderStatusTrackerProps {
  orderId: string;
  onComplete: (order: any) => void;
}

export default function OrderStatusTracker({
  orderId,
  onComplete,
}: OrderStatusTrackerProps) {
  const [status, setStatus] = useState<OrderStatusUpdate | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;

    const eventSource = new EventSource(
      `http://localhost:3001/orders/${orderId}/status/stream`
    );

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === "connected") {
          console.log("Connected to order status stream");
          return;
        }

        setStatus(data);

        // Handle completion
        if (data.status === "fulfilled" || data.status === "cancelled") {
          setTimeout(() => {
            onComplete(data);
          }, 2000);
        }
      } catch (err) {
        console.error("Error parsing SSE data:", err);
      }
    };

    eventSource.onerror = (event) => {
      console.error("SSE connection error:", event);
      setError("Connection lost. Trying to reconnect...");

      // Fallback to polling after SSE fails
      setTimeout(() => {
        startPolling();
      }, 3000);
    };

    const startPolling = async () => {
      const maxAttempts = 20;
      let attempts = 0;

      const poll = async () => {
        try {
          const response = await fetch(
            `http://localhost:3001/orders/${orderId}/status`
          );
          const order = await response.json();

          setStatus({
            orderId: order.id,
            status: order.status.toLowerCase(),
            step: order.status === "FULFILLED" ? 4 : 3,
            totalSteps: 4,
            message: `Order ${order.status.toLowerCase()}`,
            timestamp: new Date().toISOString(),
          });

          if (order.status === "FULFILLED" || order.status === "CANCELLED") {
            onComplete(order);
            return;
          }

          attempts++;
          if (attempts < maxAttempts) {
            setTimeout(poll, 2000);
          }
        } catch (err) {
          console.error("Polling error:", err);
          attempts++;
          if (attempts < maxAttempts) {
            setTimeout(poll, 3000);
          }
        }
      };

      poll();
    };

    return () => {
      eventSource.close();
    };
  }, [orderId, onComplete]);

  if (error) {
    return (
      <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
        {error}
      </div>
    );
  }

  if (!status) {
    return (
      <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded">
        Connecting to order status...
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-lg font-semibold mb-4">Order Status</h3>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 rounded-full h-2.5 mb-4">
        <div
          className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
          style={{ width: `${(status.step / status.totalSteps) * 100}%` }}
        />
      </div>

      {/* Status message */}
      <div className="text-center">
        <p className="text-sm text-gray-600 mb-2">
          Step {status.step} of {status.totalSteps}
        </p>
        <p className="text-lg font-medium text-gray-900">{status.message}</p>
        <p className="text-xs text-gray-500 mt-2">Order ID: {status.orderId}</p>
      </div>

      {/* Status indicator */}
      <div className="mt-4 flex items-center justify-center">
        {status.status === "fulfilled" && (
          <div className="text-green-600 flex items-center">
            <svg
              className="w-5 h-5 mr-2"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            Order Confirmed!
          </div>
        )}
        {status.status === "cancelled" && (
          <div className="text-red-600 flex items-center">
            <svg
              className="w-5 h-5 mr-2"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            Order Cancelled
          </div>
        )}
        {(status.status === "processing" ||
          status.status === "inventory_reserved" ||
          status.status === "payment_processing") && (
          <div className="text-blue-600 flex items-center">
            <svg
              className="animate-spin -ml-1 mr-3 h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Processing...
          </div>
        )}
      </div>
    </div>
  );
}
