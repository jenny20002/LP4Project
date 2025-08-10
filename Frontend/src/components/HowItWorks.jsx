// src/components/HowItWorks.jsx
import React from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const steps = [
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-12 h-12 text-emerald-600"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
      </svg>
    ),
    titleKey: "howItWorksStep1Title",
    descKey: "howItWorksStep1Desc",
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-12 h-12 text-sky-600"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
    titleKey: "howItWorksStep2Title",
    descKey: "howItWorksStep2Desc",
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-12 h-12 text-emerald-600"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M4 17h2v3H4v-3zm6-5h2v8h-2v-8zm6-4h2v12h-2V8z" />
      </svg>
    ),
    titleKey: "howItWorksStep3Title",
    descKey: "howItWorksStep3Desc",
  },
];

export default function HowItWorks() {
const { t, i18n } = useTranslation();

  return (
    <section className="w-full bg-[#e8f7ef] dark:bg-[#15372e] py-16">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-2xl md:text-3xl font-extrabold text-center mb-12 dark:text-white">
          {t("howItWorksTitle")}
        </h2>

        <div className="flex flex-col md:flex-row items-center gap-10">
          {/* Lado izquierdo - imagen */}
          <motion.div
            className="flex-1"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <img
              src="/funcion.png"
              alt="Funcionamiento de la app"
              className="w-full max-w-xl mx-auto rounded-2xl shadow-lg group-hover:shadow-2xl transition duration-500 ease-in-out"
            />
          </motion.div>

          {/* Lado derecho - texto animado */}
          <div className="flex-1 space-y-12">
            {steps.map((step, idx) => (
              <motion.div
                key={idx}
                className="flex items-start gap-4"
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false }}
                transition={{ duration: 0.7, delay: idx * 0.3 }}
              >
                <div className="bg-white dark:bg-gray-800 rounded-full p-3 shadow-md">
                  {step.icon}
                </div>
                <div>
                  <h3 className="text-[1.15rem] font-semibold dark:text-white">
                    {idx + 1}. {t(step.titleKey)}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mt-1 text-sm max-w-md">
                    {t(step.descKey)}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
