import React, { useState } from "react";
import { CreditCard, MapPin, Truck, Package } from "lucide-react";

export interface CheckoutData {
  shipping_method: "courier" | "locker";
  address: {
    city: string;
    street: string;
    number: string;
    apt: string;
    // zip: string;
  };
  payment: {
    method: "card" | "bit";
    installments: number;
  };
  agreed_to_terms: boolean;
  agreed_to_privacy: boolean;
  agreed_to_returns: boolean;
}

interface CheckoutFormProps {
  onComplete: (data: CheckoutData) => void;
  totalPrice: number;
}

export const CheckoutForm = ({ onComplete, totalPrice }: CheckoutFormProps) => {
  const [formData, setFormData] = useState<CheckoutData>({
    shipping_method: "courier",
    address: {
      city: "",
      street: "",
      number: "",
      apt: "",
      // zip: "",
    },
    payment: {
      method: "card",
      installments: 1,
    },
    agreed_to_terms: false,
    agreed_to_privacy: false,
    agreed_to_returns: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(formData);
  };

  const canSubmit =
    formData.agreed_to_terms &&
    formData.agreed_to_privacy &&
    formData.agreed_to_returns &&
    formData.address.city &&
    formData.address.street &&
    formData.address.number;

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-8">פרטי הזמנה</h2>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Shipping Method */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Truck className="w-5 h-5" />
            שיטת משלוח
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="relative">
              <input
                type="radio"
                name="shipping"
                value="courier"
                checked={formData.shipping_method === "courier"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    shipping_method: e.target.value as "courier" | "locker",
                  })
                }
                className="absolute top-4 right-4"
              />
              <div
                className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  formData.shipping_method === "courier"
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <Truck className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold">שליח עד הבית</span>
                </div>
                <p className="text-sm text-gray-600">1-3 ימי עסקים • חינם</p>
              </div>
            </label>

            <label className="relative">
              <input
                type="radio"
                name="shipping"
                value="locker"
                checked={formData.shipping_method === "locker"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    shipping_method: e.target.value as "courier" | "locker",
                  })
                }
                className="absolute top-4 right-4"
              />
              <div
                className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  formData.shipping_method === "locker"
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <Package className="w-5 h-5 text-green-600" />
                  <span className="font-semibold">איסוף מלוקר</span>
                </div>
                <p className="text-sm text-gray-600">24/7 • חינם</p>
              </div>
            </label>
          </div>
        </div>

        {/* Address */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            כתובת משלוח
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                עיר
              </label>
              <input
                type="text"
                required
                value={formData.address.city}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    address: { ...formData.address, city: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                רחוב
              </label>
              <input
                type="text"
                required
                value={formData.address.street}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    address: { ...formData.address, street: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                מספר בית
              </label>
              <input
                type="text"
                required
                value={formData.address.number}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    address: { ...formData.address, number: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                דירה (אופציונלי)
              </label>
              <input
                type="text"
                value={formData.address.apt}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    address: { ...formData.address, apt: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Payment */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            תשלום
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="relative">
              <input
                type="radio"
                name="payment"
                value="card"
                checked={formData.payment.method === "card"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    payment: {
                      ...formData.payment,
                      method: e.target.value as "card" | "bit",
                    },
                  })
                }
                className="absolute top-4 right-4"
              />
              <div
                className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  formData.payment.method === "card"
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold">אשראי/חיוב</span>
                </div>
                <p className="text-sm text-gray-600">ויזה, מאסטרקארד, אמקס</p>
              </div>
            </label>

            <label className="relative">
              <input
                type="radio"
                name="payment"
                value="bit"
                checked={formData.payment.method === "bit"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    payment: {
                      ...formData.payment,
                      method: e.target.value as "card" | "bit",
                    },
                  })
                }
                className="absolute top-4 right-4"
              />
              <div
                className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  formData.payment.method === "bit"
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-5 h-5 bg-green-500 rounded text-white text-xs flex items-center justify-center font-bold">
                    b
                  </div>
                  <span className="font-semibold">bit</span>
                </div>
                <p className="text-sm text-gray-600">תשלום מיידי</p>
              </div>
            </label>
          </div>

          {/* Installments for Card */}
          {formData.payment.method === "card" && totalPrice >= 500 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                מספר תשלומים
              </label>
              <select
                value={formData.payment.installments}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    payment: {
                      ...formData.payment,
                      installments: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value={1}>תשלום יחיד</option>
                <option value={3}>3 תשלומים</option>
                <option value={6}>6 תשלומים</option>
                <option value={12}>12 תשלומים</option>
              </select>
            </div>
          )}
        </div>

        {/* Legal Agreements */}
        <div className="space-y-4 bg-gray-50 p-6 rounded-xl">
          <h3 className="font-semibold text-gray-900">הסכמות נדרשות</h3>

          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.agreed_to_terms}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    agreed_to_terms: e.target.checked,
                  })
                }
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">
                אני מסכים/ה ל
                <a href="/terms" className="text-blue-600 underline">
                  תנאי השימוש
                </a>
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.agreed_to_privacy}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    agreed_to_privacy: e.target.checked,
                  })
                }
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">
                אני מסכים/ה ל
                <a href="/privacy" className="text-blue-600 underline">
                  מדיניות הפרטיות
                </a>
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.agreed_to_returns}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    agreed_to_returns: e.target.checked,
                  })
                }
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">
                קראתי והבנתי את{" "}
                <a href="/returns" className="text-blue-600 underline">
                  מדיניות ביטול העסקה
                </a>
              </span>
            </label>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!canSubmit}
          className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all duration-200 ${
            canSubmit
              ? "bg-blue-600 hover:bg-blue-700 text-white"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          השלם הזמנה • ₪{totalPrice.toLocaleString()}
        </button>
      </form>
    </div>
  );
};
