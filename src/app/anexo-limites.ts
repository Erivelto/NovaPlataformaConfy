/** Limite padrão de anexos na plataforma (alinhado à API). */
export const ANEXO_MAX_BYTES = 10 * 1024 * 1024;
export const ANEXO_MAX_MB = 10;

export function arquivoExcedeLimiteAnexo(tamanhoBytes: number | undefined | null): boolean {
  return (tamanhoBytes ?? 0) > ANEXO_MAX_BYTES;
}

export const MSG_ANEXO_EXCEDE_LIMITE = `O arquivo excede ${ANEXO_MAX_MB} MB.`;
export const HINT_ANEXO_PDF_LIMITE = `Apenas arquivos PDF, até ${ANEXO_MAX_MB} MB.`;