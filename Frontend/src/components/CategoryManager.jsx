import React, { useState, useEffect } from "react";
import axios from "axios";
import { HexColorPicker } from "react-colorful";
import { motion, AnimatePresence } from "framer-motion";
import Select from "react-select";
import { Pencil, Trash2, Plus } from "lucide-react";
import { auth } from "../firebase";

export default function CategoryManager({ onSelect, selectedName }) {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editCategory, setEditCategory] = useState(null);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#1976d2");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetchCategories();
    // eslint-disable-next-line
  }, []);

  const fetchCategories = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;
      const token = await user.getIdToken();
      const { data } = await axios.get("http://localhost:5000/api/categories", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCategories(data);
    } catch (err) {
      setError("Error al cargar categorías");
    }
  };

  const handleOpenModal = (cat = null) => {
    setEditCategory(cat);
    setName(cat ? cat.name : "");
    setColor(cat ? cat.color : "#1976d2");
    setShowModal(true);
    setError("");
  };

  const handleCloseModal = () => {
    setEditCategory(null);
    setName("");
    setColor("#1976d2");
    setShowModal(false);
    setError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("El nombre no puede estar vacío");
      return;
    }
    if (categories.some(
      (cat) =>
        cat.name.trim().toLowerCase() === name.trim().toLowerCase() &&
        (!editCategory || cat._id !== editCategory._id)
    )) {
      setError("Ya existe una categoría con ese nombre.");
      return;
    }
    try {
      setLoading(true);
      const user = auth.currentUser;
      const token = await user.getIdToken();
      if (editCategory) {
        // Editar
        await axios.put(
          `http://localhost:5000/api/categories/${editCategory._id}`,
          { name: name.trim(), color },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        showToast("Categoría editada.", "success");
      } else {
        // Crear
        await axios.post(
          "http://localhost:5000/api/categories",
          { name: name.trim(), color },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        showToast("Categoría creada.", "success");
      }
      setLoading(false);
      handleCloseModal();
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.error || "Error al guardar");
      setLoading(false);
    }
  };

  const handleDelete = async (cat) => {
    if (
      !window.confirm(
        "¿Seguro que quieres eliminar esta categoría? No debe estar en uso por hábitos."
      )
    )
      return;
    try {
      const user = auth.currentUser;
      const token = await user.getIdToken();
      await axios.delete(`http://localhost:5000/api/categories/${cat._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showToast("Categoría eliminada.", "success");
      fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "No se puede eliminar: puede estar siendo usada por algún hábito."
      );
    }
  };

  return (
    <div className="mb-8">
      {/* Toast UX */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 350, damping: 22 }}
            className={`fixed bottom-8 right-8 bg-emerald-600 text-white px-4 py-2 rounded-xl shadow-xl z-50`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-4 mb-3">
        <h3 className="font-bold text-lg text-indigo-700 dark:text-indigo-400">
          Categorías
        </h3>
        <button
          className="flex items-center gap-2 bg-indigo-700 hover:bg-indigo-800 text-white px-3 py-1.5 rounded-lg transition text-sm font-semibold"
          onClick={() => handleOpenModal()}
        >
          <Plus size={16} /> Nueva categoría
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {categories.length === 0 ? (
          <span className="text-gray-500 text-sm">
            No tienes categorías. ¡Crea una!
          </span>
        ) : (
          categories.map((cat) => (
            <div
              key={cat._id}
              className="flex items-center gap-2 px-3 py-1 bg-white dark:bg-gray-800 rounded-lg shadow hover:scale-[1.04] transition cursor-pointer border border-gray-200 dark:border-gray-700"
              style={{
                borderLeft: `5px solid ${cat.color}`,
                color: cat.color,
              }}
            >
              <span
                className="font-semibold text-base"
                onClick={() => onSelect && onSelect(cat.name)}
              >
                {cat.name}
              </span>
              <button
                onClick={() => handleOpenModal(cat)}
                className="ml-2 text-indigo-600 hover:text-indigo-900 dark:hover:text-indigo-300"
              >
                <Pencil size={18} />
              </button>
              <button
                onClick={() => handleDelete(cat)}
                className="text-red-600 hover:text-red-900 dark:hover:text-red-400"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))
        )}
      </div>
      {/* Modal CRUD */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-[1100]"
          >
            <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white p-8 rounded-2xl shadow-xl w-[90vw] max-w-sm">
              <h2 className="text-xl font-bold mb-4">
                {editCategory ? "Editar categoría" : "Nueva categoría"}
              </h2>
              <form onSubmit={handleSave} className="flex flex-col gap-4">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nombre de la categoría"
                  className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  maxLength={32}
                  required
                />
                <div className="flex flex-col gap-2">
                  <label className="font-semibold text-sm">Color</label>
                  <HexColorPicker color={color} onChange={setColor} />
                  <div className="mt-2 flex gap-2 items-center">
                    <span
                      className="rounded-full w-6 h-6 inline-block border"
                      style={{ background: color, borderColor: color }}
                    ></span>
                    <span className="text-xs text-gray-500">{color}</span>
                  </div>
                </div>
                {error && (
                  <div className="text-red-600 dark:text-red-400 text-sm font-medium mt-1">
                    {error}
                  </div>
                )}
                <div className="flex justify-end gap-2 mt-4">
                  <button
                    type="button"
                    className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg"
                    onClick={handleCloseModal}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-700 hover:bg-indigo-900 text-white rounded-lg font-semibold disabled:opacity-60"
                    disabled={loading}
                  >
                    {editCategory ? "Guardar" : "Crear"}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
