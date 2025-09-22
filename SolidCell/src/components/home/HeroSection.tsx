import { ArrowLeft } from "lucide-react";

export const HeroSection = () => {
  return (
    <div className="relative bg-gradient-to-r from-blue-900 to-purple-900 text-white overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-20" />

      <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Content */}
          <div className="space-y-6">
            <div className="inline-block bg-red-500 text-white px-4 py-2 rounded-full text-sm font-semibold animate-pulse">
              מבצע השבוע!
            </div>

            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              iPhone 16 Pro
              <span className="block text-2xl md:text-3xl text-blue-200 font-normal mt-2">
                עכשיו במחיר מיוחד
              </span>
            </h1>

            <p className="text-xl text-blue-100 leading-relaxed">
              החל מ-₪4,999 • עד 12 תשלומים ללא ריבית • משלוח חינם
            </p>

            <button className="bg-white text-blue-900 px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-50 transition-all duration-300 flex items-center gap-3 group">
              <span>קנה עכשיו</span>
              <ArrowLeft className="w-5 h-5 group-hover:translate-x-[-4px] transition-transform" />
            </button>
          </div>

          {/* Hero Image */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-3xl" />
            <img
              src="/iphone.webp"
              alt="iPhone 16 Pro"
              className="w-full max-w-md mx-auto rounded-3xl shadow-2xl"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
