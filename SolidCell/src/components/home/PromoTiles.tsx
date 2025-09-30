import React from "react";
import { Smartphone, Shield, Zap } from "lucide-react";

export const PromoTiles = () => {
  const tiles = [
    {
      icon: Smartphone,
      title: "טלפונים",
      subtitle: "iPhone, Samsung, Google",
      description: "הטלפונים החכמים החדישים",
      color: "from-blue-500 to-blue-600",
      href: "/phones",
    },
    {
      icon: Shield,
      title: "כיסויים והגנה",
      subtitle: "MagSafe, עמיד, ארנק",
      description: "הגנה מקסימלית למכשיר שלך",
      color: "from-green-500 to-emerald-600",
      href: "/cases",
    },
    {
      icon: Zap,
      title: "טעינה וכוח",
      subtitle: "אלחוטי, מהיר, נייד",
      description: "פתרונות טעינה מתקדמים",
      color: "from-orange-500 to-red-500",
      href: "/category/charging",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {tiles.map((tile, index) => {
          const IconComponent = tile.icon;

          return (
            <a
              key={index}
              href={tile.href}
              className="group relative bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${tile.color} opacity-5 group-hover:opacity-10 transition-opacity`}
              />

              <div className="relative p-8 space-y-4">
                <div
                  className={`inline-flex p-4 bg-gradient-to-br ${tile.color} text-white rounded-xl`}
                >
                  <IconComponent className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {tile.title}
                  </h3>
                  <p className="text-blue-600 font-medium">{tile.subtitle}</p>
                  <p className="text-gray-600 leading-relaxed">
                    {tile.description}
                  </p>
                </div>

                <div className="pt-4">
                  <span className="text-blue-600 font-semibold group-hover:underline">
                    צפה בכל המוצרים ←
                  </span>
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
};
