// src/components/Footer.jsx
import React from "react";
import { useTranslation } from "react-i18next";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-white dark:bg-gray-900 text-center text-sm text-gray-500 dark:text-gray-400 py-6 mt-12">
      <p>
        © {new Date().getFullYear()} Habit Wise. {t("footerText")}
      </p>
    </footer>
  );
}
