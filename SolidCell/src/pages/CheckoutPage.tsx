import { useEffect, useState } from "react";
import { Check, Package } from "lucide-react";
import {
  CheckoutData,
  CheckoutForm,
} from "../components/checkout/CheckoutForm";
import { useCart } from "../hooks/useCart";
import { CartItem } from "../types";
import useAuth from "../hooks/useAuth";

interface IOrderStatus {
  status:
    | "checkout"
    | "processing"
    | "inventory_reserved"
    | "fulfilled"
    | "cancelled";
}

export const CheckoutPage = () => {
  const [orderId, setOrderId] = useState<string | null>(null);
  const { items, getTotalPrice, clearCart } = useCart();
  const [step, setStep] = useState<IOrderStatus>({ status: "checkout" });

  const { user } = useAuth();

  const totalPrice = getTotalPrice();
  const vatAmount = totalPrice * 0.17;
  const subtotal = totalPrice - vatAmount;

  function getNewArrayWithSpecificFields() {
    const result = items.map(
      ({ product: { sku }, quantity: qty }: CartItem) => ({
        sku,
        qty,
      })
    );
    return result;
  }

  useEffect(() => {
    if (!orderId) return;

    const eventSource = new EventSource(
      `http://localhost:8000/orders/orders/${orderId}/status/stream`
    );

    eventSource.onopen = (ev: Event) => {
      console.log("connection established with sse");
    };

    eventSource.onmessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        console.log(data.status, data.message);

        if (data.type === "connected") {
          console.log("Connected to order status stream");
          return;
        }

        setStep({ status: data.status });

        // ✅ Close connection on final states
        if (data.status === "fulfilled" || data.status === "cancelled") {
          eventSource.close();
        }
      } catch (err) {
        console.error("Error parsing SSE data:", err);
      }
    };

    eventSource.onerror = (event) => {
      console.error("SSE connection error:", event);
      // setError("Connection lost. Trying to reconnect...");

      // Fallback to polling after SSE fails
      // setTimeout(() => {
      //   startPolling();
      // }, 3000);
    };

    return () => {
      eventSource.close(); // Must close connection!
    };
  }, [orderId]);

  async function handleCheckoutComplete(data: CheckoutData) {
    const formData = data;
    console.log(data);
    // In real implementation, this would process payment

    // const newOrderNumber = `ORD-${Date.now().toString().slice(-6)}`;
    // setOrderNumber(newOrderNumber);
    try {
      const items = getNewArrayWithSpecificFields();
      const res = await fetch("http://localhost:8000/orders/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ customerId: user?.id, items, formData }),
      });
      const data = await res.json();

      setOrderId(data.orderId);
      console.log(data);
    } catch (error) {
      console.log("error in the catch block");
      console.log(error);
    }

    clearCart();
  }

  if (items.length === 0 && step.status === "checkout") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Package className="w-16 h-16 text-gray-400 mx-auto" />
          <h2 className="text-2xl font-bold text-gray-900">העגלה ריקה</h2>
          <p className="text-gray-600">הוסף מוצרים כדי להמשיך לתשלום</p>
          <a
            href="/"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            חזרה לחנות
          </a>
        </div>
      </div>
    );
  }

  if (step.status === "processing") {
    return (
      <div className="min-h-screen flex items-center justify-center ">
        <h1 className="animate-bounce border-[1px] border-black p-6 rounded-2xl">
          processing......
        </h1>
      </div>
    );
  }
  if (step.status === "inventory_reserved") {
    return (
      <div className="min-h-screen flex items-center justify-center ">
        <h1 className="animate-bounce border-[1px] border-black p-6 rounded-2xl">
          reserving inventory......
        </h1>
      </div>
    );
  }

  if (step.status === "fulfilled") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md mx-4 text-center space-y-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <Check className="w-8 h-8 text-green-600" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-gray-900">ההזמנה התקבלה!</h2>
            ``
            <p className="text-gray-600">מספר הזמנה: {orderId}</p>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg text-right space-y-2">
            <p className="text-sm text-blue-800">✓ נשלח אישור למייל</p>
            <p className="text-sm text-blue-800">✓ נתחיל הכנת המשלוח</p>
            <p className="text-sm text-blue-800">✓ יגיע תוך 1-3 ימי עסקים</p>
          </div>

          <button
            onClick={() => (window.location.href = "/")}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-colors"
          >
            חזרה לחנות
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                סיכום הזמנה
              </h3>

              <div className="space-y-4 mb-6">
                {items.map((item) => {
                  const displayPrice =
                    item.product.sale_price_ils || item.product.price_ils;

                  return (
                    <div key={item.product.id} className="flex gap-3">
                      <img
                        src={item.product.images[0]}
                        alt={item.product.title}
                        className="w-16 h-16 object-cover rounded-lg bg-gray-50"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 line-clamp-2 text-sm">
                          {item.product.title}
                        </h4>
                        <p className="text-sm text-gray-500">
                          כמות: {item.quantity}
                        </p>
                        <p className="font-bold text-gray-900">
                          ₪{(displayPrice * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">סכום ביניים:</span>
                  <span>₪{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">מע״מ:</span>
                  <span>₪{vatAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">משלוח:</span>
                  <span className="text-green-600">חינם</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>סה״כ לתשלום:</span>
                  <span>₪{totalPrice.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <CheckoutForm
              onComplete={handleCheckoutComplete}
              totalPrice={totalPrice}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
