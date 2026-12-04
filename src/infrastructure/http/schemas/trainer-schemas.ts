import { z } from 'zod';

const userRole = ['ADMIN', 'USER'];

export const createTrainerSchema = z.object({
  name: z
    .string({ error: 'O nome é obrigatório' })
    .min(3, 'O nome deve ter no mínimo 3 caracteres')
    .trim(),
  email: z
    .string({ error: 'O e-mail é obrigatório' })
    .email('Formato de e-mail inválido')
    .toLowerCase(),
  city: z
    .string({ error: 'Cidade é obrigatória' })
    .min(2, 'O nome da cidade deve ter no mínimo 2 caracteres')
    .trim(),
  password: z.string().min(6, 'A senha deve ter no mínimo 6 caracteres'),
});

export const updateTrainerParamsSchema = z.object({
  email: z
    .string({ error: 'O e-mail é obrigatório' })
    .email('Formato de e-mail inválido')
    .toLowerCase(),
});

export const updateTrainerBodySchema = z
  .object({
    name: z
      .string({ error: 'O nome é obrigatório' })
      .min(3, 'O nome deve ter no mínimo 3 caracteres')
      .trim(),
    city: z
      .string({ error: 'Cidade é obrigatória' })
      .min(2, 'O nome da cidade deve ter no mínimo 2 caracteres')
      .trim(),
    password: z.string().min(6, 'A senha deve ter no mínimo 6 caracteres'),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe pelo menos um campo para atualizar',
  });

export const updateTrainerRoleParamsSchema = z.object({
  id: z.string().uuid({ error: 'Formato UUID inválido' }),
});

export const updateTrainerRoleBodySchema = z.object({
  role: z
    .string()
    .refine((val) => userRole.some((type) => type === val.toUpperCase()), {
      message: `Role inserido inválido`,
    }),
});

export const getTrainerByEmailSchema = z.object({
  email: z
    .string({ error: 'O e-mail é obrigatório' })
    .email('Formato de e-mail inválido')
    .toLowerCase(),
});

export const listTrainersSchema = z.object({
  search: z.string().optional(),
});

export const authenticateSchema = z.object({
  email: z
    .string({ error: 'O e-mail é obrigatório' })
    .email('E-mail em formato inválido'),
  password: z
    .string({ error: 'A senha é obrigatória' })
    .min(1, 'A senha é obrigatória'),
});

// Inferência automática de tipos TypeScript a partir dos schemas Zod
export type CreateUserDTO = z.infer<typeof createTrainerSchema>;
export type GetTrainerByEmailParams = z.infer<typeof getTrainerByEmailSchema>;
export type UpdateTrainerParams = z.infer<typeof updateTrainerParamsSchema>;
export type UpdateTrainerBody = z.infer<typeof updateTrainerBodySchema>;
export type listTrainersParams = z.infer<typeof listTrainersSchema>;
export type authenticateTrainerParams = z.infer<typeof authenticateSchema>;
export type UpdateTrainerRoleParams = z.infer<
  typeof updateTrainerRoleParamsSchema
>;
export type UpdateTrainerBodyParams = z.infer<
  typeof updateTrainerRoleBodySchema
>;
