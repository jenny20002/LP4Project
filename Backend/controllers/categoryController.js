import Category from "../models/categoryModel.js";
import Habit from "../models/habitModel.js";

// Listar categorías del usuario
export const listCategories = async (req, res) => {
  const { uid } = req.user;
  try {
    const categories = await Category.find({ uid }).sort({ createdAt: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Crear nueva categoría
export const createCategory = async (req, res) => {
  const { uid } = req.user;
  const { name, color } = req.body;

  if (!name || !color) {
    return res.status(400).json({ error: "Nombre y color requeridos" });
  }

  try {
    // Nombre único por usuario (ya está el índice, pero validamos para dar buen mensaje)
    const exists = await Category.findOne({ uid, name: { $regex: new RegExp(`^${name}$`, "i") } });
    if (exists) return res.status(409).json({ error: "Ya existe una categoría con ese nombre." });

    const category = await Category.create({ uid, name: name.trim(), color });
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Actualizar categoría
export const updateCategory = async (req, res) => {
  const { uid } = req.user;
  const { id } = req.params;
  const { name, color } = req.body;

  if (!name || !color) {
    return res.status(400).json({ error: "Nombre y color requeridos" });
  }

  try {
    // Checar duplicados
    const exists = await Category.findOne({ 
      uid, 
      name: { $regex: new RegExp(`^${name}$`, "i") },
      _id: { $ne: id }
    });
    if (exists) return res.status(409).json({ error: "Ya existe una categoría con ese nombre." });

    const updated = await Category.findOneAndUpdate(
      { _id: id, uid }, { name: name.trim(), color }, { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Categoría no encontrada." });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Eliminar categoría (con advertencia)
export const deleteCategory = async (req, res) => {
  const { uid } = req.user;
  const { id } = req.params;

  try {
    // ¿Hay hábitos usando esta categoría?
    const category = await Category.findOne({ _id: id, uid });
    if (!category) return res.status(404).json({ error: "Categoría no encontrada." });

    const count = await Habit.countDocuments({ uid, category: category.name });
    if (count > 0) {
      return res.status(400).json({ error: `No se puede eliminar, hay ${count} hábito(s) usando esta categoría.` });
    }

    await Category.deleteOne({ _id: id, uid });
    res.json({ message: "Categoría eliminada." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
