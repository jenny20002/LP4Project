// src/components/Features.jsx
import React from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'

const features = [
  {
    image: '/seguimiento.png',
    titleKey: 'featureDailyTrackingTitle',
    descKey: 'featureDailyTrackingDesc',
  },
  {
    image: '/reporte.png',
    titleKey: 'featureReportsTitle',
    descKey: 'featureReportsDesc',
  },
  {
    image: '/ia.png',
    titleKey: 'featureIATitle',
    descKey: 'featureIADesc',
  },
];

export default function Features() {
  const { t } = useTranslation()

  return (
    <section className="w-full bg-white dark:bg-[#1f1f1f] py-16">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-2xl md:text-3xl font-extrabold mb-12 text-center dark:text-white">
          {t("featuresTitle")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {features.map((f, idx) => (
            <motion.div
              key={idx}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-md text-center transition-transform duration-200 ease-in-out hover:-translate-y-1 hover:shadow-lg overflow-hidden flex flex-col"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false }}
              transition={{ duration: 0.6, delay: idx * 0.15 }}
            >
              <img
                src={f.image}
                alt={t(f.titleKey)}
                className="w-full h-60 object-cover"
              />
              <div className="p-6 flex-1 flex flex-col justify-start">
                <h3 className="font-semibold mb-2 text-[1.1rem] dark:text-white">
                  {t(f.titleKey)}
                </h3>
                <p className="text-gray-500 dark:text-gray-300 text-sm">
                  {t(f.descKey)}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
