// scripts/reclassifyMoods.js

import mongoose from "mongoose";
import MoodNote from "../models/moodNoteModel.js";
import { predictSentiment } from "../utils/sentiment.js";

// Cadena de conexión como string y nombre igual al usado abajo:
const MONGO_URL = "mongodb+srv://jennyra20he:63oLJtD4iFyBSIlq@cluster01.wttewcw.mongodb.net/?retryWrites=true&w=majority&appName=Cluster01";

(async () => {
  try {
    await mongoose.connect(MONGO_URL);
    console.log("Conectado a MongoDB.");

    const notes = await MoodNote.find({});
    console.log(`Notas encontradas: ${notes.length}`);

    for (const note of notes) {
      const nuevoSentimiento = await predictSentiment(note.note);
      note.sentiment = nuevoSentimiento;
      await note.save();

      console.log(`Nota ID ${note._id} actualizada a sentimiento: ${nuevoSentimiento}`);
    }

    console.log("¡Listo! Todas las notas han sido reclasificadas.");
    process.exit(0);
  } catch (err) {
    console.error("Error al reclasificar notas:", err);
    process.exit(1);
  }
})();
