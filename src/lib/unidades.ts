/**
 * Conversão e formatação de unidades.
 * Os dados são sempre armazenados no sistema métrico (kg/cm/ml);
 * a conversão é aplicada só na exibição.
 */
export type Unidades = 'metrico' | 'imperial';

const KG_POR_LB = 0.45359237;
const CM_POR_POLEGADA = 2.54;

export function kgParaLb(kg: number): number {
  return kg / KG_POR_LB;
}

export function lbParaKg(lb: number): number {
  return lb * KG_POR_LB;
}

export function cmParaPolegadas(cm: number): number {
  return cm / CM_POR_POLEGADA;
}

export function formatarPeso(kg: number, unidades: Unidades = 'metrico', casas = 1): string {
  if (unidades === 'imperial') return `${(kgParaLb(kg)).toFixed(casas).replace('.', ',')} lb`;
  return `${kg.toFixed(casas).replace('.', ',')} kg`;
}

export function formatarPesoNumero(kg: number, unidades: Unidades = 'metrico', casas = 1): number {
  return Number((unidades === 'imperial' ? kgParaLb(kg) : kg).toFixed(casas));
}

export function rotuloPeso(unidades: Unidades = 'metrico'): string {
  return unidades === 'imperial' ? 'lb' : 'kg';
}

/** Altura no formato "1,81 m" (métrico) ou "5'11\"" (imperial). */
export function formatarAltura(cm: number, unidades: Unidades = 'metrico'): string {
  if (unidades === 'imperial') {
    const totalPolegadas = cmParaPolegadas(cm);
    const pes = Math.floor(totalPolegadas / 12);
    const polegadas = Math.round(totalPolegadas - pes * 12);
    return `${pes}'${polegadas}"`;
  }
  return `${(cm / 100).toFixed(2).replace('.', ',')} m`;
}

export function formatarMedida(cm: number, unidades: Unidades = 'metrico', casas = 1): string {
  if (unidades === 'imperial') return `${cmParaPolegadas(cm).toFixed(casas).replace('.', ',')} in`;
  return `${cm.toFixed(casas).replace('.', ',')} cm`;
}

export function formatarVolume(kg: number, unidades: Unidades = 'metrico'): string {
  if (unidades === 'imperial') return `${Math.round(kgParaLb(kg)).toLocaleString('pt-BR')} lb`;
  return `${Math.round(kg).toLocaleString('pt-BR')} kg`;
}

export function formatarLiquido(ml: number, unidades: Unidades = 'metrico'): string {
  if (unidades === 'imperial') {
    const oncas = ml / 29.5735;
    return `${oncas.toFixed(0)} fl oz`;
  }
  return `${(ml / 1000).toFixed(2).replace('.', ',')} L`;
}

/** Valor de partida para inputs de carga quando o usuário usa libras. */
export function cargaParaEntrada(kg: number, unidades: Unidades = 'metrico'): number {
  return unidades === 'imperial' ? Number(kgParaLb(kg).toFixed(1)) : kg;
}

export function cargaParaInterno(valor: number, unidades: Unidades = 'metrico'): number {
  return unidades === 'imperial' ? Number(lbParaKg(valor).toFixed(2)) : valor;
}
