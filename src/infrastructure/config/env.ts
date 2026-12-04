import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().default(3333),
  DATABASE_URL: z
    .string()
    .url('DATABASE_URL deve ser uma URL válida de conexão'),
  JWT_SECRET: z
    .string()
    .min(
      32,
      'JWT_SECRET deve ter no mínimo 32 caracteres para segurança adequada',
    ),
  JWT_EXPIRES_IN: z.string().default('15m'),
  POKEAPI_BASE_URL: z
    .string()
    .url()
    .default('https://pokeapi.co/api/v2/pokemon'),
  FRONTEND_URL: z.string().url().default('http://localhost:3333'),
});

// Faz o parsing das variáveis do process.env
const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error('❌ Variáveis de ambiente inválidas ou ausentes:');
  console.error(JSON.stringify(_env.error.format(), null, 2));

  // Encerra imediatamente o processo caso a configuração falhe (Fail-Fast)
  process.exit(1);
}

export const env = _env.data;
