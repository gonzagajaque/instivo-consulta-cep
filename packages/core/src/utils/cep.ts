export function normalizeCep(cep: string): string {
  return cep.replace(/\D/g, '');
}

export function formatCep(cep: string): string {
  const normalized = normalizeCep(cep);
  if (normalized.length <= 5) {
    return normalized;
  }
  return `${normalized.slice(0, 5)}-${normalized.slice(5, 8)}`;
}

export function validateCep(cep: string): boolean {
  const normalized = normalizeCep(cep);
  return normalized.length === 8;
}
