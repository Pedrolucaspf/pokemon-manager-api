import { CorsOptions } from 'cors';
import { env } from '@infrastructure/config/env';

const allowedOrigins = [
  env.FRONTEND_URL, // Origem autorizada (ex: http://localhost:3000)
];

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Permite chamadas sem origin (Swagger local, mobile, curl) ou presentes na whitelist
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origem não permitida pela política de CORS.'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};
