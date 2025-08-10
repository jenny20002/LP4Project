import Joi from "joi";

export const moodNoteSchema = Joi.object({
  note: Joi.string().max(200).required(),
  emoji: Joi.string().required(), // Puedes ajustar para aceptar solo emojis válidos
});
