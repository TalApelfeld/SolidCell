import React from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg font-bold text-xl w-fit">
              TechStore
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              החנות המובילה לטכנולוגיה ואביזרים חכמים בישראל. איכות, אמינות ושירות מעולה.
            </p>
          </div>

          {/* Legal & Trust */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">מידע משפטי</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <a href="/returns" className="hover:text-white transition-colors">
                  ביטול עסקה והחזרות
                </a>
              </li>
              <li>
                <a href="/privacy" className="hover:text-white transition-colors">
                  מדיניות פרטיות
                </a>
              </li>
              <li>
                <a href="/accessibility" className="hover:text-white transition-colors">
                  הצהרת נגישות (IS-5568)
                </a>
              </li>
              <li>
                <a href="/terms" className="hover:text-white transition-colors">
                  תנאי שימוש
                </a>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">שירות לקוחות</h3>
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                <span>03-1234567</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <span>info@techstore.co.il</span>
              </li>
              <li>
                <span className="text-xs">א׳-ה׳ 9:00-18:00</span>
              </li>
            </ul>
          </div>

          {/* Location */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">כתובת</h3>
            <div className="text-sm text-gray-300 space-y-2">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5" />
                <div>
                  <p>רחוב הטכנולוגיה 123</p>
                  <p>תל אביב-יפו, 6789012</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
            <p>&copy; 2025 TechStore. כל הזכויות שמורות.</p>
            <p>עמידה ב-WCAG 2.0 AA ותקן IS-5568 לנגישות</p>
          </div>
        </div>
      </div>
    </footer>
  );
};