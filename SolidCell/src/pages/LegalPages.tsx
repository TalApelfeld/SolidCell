import React from "react";
import { ArrowLeft, Home, Scale, Shield, Eye } from "lucide-react";

interface LegalPageProps {
  type: "returns" | "privacy" | "accessibility" | "terms";
}

export default function LegalPage({ type }: LegalPageProps) {
  const getPageContent = () => {
    switch (type) {
      case "returns":
        return {
          title: "ביטול עסקה והחזרות",
          icon: ArrowLeft,
          content: (
            <div className="space-y-6">
              <div className="bg-blue-50 p-6 rounded-xl">
                <h3 className="font-bold text-blue-900 mb-2">
                  זכות ביטול לפי חוק מכירה מרחוק
                </h3>
                <p className="text-blue-800">
                  יש לך זכות לבטל את העסקה תוך 14 ימים מיום קבלת המוצר, ללא צורך
                  בנימוק ובכפוף לתנאים המפורטים להלן.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-900">תנאי ביטול</h3>
                <ul className="space-y-2 text-gray-700">
                  <li>• המוצר במצב מקורי ולא שומש</li>
                  <li>• האריזה המקורית שלמה</li>
                  <li>• כל האביזרים הנלווים</li>
                  <li>• המוצר לא ניזוק או שונה</li>
                </ul>
              </div>

              <div className="bg-yellow-50 p-6 rounded-xl">
                <h3 className="font-bold text-yellow-900 mb-2">עמלת ביטול</h3>
                <p className="text-yellow-800">
                  ניתן לגבות עמלת ביטול של עד 5% ממחיר המוצר או 100 ₪ - הנמוך
                  מביניהם.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold text-gray-900">איך לבטל?</h3>
                <p className="text-gray-700">
                  צור קשר בטלפון 03-1234567 או במייל info@techstore.co.il
                </p>
              </div>
            </div>
          ),
        };

      case "accessibility":
        return {
          title: "הצהרת נגישות",
          icon: Eye,
          content: (
            <div className="space-y-6">
              <div className="bg-green-50 p-6 rounded-xl">
                <h3 className="font-bold text-green-900 mb-2">
                  התחייבות לנגישות
                </h3>
                <p className="text-green-800">
                  TechStore מחויבת להנגיש את שירותיה לאנשים עם מוגבלויות.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-900">תקנים</h3>
                <p className="text-gray-700">
                  האתר עומד בתקן הישראלי IS-5568 לנגישות תכנים באינטרנט ובהנחיות
                  WCAG 2.0 ברמת AA.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold text-gray-900">
                  פניות בנושא נגישות
                </h3>
                <p className="text-gray-700">
                  לפניות בנושא נגישות: accessibility@techstore.co.il או
                  03-1234567
                </p>
              </div>

              <div className="text-sm text-gray-500">
                <p>הצהרה זו עודכנה ב-1 בינואר 2025</p>
              </div>
            </div>
          ),
        };

      case "privacy":
        return {
          title: "מדיניות פרטיות",
          icon: Shield,
          content: (
            <div className="space-y-6">
              <div className="bg-purple-50 p-6 rounded-xl">
                <h3 className="font-bold text-purple-900 mb-2">
                  הגנה על הפרטיות שלך
                </h3>
                <p className="text-purple-800">
                  אנו מחויבים להגן על הפרטיות שלך ולשמור על המידע האישי שלך.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-900">איסוף מידע</h3>
                <p className="text-gray-700">
                  אנו אוספים מידע נחוץ לביצוע ההזמנה: שם, כתובת, טלפון, אימייל
                  ופרטי תשלום.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-900">שימוש במידע</h3>
                <ul className="space-y-2 text-gray-700">
                  <li>• ביצוע וטיפול בהזמנות</li>
                  <li>• משלוח מוצרים</li>
                  <li>• מתן שירות לקוחות</li>
                  <li>• שליחת עדכונים על ההזמנה</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold text-gray-900">זכויותיך</h3>
                <p className="text-gray-700">
                  יש לך זכות לעיין, לתקן, למחוק או להגביל את השימוש במידע האישי
                  שלך.
                </p>
              </div>
            </div>
          ),
        };

      case "terms":
        return {
          title: "תנאי שימוש",
          icon: Scale,
          content: (
            <div className="space-y-6">
              <div className="bg-gray-50 p-6 rounded-xl">
                <h3 className="font-bold text-gray-900 mb-2">ברוכים הבאים</h3>
                <p className="text-gray-700">
                  השימוש באתר מהווה הסכמה לתנאים המפורטים להלן.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-900">
                  מחירים ותשלומים
                </h3>
                <ul className="space-y-2 text-gray-700">
                  <li>• כל המחירים כוללים מע״מ</li>
                  <li>• המחירים עשויים להשתנות ללא הודעה מוקדמת</li>
                  <li>• התשלום יגבה עם אישור ההזמנה</li>
                </ul>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-900">אחריות</h3>
                <p className="text-gray-700">
                  כל המוצרים מגיעים עם אחריות יבואן רשמי לפי הפירוט בכל מוצר.
                  האחריות כוללת תיקונים או החלפה במקרה של פגם ייצור.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold text-gray-900">איסור שימוש</h3>
                <p className="text-gray-700">
                  אין לעשות שימוש באתר למטרות בלתי חוקיות או לפגוע בזכויות
                  אחרים.
                </p>
              </div>
            </div>
          ),
        };

      default:
        return { title: "", icon: Home, content: null };
    }
  };

  const { title, icon: IconComponent, content } = getPageContent();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-sm">
          {/* Header */}
          <div className="border-b p-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-blue-100 rounded-xl">
                <IconComponent className="w-6 h-6 text-blue-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
            </div>

            <nav className="text-sm text-gray-500">
              <a href="/" className="hover:text-blue-600 transition-colors">
                דף הבית
              </a>
              <span className="mx-2">←</span>
              <span>{title}</span>
            </nav>
          </div>

          {/* Content */}
          <div className="p-8">
            {content}

            <div className="mt-12 pt-6 border-t">
              <p className="text-sm text-gray-500">
                לשאלות נוספות: info@techstore.co.il או 03-1234567
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
