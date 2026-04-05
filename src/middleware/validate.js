const Joi = require('joi');
const { sendError } = require('../utils/response');

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    const messages = error.details.map((d) => d.message);
    return sendError(res, 422, 'Validation failed', messages);
  }
  next();
};

const schemas = {
  register: Joi.object({
    name: Joi.string().min(2).max(60).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('viewer', 'analyst', 'admin'),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  transaction: Joi.object({
    amount: Joi.number().positive().required(),
    type: Joi.string().valid('income', 'expense').required(),
    category: Joi.string()
      .valid(
        'salary', 'freelance', 'investment', 'rent', 'utilities',
        'groceries', 'transport', 'healthcare', 'entertainment', 'other'
      )
      .required(),
    date: Joi.date().iso(),
    notes: Joi.string().max(500).allow(''),
  }),

  updateTransaction: Joi.object({
    amount: Joi.number().positive(),
    type: Joi.string().valid('income', 'expense'),
    category: Joi.string().valid(
      'salary', 'freelance', 'investment', 'rent', 'utilities',
      'groceries', 'transport', 'healthcare', 'entertainment', 'other'
    ),
    date: Joi.date().iso(),
    notes: Joi.string().max(500).allow(''),
  }).min(1),

  updateUser: Joi.object({
    name: Joi.string().min(2).max(60),
    role: Joi.string().valid('viewer', 'analyst', 'admin'),
    status: Joi.string().valid('active', 'inactive'),
  }).min(1),
};

module.exports = { validate, schemas };
