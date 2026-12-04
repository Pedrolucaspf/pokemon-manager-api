import { z } from 'zod';

export const createCaptureBodySchema = z.object({
  pokemonName: z
    .string({ error: 'O nome é obrigatório' })
    .min(3, 'O nome deve ter no mínimo 3 caracteres')
    .trim(),
});

export const listCapturesSchema = z.object({
  search: z.string().uuid({ error: 'Formato UUID inválido' }).optional(),
});

export const releasePokemonParamsSchema = z.object({
  id: z.string().uuid({ error: 'Formato UUID inválido' }),
});

// Inferência automática de tipos TypeScript a partir dos schemas Zod
export type CreateCaptureBodyDTO = z.infer<typeof createCaptureBodySchema>;
export type listCaptureParams = z.infer<typeof listCapturesSchema>;
export type releasePokemonParams = z.infer<typeof releasePokemonParamsSchema>;
