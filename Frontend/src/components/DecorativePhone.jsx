// src/components/DecorativePhone.jsx
import React from 'react';

export default function DecorativePhone() {
  return (
    <div className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
      <div className="relative w-[310px] h-[630px] rounded-[2.3rem] bg-white shadow-2xl border flex flex-col items-center justify-center p-8">
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-28 h-2 bg-gray-200 rounded-full" />
        <div className="flex flex-col gap-5 w-full mt-12">
          <div className="w-[90%] mx-auto h-4 bg-emerald-100 rounded-xl mb-2" />
          <div className="bg-white/90 rounded-2xl px-6 py-5 shadow text-lg">
            <div className="flex items-center mb-2 gap-2">
              <span className="text-emerald-600 text-xl">✔</span>
              <span>Leer</span>
            </div>
            <div className="flex items-center mb-2 gap-2">
              <span className="text-emerald-600 text-xl">✔</span>
              <span>Ejercicio</span>
            </div>
            <div className="flex items-center mb-2 gap-2">
              <span className="text-emerald-600 text-xl">✔</span>
              <span>Meditar</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <span className="text-lg">◯</span>
              <span>Dormir 8 horas</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
