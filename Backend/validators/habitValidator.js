import Joi from 'joi';
import mongoose from 'mongoose';

export const habitSchema = Joi.object({
  goal: Joi.number().min(1).allow(null),
goalUnit: Joi.string().max(20).allow('', null),
  title: Joi.string().max(50).required(),
  category: Joi.string().allow(''), // legacy
  categories: Joi.array().items(Joi.string()).default([]), // nuevo
  frequency: Joi.string().allow(''),
  uid: Joi.alternatives().try(
    Joi.string().pattern(/^[0-9a-fA-F]{24}$/),
    Joi.object().custom((value, helpers) => {
      if (mongoose.Types.ObjectId.isValid(value)) return value;
      return helpers.error('any.invalid');
    }, 'ObjectId validator')
  ).required()
});
