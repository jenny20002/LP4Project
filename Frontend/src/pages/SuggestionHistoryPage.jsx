import React from "react";
import MenuPaginas from "../components/MenuPaginas";
import SuggestionHistory from "../components/SuggestionHistory";

export default function SuggestionHistoryPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      <MenuPaginas /> {/* ✅ Este es el lugar correcto */}
      <SuggestionHistory />
    </div>
  );
}
