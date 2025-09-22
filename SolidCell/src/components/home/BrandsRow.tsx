import React from 'react';
import { brands } from '../../data/products';

export const BrandsRow = () => {
  return (
    <div className="bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">המותגים הטובים ביותר</h2>
          <p className="text-gray-600">אנו עובדים עם יבואנים רשמיים בלבד</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {brands.map((brand) => (
            <div
              key={brand}
              className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group"
            >
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg mx-auto mb-3 flex items-center justify-center text-xl font-bold text-gray-600 group-hover:from-blue-50 group-hover:to-blue-100 group-hover:text-blue-600 transition-all">
                  {brand[0]}
                </div>
                <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {brand}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};