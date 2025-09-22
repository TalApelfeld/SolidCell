import React from 'react';
import { Truck, CreditCard, Headphones, Shield } from 'lucide-react';

export const ServiceStrip = () => {
  const services = [
    {
      icon: Truck,
      title: 'משלוח חינם',
      description: 'לכל הארץ עד 3 ימי עסקים',
      color: 'text-blue-500'
    },
    {
      icon: CreditCard,
      title: 'תשלומים',
      description: 'עד 12 תשלומים ללא ריבית',
      color: 'text-green-500'
    },
    {
      icon: Headphones,
      title: 'שירות לקוחות',
      description: 'א׳-ה׳ 9:00-18:00',
      color: 'text-purple-500'
    },
    {
      icon: Shield,
      title: 'אחריות מלאה',
      description: 'יבואן רשמי + שירות מקצועי',
      color: 'text-orange-500'
    }
  ];

  return (
    <div className="bg-white py-12 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            
            return (
              <div key={index} className="text-center group">
                <div className={`inline-flex p-4 ${service.color} bg-opacity-10 rounded-full mb-4 group-hover:scale-110 transition-transform duration-200`}>
                  <IconComponent className={`w-8 h-8 ${service.color}`} />
                </div>
                
                <h3 className="font-bold text-gray-900 mb-2">{service.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{service.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};