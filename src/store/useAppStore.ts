import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  CheckIn,
  EstadoApp,
  FotoProgresso,
  MedidasCorporais,
  MetasNutricionais,
  Perfil,
  PlanoSemanal,
  RegistroAlimentar,
  RegistroPeso,
  RegistroSerie,
  RevisaoMensal,
  SessaoTreino,
} from '@/types';
import { calcularMetas, cargaInicialSugerida } from '@/lib/calculadoras';
import { aplicarProgressao, alternativasPara, gerarPlanoSemanal } from '@/lib/motorTreinos';
import { EXERCICIOS_POR_ID } from '@/lib/exercicios';
import { ALIMENTOS_POR_ID } from '@/lib/alimentos';
import { registrarAlimento } from '@/lib/motorNutricional';
import { avaliarConquistas, calcularMetricasBasicas, calcularNivel, XP_ACOES } from '@/lib/conquistas';
import { aderenciaTreino, chaveSemana, hoje, recordesPessoais } from '@/lib/estatisticas';
import { ajusteCaloricoDaRevisao, aplicarAjusteCalorico, gerarRevisaoMensal, gerarRevisaoSemanal } from '@/lib/revisoes';
import { criarEstadoInicial, exportarEstado, migrarEstado, validarImportacao } from '@/lib/persistencia';
import { removerFoto as apagarFotoBlob } from '@/lib/fotos';

export interface SessaoEmAndamento extends SessaoTreino {
  iniciadaEm: string;
  diaTreinoId: string;
}

export interface NovoPerfil extends Omit<Perfil, 'id' | 'criadoEm' | 'atualizadoEm'> {}

export interface EstadoStore extends EstadoApp {
  sessaoEmAndamento: SessaoEmAndamento | null;
  ultimaConquista: string | null;
  criarPerfil: (dados: NovoPerfil) => void;
  atualizarPerfil: (patch: Partial<Perfil>, opcoes?: { regenerarPlano?: boolean }) => void;
  recalcularMetas: (pesoAtualKg?: number) => void;
  gerarProximoPlano: (opcoes?: { ajustes?: string[]; focoExtra?: string; reiniciar?: boolean }) => void;
  substituirExercicio: (diaId: string, exercicioId: string, novoExercicioId: string) => void;
  ajustarSeries: (diaId: string, exercicioId: string, series: number) => void;
  iniciarSessao: (diaTreinoId: string) => SessaoEmAndamento | null;
  registrarSerie: (dados: { exercicioId: string; pesoKg: number; reps: number; rir?: number; aquecimento?: boolean; serie?: number }) => void;
  removerSerie: (exercicioId: string, serie: number) => void;
  atualizarEsforco: (esforco: number, humor?: string) => void;
  atualizarNotasSessao: (notas: string) => void;
  concluirSessao: (opcoes?: { duracaoMin?: number; notas?: string; esforco?: number; humor?: string }) => SessaoTreino | null;
  cancelarSessao: () => void;
  registrarRefeicao: (dados: { alimentoId: string; gramas: number; refeicao: string; data?: string; origem?: RegistroAlimentar['origem'] }) => void;
  registrarItensDoPlano: (itens: { alimentoId: string; gramas: number }[], refeicao: string, data?: string) => void;
  removerRegistroAlimentar: (id: string) => void;
  registrarAgua: (ml: number, data?: string) => void;
  definirAgua: (ml: number, data?: string) => void;
  registrarPeso: (dados: { pesoKg: number; percentualGordura?: number | null; observacao?: string; data?: string }) => void;
  removerPeso: (id: string) => void;
  salvarMedidas: (dados: Omit<MedidasCorporais, 'id'>) => void;
  registrarFoto: (foto: Omit<FotoProgresso, 'id'>) => void;
  removerFoto: (id: string) => void;
  concluirCheckinSemanal: () => CheckIn | null;
  concluirRevisaoMensal: () => RevisaoMensal | null;
  lerDica: (id: string) => void;
  alternarDicaFavorita: (id: string) => void;
  concluirTrilha: (id: string) => void;
  alternativasDeExercicio: (exercicioId: string) => string[];
  atualizarPreferencias: (patch: Partial<EstadoApp['preferencias']>) => void;
  verificarConquistas: () => string[];
  exportarDados: () => string;
  importarDados: (texto: string) => { ok: boolean; erro?: string };
  limparConquistaRecente: () => void;
  resetar: (manterPerfil?: boolean) => void;
}

/**
 * Armazenamento local com fallback em memória: em modo de navegação privada,
 * em testes automatizados ou quando o localStorage está bloqueado, o app
 * continua funcionando (sem persistir) em vez de quebrar.
 */
const memoriaFallback = new Map<string, string>();
const armazenamentoSeguro = createJSONStorage(() => {
  try {
    if (typeof localStorage !== 'undefined') {
      const teste = '__vida_integrada_teste__';
      localStorage.setItem(teste, '1');
      localStorage.removeItem(teste);
      return localStorage;
    }
  } catch {
    /* storage indisponível: usa memória */
  }
  return {
    getItem: (chave: string) => memoriaFallback.get(chave) ?? null,
    setItem: (chave: string, valor: string) => {
      memoriaFallback.set(chave, valor);
    },
    removeItem: (chave: string) => {
      memoriaFallback.delete(chave);
    },
  } as unknown as Storage;
});

function idAleatorio(prefixo: string): string {
  return `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function agora(): string {
  return new Date().toISOString();
}

/** Constrói o plano inicial completo (plano + progressão + cardio). */
function planoInicial(perfil: Perfil, sessoes: SessaoTreino[] = []): PlanoSemanal {
  const base = gerarPlanoSemanal(perfil, { semana: 1, mesociclo: 1, semanaNoMesociclo: 1 });
  return sessoes.length ? aplicarProgressao(base, perfil, sessoes) : base;
}

export const useAppStore = create<EstadoStore>()(
  persist(
    (set, get) => ({
      ...criarEstadoInicial(),
      sessaoEmAndamento: null,
      ultimaConquista: null,

      criarPerfil: (dados) => {
        const perfil: Perfil = {
          ...dados,
          id: idAleatorio('perfil'),
          criadoEm: agora(),
          atualizadoEm: agora(),
        };
        const metas = calcularMetas(perfil);
        const plano = planoInicial(perfil);
        set({
          perfil,
          metas,
          plano,
          historicoPlanos: [plano],
          onboardingConcluido: true,
          registrosPeso: [
            ...get().registrosPeso,
            { id: idAleatorio('peso'), data: hoje(), pesoKg: perfil.pesoKg, percentualGordura: perfil.percentualGordura ?? null, observacao: 'Peso inicial' },
          ],
        });
      },

      atualizarPerfil: (patch, opcoes) => {
        const atual = get().perfil;
        if (!atual) return;
        const perfil: Perfil = { ...atual, ...patch, atualizadoEm: agora() };
        const metas = calcularMetas(perfil);
        const deveRegerar = opcoes?.regenerarPlano ?? false;
        const plano = deveRegerar
          ? aplicarProgressao(
              gerarPlanoSemanal(perfil, {
                semana: get().plano?.semana ?? 1,
                mesociclo: get().plano?.mesociclo ?? 1,
                semanaNoMesociclo: get().plano?.semana ?? 1,
                ajustes: ['Plano regenerado após atualização do seu perfil.'],
              }),
              perfil,
              get().sessoes,
            )
          : get().plano;
        set({ perfil, metas, plano: plano ?? null });
      },

      recalcularMetas: (pesoAtualKg) => {
        const { perfil } = get();
        if (!perfil) return;
        const atualizado = pesoAtualKg ? { ...perfil, pesoKg: pesoAtualKg, atualizadoEm: agora() } : perfil;
        set({ perfil: atualizado, metas: calcularMetas(atualizado) });
      },

      gerarProximoPlano: (opcoes) => {
        const { perfil, plano, sessoes, historicoPlanos } = get();
        if (!perfil) return;
        const semanaAtual = opcoes?.reiniciar ? 1 : (plano?.semana ?? 0) + 1;
        const mesociclo = plano?.mesociclo ?? 1;
        const semanaNoMesociclo = ((semanaAtual - 1) % 4) + 1;
        const base = gerarPlanoSemanal(perfil, {
          semana: semanaAtual,
          mesociclo: opcoes?.reiniciar ? mesociclo + 1 : mesociclo,
          semanaNoMesociclo: opcoes?.reiniciar ? 1 : semanaNoMesociclo,
          ajustes: opcoes?.ajustes ?? [],
          focoExtra: opcoes?.focoExtra,
        });
        const comProgressao = aplicarProgressao(base, perfil, sessoes);
        set({
          plano: comProgressao,
          historicoPlanos: [...historicoPlanos, comProgressao].slice(-24),
        });
      },

      substituirExercicio: (diaId, exercicioId, novoExercicioId) => {
        const { perfil, plano } = get();
        if (!perfil || !plano) return;
        const novo = EXERCICIOS_POR_ID[novoExercicioId];
        if (!novo) return;
        const dias = plano.dias.map((dia) =>
          dia.id !== diaId
            ? dia
            : {
                ...dia,
                exercicios: dia.exercicios.map((ex) =>
                  ex.exercicioId !== exercicioId
                    ? ex
                    : {
                        ...ex,
                        exercicioId: novo.id,
                        nome: novo.nome,
                        grupoPrimario: novo.grupoPrimario,
                        cargaSugeridaKg: novo.cargaRelativa > 0
                          ? cargaInicialSugerida({
                              pesoCorporalKg: perfil.pesoKg,
                              cargaRelativa: novo.cargaRelativa,
                              experiencia: perfil.experiencia,
                              incrementoKg: novo.incrementoKg,
                              sexo: perfil.sexo,
                              compostos: novo.composto,
                            })
                          : undefined,
                        observacao: novo.unilateral ? 'Repetições por perna' : undefined,
                      },
                ),
                ajustes: [`Exercício trocado: ${EXERCICIOS_POR_ID[exercicioId]?.nome ?? exercicioId} → ${novo.nome}.`],
              },
        );
        set({ plano: { ...plano, dias, ajustes: [...plano.ajustes, `Substituição aplicada no dia ${plano.dias.find((d) => d.id === diaId)?.nome ?? ''}.`] } });
      },

      ajustarSeries: (diaId, exercicioId, series) => {
        const { plano } = get();
        if (!plano) return;
        const dias = plano.dias.map((dia) =>
          dia.id !== diaId
            ? dia
            : {
                ...dia,
                exercicios: dia.exercicios.map((ex) => (ex.exercicioId === exercicioId ? { ...ex, series: Math.max(1, Math.min(10, series)) } : ex)),
                volumeTotalSeries: dia.exercicios.reduce((acc, ex) => acc + (ex.exercicioId === exercicioId ? Math.max(1, Math.min(10, series)) : ex.series), 0),
              },
        );
        set({ plano: { ...plano, dias } });
      },

      iniciarSessao: (diaTreinoId) => {
        const { plano } = get();
        if (!plano) return null;
        const dia = plano.dias.find((d) => d.id === diaTreinoId) ?? plano.dias[0];
        if (!dia) return null;
        const sessao: SessaoEmAndamento = {
          id: idAleatorio('sessao'),
          data: hoje(),
          diaTreinoId: dia.id,
          nomeDia: dia.nome,
          foco: dia.foco,
          duracaoMin: 0,
          registros: [],
          volumeTotalKg: 0,
          seriesConcluidas: 0,
          esforcoPercebido: null,
          humor: null,
          notas: '',
          concluida: false,
          semana: plano.semana,
          iniciadaEm: agora(),
        };
        set({ sessaoEmAndamento: sessao });
        return sessao;
      },

      registrarSerie: ({ exercicioId, pesoKg, reps, rir, aquecimento, serie }) => {
        const sessao = get().sessaoEmAndamento;
        if (!sessao) return;
        const registros = [...sessao.registros];
        const existentesDoExercicio = registros.filter((r) => r.exercicioId === exercicioId && !r.aquecimento);
        const numeroSerie = serie ?? existentesDoExercicio.length + 1;
        const indice = registros.findIndex((r) => r.exercicioId === exercicioId && r.serie === numeroSerie && !!r.aquecimento === !!aquecimento);
        const registro: RegistroSerie = {
          id: indice >= 0 ? registros[indice].id : idAleatorio('serie'),
          exercicioId,
          serie: numeroSerie,
          pesoKg,
          reps,
          rir,
          concluida: true,
          aquecimento: aquecimento ?? false,
        };
        if (indice >= 0) registros[indice] = registro;
        else registros.push(registro);
        const pontos = registros.reduce((acc, r) => acc + (r.concluida && !r.aquecimento ? r.pesoKg * r.reps : 0), 0);
        set({
          sessaoEmAndamento: {
            ...sessao,
            registros,
            volumeTotalKg: Math.round(pontos),
            seriesConcluidas: registros.filter((r) => r.concluida && !r.aquecimento).length,
          },
        });
      },

      removerSerie: (exercicioId, serie) => {
        const sessao = get().sessaoEmAndamento;
        if (!sessao) return;
        const registros = sessao.registros
          .filter((r) => !(r.exercicioId === exercicioId && r.serie === serie))
          .map((r) => r);
        set({
          sessaoEmAndamento: {
            ...sessao,
            registros,
            volumeTotalKg: Math.round(registros.reduce((acc, r) => acc + (r.concluida && !r.aquecimento ? r.pesoKg * r.reps : 0), 0)),
            seriesConcluidas: registros.filter((r) => r.concluida && !r.aquecimento).length,
          },
        });
      },

      atualizarEsforco: (esforco, humor) => {
        const sessao = get().sessaoEmAndamento;
        if (!sessao) return;
        set({ sessaoEmAndamento: { ...sessao, esforcoPercebido: esforco, humor: humor ?? sessao.humor ?? null } });
      },

      atualizarNotasSessao: (notas) => {
        const sessao = get().sessaoEmAndamento;
        if (!sessao) return;
        set({ sessaoEmAndamento: { ...sessao, notas } });
      },

      concluirSessao: (opcoes) => {
        const { sessaoEmAndamento, sessoes, perfil } = get();
        if (!sessaoEmAndamento || !perfil) return null;
        const duracaoMin =
          opcoes?.duracaoMin ??
          Math.max(1, Math.round((Date.now() - new Date(sessaoEmAndamento.iniciadaEm).getTime()) / 60000));
        const concluida: SessaoTreino = {
          ...sessaoEmAndamento,
          duracaoMin,
          notas: opcoes?.notas ?? sessaoEmAndamento.notas,
          esforcoPercebido: opcoes?.esforco ?? sessaoEmAndamento.esforcoPercebido,
          humor: opcoes?.humor ?? sessaoEmAndamento.humor ?? null,
          concluida: true,
        };
        const novasSessoes = [...sessoes, concluida];
        set({
          sessoes: novasSessoes,
          sessaoEmAndamento: null,
          xp: get().xp + XP_ACOES.treinoConcluido,
          plano: get().plano ? aplicarProgressao(get().plano as PlanoSemanal, perfil, novasSessoes) : null,
        });
        get().verificarConquistas();
        return concluida;
      },

      cancelarSessao: () => set({ sessaoEmAndamento: null }),

      registrarRefeicao: ({ alimentoId, gramas, refeicao, data, origem }) => {
        const alimento = ALIMENTOS_POR_ID[alimentoId];
        if (!alimento) return;
        const registro = registrarAlimento({
          alimento,
          gramas,
          refeicao,
          data: data ?? hoje(),
          origem: origem ?? 'busca',
        });
        set({
          registrosAlimentares: [...get().registrosAlimentares, registro],
          xp: get().xp + XP_ACOES.registroRefeicao,
        });
        get().verificarConquistas();
      },

      registrarItensDoPlano: (itens, refeicao, data) => {
        const novos: RegistroAlimentar[] = [];
        for (const item of itens) {
          const alimento = ALIMENTOS_POR_ID[item.alimentoId];
          if (!alimento) continue;
          novos.push(registrarAlimento({ alimento, gramas: item.gramas, refeicao, data: data ?? hoje(), origem: 'plano' }));
        }
        if (!novos.length) return;
        set({
          registrosAlimentares: [...get().registrosAlimentares, ...novos],
          xp: get().xp + XP_ACOES.registroRefeicao,
        });
        get().verificarConquistas();
      },

      removerRegistroAlimentar: (id) => set({ registrosAlimentares: get().registrosAlimentares.filter((r) => r.id !== id) }),

      registrarAgua: (ml, data) => {
        const dia = data ?? hoje();
        const atual = get().hidratacao.find((h) => h.data === dia)?.ml ?? 0;
        const hidratacao = get().hidratacao.filter((h) => h.data !== dia);
        const novasMetas = atual + ml >= (get().metas?.aguaMl ?? 2500) && atual < (get().metas?.aguaMl ?? 2500);
        set({
          hidratacao: [...hidratacao, { data: dia, ml: Math.max(0, atual + ml) }],
          xp: get().xp + (novasMetas ? XP_ACOES.metaAgua : 0),
        });
        if (novasMetas) get().verificarConquistas();
      },

      definirAgua: (ml, data) => {
        const dia = data ?? hoje();
        const hidratacao = get().hidratacao.filter((h) => h.data !== dia);
        set({ hidratacao: [...hidratacao, { data: dia, ml: Math.max(0, ml) }] });
        get().verificarConquistas();
      },

      registrarPeso: ({ pesoKg, percentualGordura, observacao, data }) => {
        const dia = data ?? hoje();
        const registro: RegistroPeso = {
          id: idAleatorio('peso'),
          data: dia,
          pesoKg,
          percentualGordura: percentualGordura ?? null,
          observacao,
        };
        const registrosPeso = [...get().registrosPeso.filter((r) => r.data !== dia), registro];
        const perfil = get().perfil;
        set({ registrosPeso, xp: get().xp + XP_ACOES.registroPeso });
        if (perfil) {
          const atualizado = { ...perfil, pesoKg, atualizadoEm: agora() };
          set({ perfil: atualizado, metas: calcularMetas(atualizado) });
        }
        get().verificarConquistas();
      },

      removerPeso: (id) => set({ registrosPeso: get().registrosPeso.filter((r) => r.id !== id) }),

      salvarMedidas: (dados) => {
        const registro: MedidasCorporais = { ...dados, id: idAleatorio('medidas') };
        set({ medidas: [...get().medidas.filter((m) => m.data !== dados.data), registro] });
        get().verificarConquistas();
      },

      registrarFoto: (foto) => {
        const registro: FotoProgresso = { ...foto, id: idAleatorio('foto') };
        set({ fotos: [...get().fotos, registro] });
      },

      removerFoto: (id) => {
        const foto = get().fotos.find((f) => f.id === id);
        if (foto) void apagarFotoBlob(foto.blobKey);
        set({ fotos: get().fotos.filter((f) => f.id !== id) });
      },

      concluirCheckinSemanal: () => {
        const estado = get();
        if (!estado.perfil || !estado.metas) return null;
        const checkin = gerarRevisaoSemanal({
          perfil: estado.perfil,
          metas: estado.metas,
          plano: estado.plano,
          sessoes: estado.sessoes,
          registros: estado.registrosAlimentares,
          pesos: estado.registrosPeso,
          medidas: estado.medidas,
          hidratacao: estado.hidratacao,
          checkins: estado.checkins,
          revisoes: estado.revisoes,
        });
        const delta = ajusteCaloricoDaRevisao(checkin);
        const metas = aplicarAjusteCalorico(estado.metas, delta);
        set({
          checkins: [...estado.checkins, checkin],
          metas,
          ultimaRevisaoSemanal: checkin.data,
          xp: estado.xp + XP_ACOES.revisaoSemanal,
        });
        get().gerarProximoPlano({ ajustes: checkin.decisoes });
        get().verificarConquistas();
        return checkin;
      },

      concluirRevisaoMensal: () => {
        const estado = get();
        if (!estado.perfil || !estado.metas) return null;
        const revisao = gerarRevisaoMensal({
          perfil: estado.perfil,
          metas: estado.metas,
          plano: estado.plano,
          sessoes: estado.sessoes,
          registros: estado.registrosAlimentares,
          pesos: estado.registrosPeso,
          medidas: estado.medidas,
          hidratacao: estado.hidratacao,
          checkins: estado.checkins,
          revisoes: estado.revisoes,
        });
        const perfil = { ...estado.perfil, pesoKg: revisao.pesoFinalKg, atualizadoEm: agora() };
        if (revisao.percentualGorduraFinal !== null) perfil.percentualGordura = revisao.percentualGorduraFinal;
        const metas = calcularMetas(perfil);
        set({
          revisoes: [...estado.revisoes, revisao],
          metas,
          perfil,
          ultimaRevisaoMensal: revisao.geradoEm.slice(0, 10),
          xp: estado.xp + XP_ACOES.revisaoMensal,
        });
        get().gerarProximoPlano({ reiniciar: true, ajustes: revisao.ajustes });
        get().verificarConquistas();
        return revisao;
      },

      lerDica: (id) => {
        if (get().dicasLidas.includes(id)) return;
        set({ dicasLidas: [...get().dicasLidas, id], xp: get().xp + XP_ACOES.dicaLida });
        get().verificarConquistas();
      },

      alternarDicaFavorita: (id) => {
        const favoritas = get().dicasFavoritas;
        set({ dicasFavoritas: favoritas.includes(id) ? favoritas.filter((f) => f !== id) : [...favoritas, id] });
      },

      concluirTrilha: (id) => {
        if (get().trilhasConcluidas.includes(id)) return;
        set({ trilhasConcluidas: [...get().trilhasConcluidas, id], xp: get().xp + 200 });
        get().verificarConquistas();
      },

      alternativasDeExercicio: (exercicioId) => {
        const perfil = get().perfil;
        if (!perfil) return [];
        return alternativasPara(exercicioId, perfil).map((e) => e.id);
      },

      atualizarPreferencias: (patch) => set({ preferencias: { ...get().preferencias, ...patch } }),

      verificarConquistas: () => {
        const estado = get();
        if (!estado.perfil) return [];
        const recordes = recordesPessoais(estado.sessoes);
        const metricas = calcularMetricasBasicas(estado, {
          streakSemanas: 0,
          streakDias: 0,
          prs: Object.keys(recordes).length,
          aguaMetas: estado.hidratacao.filter((h) => h.ml >= (estado.metas?.aguaMl ?? 2500)).length,
        });
        // Sequências calculadas aqui para evitar dependência circular.
        const metasSemanais = Math.max(2, estado.perfil.diasPorSemana - 1);
        const porSemana = new Map<string, number>();
        for (const s of estado.sessoes.filter((x) => x.concluida)) {
          const chave = chaveSemana(s.data);
          porSemana.set(chave, (porSemana.get(chave) ?? 0) + 1);
        }
        let semanasSeguidas = 0;
        const cursor = new Date();
        for (let i = 0; i < 260; i++) {
          const d = new Date(cursor.getTime() - i * 7 * 86400000);
          const chave = chaveSemana(d);
          const treinos = porSemana.get(chave) ?? 0;
          if (treinos >= metasSemanais) semanasSeguidas += 1;
          else if (i === 0) continue;
          else break;
        }
        metricas.streakSemanas = semanasSeguidas;
        metricas.streakDias = aderenciaTreino(estado.sessoes, estado.perfil, 1) > 0 ? 1 : 0;

        const novas = avaliarConquistas(metricas, estado.conquistas.map((c) => c.id));
        if (!novas.length) return [];
        const xpGanho = novas.reduce((acc, c) => acc + c.xp, 0);
        set({
          conquistas: [...estado.conquistas, ...novas.map((c) => ({ id: c.id, data: agora() }))],
          xp: estado.xp + xpGanho,
          ultimaConquista: novas[novas.length - 1].id,
        });
        return novas.map((c) => c.id);
      },

      exportarDados: () => exportarEstado({ ...get(), sessaoEmAndamento: undefined, ultimaConquista: undefined } as unknown as EstadoApp),

      importarDados: (texto) => {
        const resultado = validarImportacao(texto);
        if (!resultado.ok) return { ok: false, erro: resultado.erro };
        const restaurado = resultado.estado;
        set({ ...restaurado, sessaoEmAndamento: null, ultimaConquista: null });
        return { ok: true };
      },

      limparConquistaRecente: () => set({ ultimaConquista: null }),

      resetar: (manterPerfil) => {
        const atual = get();
        if (manterPerfil && atual.perfil) {
          const metas = calcularMetas(atual.perfil);
          const plano = planoInicial(atual.perfil);
          set({
            ...criarEstadoInicial(),
            perfil: atual.perfil,
            metas,
            plano,
            historicoPlanos: [plano],
            onboardingConcluido: true,
            preferencias: atual.preferencias,
          });
        } else {
          set({ ...criarEstadoInicial(), sessaoEmAndamento: null, ultimaConquista: null });
        }
      },
    }),
    {
      name: 'vida-integrada-v1',
      version: 1,
      storage: armazenamentoSeguro,
      migrate: (persistido, versaoPersistida) => {
        const migrado = migrarEstado(persistido, versaoPersistida);
        return { ...migrado, sessaoEmAndamento: (persistido as { sessaoEmAndamento?: SessaoEmAndamento | null })?.sessaoEmAndamento ?? null, ultimaConquista: null };
      },
      partialize: (estado) => {
        const {
          criarPerfil: _c1, atualizarPerfil: _c2, recalcularMetas: _c3, gerarProximoPlano: _c4, substituirExercicio: _c5,
          ajustarSeries: _c6, iniciarSessao: _c7, registrarSerie: _c8, removerSerie: _c9, atualizarEsforco: _c10,
          atualizarNotasSessao: _c11, concluirSessao: _c12, cancelarSessao: _c13, registrarRefeicao: _c14,
          registrarItensDoPlano: _c15, removerRegistroAlimentar: _c16, registrarAgua: _c17, definirAgua: _c18,
          registrarPeso: _c19, removerPeso: _c20, salvarMedidas: _c21, registrarFoto: _c22, removerFoto: _c23,
          concluirCheckinSemanal: _c24, concluirRevisaoMensal: _c25, lerDica: _c26, alternarDicaFavorita: _c27,
          concluirTrilha: _c28, alternativasDeExercicio: _c29, atualizarPreferencias: _c30, verificarConquistas: _c31,
          exportarDados: _c32, importarDados: _c33, limparConquistaRecente: _c34, resetar: _c35,
          ...persistivel
        } = estado;
        return persistivel;
      },
    },
  ),
);

/** Seletores úteis. */
export const selecionarNivel = (estado: EstadoStore) => calcularNivel(estado.xp);

export const selecionarMetas = (estado: EstadoStore): MetasNutricionais | null => estado.metas;

export const selecionarPlanoAtual = (estado: EstadoStore): PlanoSemanal | null => estado.plano;

export const selecionarHidratacaoHoje = (estado: EstadoStore): number =>
  estado.hidratacao.find((h) => h.data === hoje())?.ml ?? 0;
