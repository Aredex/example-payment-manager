import Joi from 'joi';
export default Joi.object({
  NODE_ENV: Joi.string().required(),

  // APP
  PORT: Joi.number().required(),

  // DATABASES
  DATABASE_LOG: Joi.string().valid('yes', 'no').default('no'),

  DATABASE_CLIENT: Joi.string().required(),
  DATABASE_HOST: Joi.string().required(),
  DATABASE_PORT: Joi.number().required(),
  DATABASE_NAME: Joi.string().required(),
  DATABASE_USER: Joi.string().required(),
  DATABASE_PASSWORD: Joi.string().required(),

  PAYGATE_DATABASE_HOST: Joi.string().required(),
  PAYGATE_DATABASE_PORT: Joi.number().required(),
  PAYGATE_DATABASE_NAME: Joi.string().required(),
  PAYGATE_DATABASE_USER: Joi.string().required(),
  PAYGATE_DATABASE_PASSWORD: Joi.string().required(),

  // GCP Configuration
  GCP_PROJECT_ID: Joi.string().required(),
  GCP_BUCKET_NAME: Joi.string().required(),
  GOOGLE_APPLICATION_CREDENTIALS: Joi.string().required(),

  // ENCRYPTION
  ENCRYPTION_KEY: Joi.string().required(),
  ENCRYPTION_IV: Joi.string().required(),
});
