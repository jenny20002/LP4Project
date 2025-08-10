import asyncHandler from "express-async-handler";
import User from "../models/userModel.js";

// CREATE
export const createUser = asyncHandler(async (req, res) => {
  const { uid, email } = req.body;

  if (!uid || !email) {
    return res.status(400).json({ error: "UID and email are required" });
  }

  const exists = await User.findOne({ uid });
  if (exists) {
    return res.status(409).json({ error: "User already exists" });
  }

  const user = await User.create({ uid, email });
  res.status(201).json({ data: user });
});

// READ ALL
export const getUsers = asyncHandler(async (req, res) => {
  const { uid } = req.query;

  let users;

  if (uid) {
    users = await User.find({ uid: uid });
  } else {
    users = await User.find();
  }

  res.status(200).json({ data: users });
});

// UPDATE
export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = await User.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.status(200).json({ data: user });
});

// DELETE
export const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.status(200).json({ message: "User deleted successfully" });
});

// UPDATE THEME AND LANGUAGE PREFERENCE 
export const updateUserPreferences = asyncHandler(async (req, res) => {
  console.log('📥 req.user:', req.user);
  console.log('📥 req.body:', req.body);

  const { uid } = req.user;
  const { theme, lang } = req.body;

  // Validación de theme
  if (theme && !['light', 'dark'].includes(theme)) {
    return res.status(400).json({ error: 'Invalid theme value' });
  }

  // Validación de lang
  if (lang && !['es', 'en'].includes(lang)) {
    return res.status(400).json({ error: 'Invalid language value' });
  }

  // Construye el objeto de actualización dinámicamente
  const updateFields = {};
  if (theme) updateFields.theme = theme;
  if (lang) updateFields.lang = lang;

  if (Object.keys(updateFields).length === 0) {
    return res.status(400).json({ error: "No valid fields provided" });
  }

  const user = await User.findOneAndUpdate(
    { uid },
    updateFields,
    { new: true, runValidators: true }
  );

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  res.status(200).json({ 
    message: "Preferences updated", 
    theme: user.theme, 
    lang: user.lang 
  });
});

// GET CURRENT USER (INCLUYE `lang`)
export const getCurrentUser = asyncHandler(async (req, res) => {
  const { uid } = req.user;

  const user = await User.findOne({ uid });
  if (!user) {
    return res.status(404).json({ error: "Usuario no encontrado" });
  }

  res.json({
    uid: user.uid,
    email: user.email,
    theme: user.theme,  //Oscuro/Claro
    lang: user.lang,    //Idioma
    googleRefreshToken: !!user.googleRefreshToken
  });
});