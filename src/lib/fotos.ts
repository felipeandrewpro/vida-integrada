import { del, delMany, get, keys, set } from 'idb-keyval';

/**
 * Fotos de progresso ficam no IndexedDB do dispositivo (não vão para lugar nenhum).
 * O estado do app guarda apenas a chave e a data.
 */
const PREFIXO = 'foto-progresso-';

export async function salvarFoto(file: Blob | File): Promise<string> {
  const chave = `${PREFIXO}${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const blob = file instanceof File ? file : file;
  await set(chave, blob);
  return chave;
}

export async function lerFoto(chave: string): Promise<Blob | null> {
  const valor = await get<Blob>(chave);
  return valor ?? null;
}

export async function urlDaFoto(chave: string): Promise<string | null> {
  const blob = await lerFoto(chave);
  return blob ? URL.createObjectURL(blob) : null;
}

export async function removerFoto(chave: string): Promise<void> {
  await del(chave);
}

export async function limparTodasAsFotos(): Promise<void> {
  const todas = await keys();
  const fotos = todas.filter((k) => typeof k === 'string' && k.startsWith(PREFIXO));
  await delMany(fotos as IDBValidKey[]);
}
