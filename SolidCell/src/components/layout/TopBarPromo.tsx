import { Truck, CreditCard, Phone } from "lucide-react";

export const TopBarPromo = () => {
  return (
    <div className="bg-gradient-to-r  from-primary-600 to-primary-700 text-white py-2 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-center md:justify-between text-sm font-medium">
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4" />
              <span>שליח עד הבית</span>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              <span>עד 12 תשלומים ללא ריבית</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs md:text-sm">
              קבלת זמן, ויזה, מאסטרקארד, bit
            </span>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              <span className="text-xs md:text-sm">03-1234567</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
