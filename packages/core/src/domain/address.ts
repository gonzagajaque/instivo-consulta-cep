import { z } from 'zod';
import { normalizeCep } from '../utils/cep';

export interface Address {
  cep: string;
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
}

export const addressSchema = z.object({
  cep: z
    .string()
    .min(1, 'CEP é obrigatório')
    .refine(
      (val) => {
        const normalized = normalizeCep(val);
        return normalized.length === 8;
      },
      {
        message: 'CEP deve conter exatamente 8 dígitos',
      }
    )
    .transform((val) => normalizeCep(val)),
  logradouro: z
    .string()
    .min(1, 'Logradouro é obrigatório')
    .min(3, 'Logradouro deve ter no mínimo 3 caracteres'),
  numero: z
    .string()
    .min(1, 'Número é obrigatório')
    .min(1, 'Número deve ter no mínimo 1 caractere'),
  complemento: z.string().optional(),
  bairro: z
    .string()
    .min(1, 'Bairro é obrigatório')
    .min(2, 'Bairro deve ter no mínimo 2 caracteres'),
  cidade: z
    .string()
    .min(1, 'Cidade é obrigatória')
    .min(2, 'Cidade deve ter no mínimo 2 caracteres'),
  estado: z
    .string()
    .min(1, 'Estado é obrigatório')
    .length(2, 'Estado deve conter exatamente 2 letras')
    .regex(/^[A-Z]{2}$/, 'Estado deve conter 2 letras maiúsculas'),
});

export type AddressFormData = z.infer<typeof addressSchema>;

export interface ViaCepResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}
