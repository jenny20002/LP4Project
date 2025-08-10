import React, { useState, useEffect } from "react";
import Select from "react-select";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { auth } from "../firebase";

export default function SearchBar({ onSearch, onClear }) {
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [frequency, setFrequency] = useState("");
  const { t } = useTranslation();

  useEffect(() => {
    fetchCategories();
    // eslint-disable-next-line
  }, []);

  const fetchCategories = async () => {
    const user = auth.currentUser;
    if (!user) return;
    const token = await user.getIdToken();
    const { data } = await axios.get("http://localhost:5000/api/categories", {
      headers: { Authorization: `Bearer ${token}` }
    });
    setCategories(data);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch({
      search,
      categories: selectedCategories, // <- pasa array
      frequency,
    });
  };

  const handleClear = () => {
    setSearch("");
    setSelectedCategories([]);
    setFrequency("");
    onClear();
  };

  return (
    <form
      onSubmit={handleSearch}
      className="mb-5 flex flex-wrap items-center gap-3 text-gray-900 dark:text-gray-100"
    >
      <input
        type="text"
        placeholder={t("searchTitlePlaceholder")}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
      />

      {/* --- SELECTOR MULTI DE CATEGORIAS --- */}
      <div style={{ minWidth: 180 }}>
        <Select
          isMulti
          options={categories.map((cat) => ({
            value: cat.name,
            label: (
              <div className="flex items-center gap-2">
                <span
                  className="inline-block w-3 h-3 rounded-full"
                  style={{ backgroundColor: cat.color }}
                ></span>
                {cat.name}
              </div>
            ),
            color: cat.color,
          }))}
          value={selectedCategories.map((catName) => {
            const cat = categories.find((c) => c.name === catName);
            return (
              cat
                ? {
                    value: cat.name,
                    label: (
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block w-3 h-3 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        ></span>
                        {cat.name}
                      </div>
                    ),
                    color: cat.color,
                  }
                : null
            );
          }).filter(Boolean)}
          onChange={(selected) =>
            setSelectedCategories(selected ? selected.map((opt) => opt.value) : [])
          }
          className="react-select-container"
          classNamePrefix="react-select"
          placeholder={t("allCategories")}
          noOptionsMessage={() => t("noCategories")}
          theme={(theme) => ({
            ...theme,
            borderRadius: 6,
            colors: {
              ...theme.colors,
              primary25: "#ede9fe",
              primary: "#6366f1",
              neutral0: "#fff",
              neutral80: "#1e293b",
            },
          })}
        />
      </div>
      {/* ------------------------------------ */}

      <select
        value={frequency}
        onChange={(e) => setFrequency(e.target.value)}
        className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
      >
        <option value="">{t("allFrequencies")}</option>
        <option value="Diario">{t("daily")}</option>
        <option value="Semanal">{t("weekly")}</option>
      </select>

      <button
        type="submit"
        className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition"
      >
        {t("search")}
      </button>

      <button
        type="button"
        onClick={handleClear}
        className="px-4 py-2 bg-gray-400 text-white rounded-md hover:bg-gray-500 transition"
      >
        {t("viewAll")}
      </button>
    </form>
  );
}
