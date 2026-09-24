import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Dumbbell, HeartPulse, Rocket, Sparkles, Utensils } from 'lucide-react';
import type {
  EquipamentoId,
  GrupoMuscular,
  NivelAtividade,
  Objetivo,
  PadraoAlimentar,
  PerfilEquipamento,
  RestricaoAlimentar,
  RestricaoFisica,
  Sexo,
} from '@/types';
import { Botao, Campo, Card, Chip, Progresso, Seletor, juntarClasses } from '@/components/ui';
import { ROTULOS_EQUIPAMENTO, ROTULOS_EQUIPAMENTO_ITEM } from '@/lib/equipamentos';
import { NOMES_GRUPOS, EXERCICIOS } from '@/lib/exercicios';
import { calcularMetas } from '@/lib/calculadoras';
import { useAppStore, type NovoPerfil } from '@/store/useAppStore';

const OBJETIVOS: { valor: Objetivo; nome: string; descricao: string }[] = [
  { valor: 'emagrecimento', nome: 'Emagrecer', descricao: 'Perder gordura preservando massa muscular e força.' },
  { valor: 'hipertrofia', nome: 'Ganhar massa muscular', descricao: 'Aumentar músculo e força com superávit controlado.' },
  { valor: 'recomposicao', nome: 'Recomposição corporal', descricao: 'Perder gordura e ganhar músculo ao mesmo tempo.' },
  { valor: 'manutencao', nome: 'Manter e evoluir', descricao: 'Estabilidade de peso com ganho de força e saúde.' },
  { valor: 'saude', nome: 'Saúde e longevidade', descricao: 'Condicionamento, mobilidade e prevenção de doenças.' },
  { valor: 'performance', nome: 'Performance esportiva', descricao: 'Melhorar desempenho em corrida, luta, futebol ou crossfit.' },
];

const ATIVIDADES: { valor: NivelAtividade; nome: string; descricao: string }[] = [
  { valor: 'sedentario', nome: 'Sedentário', descricao: 'Trabalho sentado, pouco movimento fora da academia.' },
  { valor: 'leve', nome: 'Levemente ativo', descricao: 'Caminha um pouco, tarefas leves, 1-2 treinos por semana.' },
  { valor: 'moderado', nome: 'Moderadamente ativo', descricao: '3-5 treinos por semana e rotina com movimento.' },
  { valor: 'intenso', nome: 'Muito ativo', descricao: '6-7 treinos por semana ou trabalho físico.' },
  { valor: 'atleta', nome: 'Atleta / trabalho pesado', descricao: 'Treinos diários ou trabalho braçal intenso.' },
];

const RESTRICOES_FISICAS: { valor: RestricaoFisica; nome: string }[] = [
  { valor: 'nenhuma', nome: 'Nenhuma' },
  { valor: 'joelho', nome: 'Joelho' },
  { valor: 'lombar', nome: 'Lombar / coluna' },
  { valor: 'ombro', nome: 'Ombro' },
  { valor: 'punho_cotovelo', nome: 'Punho / cotovelo' },
  { valor: 'quadril', nome: 'Quadril' },
  { valor: 'tornozelo', nome: 'Tornozelo / pé' },
  { valor: 'cardiovascular', nome: 'Coração / pressão' },
  { valor: 'gestacao', nome: 'Gestação / pós-parto' },
];

const RESTRICOES_ALIMENTARES: { valor: RestricaoAlimentar; nome: string }[] = [
  { valor: 'lactose', nome: 'Lactose' },
  { valor: 'gluten', nome: 'Glúten' },
  { valor: 'frutos_do_mar', nome: 'Frutos do mar' },
  { valor: 'amendoim', nome: 'Amendoim' },
  { valor: 'ovos', nome: 'Ovos' },
  { valor: 'soja', nome: 'Soja' },
  { valor: 'castanhas', nome: 'Castanhas' },
  { valor: 'carne_vermelha', nome: 'Carne vermelha' },
  { valor: 'frango', nome: 'Frango' },
];

const PADROES: { valor: PadraoAlimentar; nome: string; descricao: string }[] = [
  { valor: 'onivoro', nome: 'Onívoro', descricao: 'Come de tudo: carnes, ovos, lácteos e vegetais.' },
  { valor: 'pescetariano', nome: 'Pescetariano', descricao: 'Peixes e frutos do mar, sem carnes.' },
  { valor: 'vegetariano', nome: 'Vegetariano', descricao: 'Sem carnes e peixes; ovos e lácteos liberados.' },
  { valor: 'vegano', nome: 'Vegano', descricao: 'Somente alimentos de origem vegetal.' },
];

const PASSOS = ['Boas-vindas', 'Seus dados', 'Objetivo', 'Rotina', 'Treino', 'Saúde', 'Alimentação', 'Revisão'];

export default function Onboarding() {
  const criarPerfil = useAppStore((s) => s.criarPerfil);
  const [passo, setPasso] = useState(0);
  const [dados, setDados] = useState<Omit<NovoPerfil, 'criadoEm' | 'atualizadoEm'>>({
    nome: '',
    sexo: 'feminino',
    idade: 30,
    pesoKg: 70,
    alturaCm: 170,
    percentualGordura: null,
    cinturaCm: null,
    quadrilCm: null,
    pescocoCm: null,
    nivelAtividade: 'moderado',
    experiencia: 'iniciante',
    objetivo: 'emagrecimento',
    diasPorSemana: 4,
    duracaoTreinoMin: 60,
    equipamento: 'academia_completa',
    equipamentosExtras: [],
    restricoes: ['nenhuma'],
    padraoAlimentar: 'onivoro',
    restricoesAlimentares: [],
    refeicoesPorDia: 4,
    horarioTreino: 'noite',
    pesoMetaKg: null,
    prazoSemanas: null,
    prioridades: [],
  });

  const atualizar = <K extends keyof typeof dados>(campo: K, valor: (typeof dados)[K]) => setDados((d) => ({ ...d, [campo]: valor }));

  const alternarLista = <T,>(lista: T[], item: T): T[] => (lista.includes(item) ? lista.filter((i) => i !== item) : [...lista, item]);

  const metas = useMemo(() => {
    try {
      return calcularMetas({
        sexo: dados.sexo,
        pesoKg: dados.pesoKg,
        alturaCm: dados.alturaCm,
        idade: dados.idade,
        percentualGordura: dados.percentualGordura,
        nivelAtividade: dados.nivelAtividade,
        objetivo: dados.objetivo,
        experiencia: dados.experiencia,
        refeicoesPorDia: dados.refeicoesPorDia,
        horarioTreino: dados.horarioTreino,
        pesoMetaKg: dados.pesoMetaKg,
        prazoSemanas: dados.prazoSemanas,
        diasPorSemana: dados.diasPorSemana,
        duracaoTreinoMin: dados.duracaoTreinoMin,
      });
    } catch {
      return null;
    }
  }, [dados]);

  const podeAvancar = (): boolean => {
    if (passo === 1) return dados.nome.trim().length >= 2 && dados.idade >= 12 && dados.idade <= 100 && dados.pesoKg >= 30 && dados.alturaCm >= 120;
    return true;
  };

  const finalizar = () => {
    const restricoes = dados.restricoes.length ? dados.restricoes : (['nenhuma'] as RestricaoFisica[]);
    criarPerfil({
      ...dados,
      nome: dados.nome.trim(),
      restricoes,
      percentualGordura: dados.percentualGordura ?? metas?.percentualGorduraEstimado ?? null,
    });
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 py-6">
      <header className="mb-5">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-2xl botao-primario">
            <Dumbbell size={20} />
          </span>
          <div>
            <p className="text-base font-bold leading-tight">Vida Integrada</p>
            <p className="text-[11px] texto-fraco">Seu plano personalizado em 2 minutos</p>
          </div>
        </div>
        <div className="flex items-center justify-between text-[11px] texto-fraco">
          <span>
            Etapa {passo + 1} de {PASSOS.length} · {PASSOS[passo]}
          </span>
          <span>{Math.round(((passo + 1) / PASSOS.length) * 100)}%</span>
        </div>
        <div className="mt-2">
          <Progresso valor={passo + 1} max={PASSOS.length} />
        </div>
      </header>

      <div className="flex-1 space-y-4">
        {passo === 0 ? (
          <Card className="space-y-4">
            <h1 className="text-xl font-bold leading-tight">Um app só seu: treino, comida e progresso no mesmo lugar.</h1>
            <p className="text-sm texto-suave">
              Aqui o plano é montado a partir dos <strong>seus</strong> dados: peso, altura, idade, rotina, experiência, equipamentos disponíveis e
              restrições. Nada de treino genérico copiado da internet.
            </p>
            <div className="grid gap-2.5">
              {[
                { icone: <Dumbbell size={16} />, titulo: 'Treinos personalizados', texto: 'Divisão, séries, repetições, descanso e carga inicial calculada por peso corporal e nível.' },
                { icone: <Utensils size={16} />, titulo: 'Plano alimentar sob medida', texto: 'Calorias, macros e refeições montadas com comida de verdade, respeitando suas restrições.' },
                { icone: <Sparkles size={16} />, titulo: 'Dicas por objetivo', texto: 'Emagrecimento, hipertrofia, sono, recuperação, suplementos e mais — com nível de evidência.' },
                { icone: <HeartPulse size={16} />, titulo: 'Revisões semanal e mensal', texto: 'O app lê seus dados e ajusta calorias, volume e cardio toda semana e todo mês.' },
              ].map((item) => (
                <div key={item.titulo} className="flex gap-3 rounded-2xl superficie p-3">
                  <span className="mt-0.5 text-brand-300">{item.icone}</span>
                  <div>
                    <p className="text-sm font-semibold">{item.titulo}</p>
                    <p className="mt-0.5 text-xs texto-suave">{item.texto}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[11px] texto-fraco">
              Seus dados ficam salvos apenas no seu dispositivo. O app é educativo e não substitui avaliação médica ou nutricional.
            </p>
          </Card>
        ) : null}

        {passo === 1 ? (
          <Card className="space-y-3">
            <h2 className="text-base font-bold">Como podemos te chamar?</h2>
            <Campo rotulo="Nome" valor={dados.nome} onChange={(v) => atualizar('nome', v)} placeholder="Ex.: Ana" />
            <Seletor rotulo="Sexo biológico (usado nas fórmulas metabólicas)" valor={dados.sexo} opcoes={[{ valor: 'feminino' as Sexo, nome: 'Feminino' }, { valor: 'masculino' as Sexo, nome: 'Masculino' }]} onChange={(v) => atualizar('sexo', v)} />
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo="Idade" valor={dados.idade} onChange={(v) => atualizar('idade', Number(v) || 0)} tipo="number" sufixo="anos" />
              <Campo rotulo="Altura" valor={dados.alturaCm} onChange={(v) => atualizar('alturaCm', Number(v) || 0)} tipo="number" sufixo="cm" />
              <Campo rotulo="Peso atual" valor={dados.pesoKg} onChange={(v) => atualizar('pesoKg', Number(v) || 0)} tipo="number" passo={0.1} sufixo="kg" />
              <Campo rotulo="% de gordura (opcional)" valor={dados.percentualGordura ?? ''} onChange={(v) => atualizar('percentualGordura', v === '' ? null : Number(v))} tipo="number" passo={0.1} sufixo="%" ajuda="Deixe vazio para estimarmos" />
            </div>
            <details className="rounded-2xl superficie p-3">
              <summary className="cursor-pointer text-xs font-semibold texto-suave">Tenho medidas em casa (melhora a precisão)</summary>
              <div className="mt-3 grid grid-cols-3 gap-3">
                <Campo rotulo="Cintura" valor={dados.cinturaCm ?? ''} onChange={(v) => atualizar('cinturaCm', v === '' ? null : Number(v))} tipo="number" sufixo="cm" />
                <Campo rotulo="Quadril" valor={dados.quadrilCm ?? ''} onChange={(v) => atualizar('quadrilCm', v === '' ? null : Number(v))} tipo="number" sufixo="cm" />
                <Campo rotulo="Pescoço" valor={dados.pescocoCm ?? ''} onChange={(v) => atualizar('pescocoCm', v === '' ? null : Number(v))} tipo="number" sufixo="cm" />
              </div>
            </details>
          </Card>
        ) : null}

        {passo === 2 ? (
          <Card className="space-y-3">
            <h2 className="text-base font-bold">Qual é o seu objetivo principal?</h2>
            <Seletor rotulo="Objetivo" valor={dados.objetivo} opcoes={OBJETIVOS} onChange={(v) => atualizar('objetivo', v)} />
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo="Meta de peso (opcional)" valor={dados.pesoMetaKg ?? ''} onChange={(v) => atualizar('pesoMetaKg', v === '' ? null : Number(v))} tipo="number" passo={0.5} sufixo="kg" />
              <Campo rotulo="Prazo (opcional)" valor={dados.prazoSemanas ?? ''} onChange={(v) => atualizar('prazoSemanas', v === '' ? null : Number(v))} tipo="number" sufixo="semanas" />
            </div>
            {metas?.projecao.alerta ? (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">{metas.projecao.alerta}</div>
            ) : metas ? (
              <div className="rounded-2xl superficie p-3 text-xs texto-suave">
                Projeção: <strong className="text-brand-300">{metas.projecao.kgPorSemana} kg/semana</strong> — cerca de {metas.projecao.semanasEstimadas} semanas para
                atingir a meta. Se preferir, deixe a meta em branco e foque só em composição corporal.
              </div>
            ) : null}
          </Card>
        ) : null}

        {passo === 3 ? (
          <Card className="space-y-3">
            <h2 className="text-base font-bold">Como é a sua rotina?</h2>
            <Seletor rotulo="Nível de atividade fora do treino" valor={dados.nivelAtividade} opcoes={ATIVIDADES} onChange={(v) => atualizar('nivelAtividade', v)} />
            <div className="space-y-2">
              <span className="text-xs font-medium texto-suave">Quantos dias por semana você consegue treinar?</span>
              <div className="flex flex-wrap gap-2">
                {[2, 3, 4, 5, 6].map((n) => (
                  <Chip key={n} ativo={dados.diasPorSemana === n} onClick={() => atualizar('diasPorSemana', n)}>
                    {n} dias
                  </Chip>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <span className="text-xs font-medium texto-suave">Tempo disponível por sessão: {dados.duracaoTreinoMin} min</span>
              <input type="range" min={30} max={120} step={5} value={dados.duracaoTreinoMin} onChange={(e) => atualizar('duracaoTreinoMin', Number(e.target.value))} className="w-full" />
            </div>
            <Seletor
              rotulo="Horário em que costuma treinar"
              valor={dados.horarioTreino}
              opcoes={[
                { valor: 'manha' as const, nome: 'Manhã' },
                { valor: 'tarde' as const, nome: 'Tarde' },
                { valor: 'noite' as const, nome: 'Noite' },
              ]}
              onChange={(v) => atualizar('horarioTreino', v)}
              ajuda="Usamos isso para distribuir o carboidrato nas refeições de pré e pós-treino."
            />
          </Card>
        ) : null}

        {passo === 4 ? (
          <Card className="space-y-3">
            <h2 className="text-base font-bold">Sua experiência e onde vai treinar</h2>
            <Seletor
              rotulo="Experiência com musculação"
              valor={dados.experiencia}
              opcoes={[
                { valor: 'iniciante' as const, nome: 'Iniciante', descricao: 'Menos de 6 meses de treino consistente.' },
                { valor: 'intermediario' as const, nome: 'Intermediário', descricao: '6 meses a 3 anos treinando.' },
                { valor: 'avancado' as const, nome: 'Avançado', descricao: 'Mais de 3 anos com progressão de carga.' },
              ]}
              onChange={(v) => atualizar('experiencia', v)}
            />
            <Seletor
              rotulo="Local e equipamentos"
              valor={dados.equipamento}
              opcoes={(Object.keys(ROTULOS_EQUIPAMENTO) as PerfilEquipamento[]).map((chave) => ({
                valor: chave,
                nome: ROTULOS_EQUIPAMENTO[chave].nome,
                descricao: ROTULOS_EQUIPAMENTO[chave].descricao,
              }))}
              onChange={(v) => atualizar('equipamento', v)}
            />
            <details className="rounded-2xl superficie p-3">
              <summary className="cursor-pointer text-xs font-semibold texto-suave">Tenho equipamentos extras em casa</summary>
              <div className="mt-3 flex flex-wrap gap-2">
                {(['halter', 'elastico', 'banco', 'barra_fixa', 'kettlebell', 'bola_suica', 'ab_wheel', 'colchonete', 'pular_corda'] as EquipamentoId[]).map((eq) => (
                  <Chip key={eq} ativo={dados.equipamentosExtras.includes(eq)} onClick={() => atualizar('equipamentosExtras', alternarLista(dados.equipamentosExtras, eq))}>
                    {ROTULOS_EQUIPAMENTO_ITEM[eq]}
                  </Chip>
                ))}
              </div>
            </details>
          </Card>
        ) : null}

        {passo === 5 ? (
          <Card className="space-y-3">
            <h2 className="text-base font-bold">Saúde, dores e prioridades</h2>
            <p className="text-xs texto-suave">
              Se você tem dor ou limitação, o app remove automaticamente exercícios que costumam agravar o quadro. Isso não substitui avaliação de
              fisioterapeuta ou médico.
            </p>
            <div className="flex flex-wrap gap-2">
              {RESTRICOES_FISICAS.map((r) => (
                <Chip
                  key={r.valor}
                  ativo={dados.restricoes.includes(r.valor)}
                  onClick={() => {
                    if (r.valor === 'nenhuma') atualizar('restricoes', ['nenhuma']);
                    else atualizar('restricoes', alternarLista(dados.restricoes.filter((x) => x !== 'nenhuma'), r.valor));
                  }}
                >
                  {r.nome}
                </Chip>
              ))}
            </div>
            <div className="space-y-2">
              <span className="text-xs font-medium texto-suave">Quer priorizar algum grupo muscular? (opcional)</span>
              <div className="flex flex-wrap gap-2">
                {(['gluteos', 'peito', 'costas', 'ombros', 'biceps', 'triceps', 'quadriceps', 'posterior', 'core'] as GrupoMuscular[]).map((g) => (
                  <Chip key={g} ativo={dados.prioridades.includes(g)} onClick={() => atualizar('prioridades', alternarLista(dados.prioridades, g))}>
                    {NOMES_GRUPOS[g]}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="rounded-2xl superficie p-3 text-xs texto-suave">
              Bibliografia atual: <strong className="text-brand-300">{EXERCICIOS.length} exercícios</strong> cadastrados com execução, dicas e contraindicações.
            </div>
          </Card>
        ) : null}

        {passo === 6 ? (
          <Card className="space-y-3">
            <h2 className="text-base font-bold">Como você come?</h2>
            <Seletor rotulo="Padrão alimentar" valor={dados.padraoAlimentar} opcoes={PADROES} onChange={(v) => atualizar('padraoAlimentar', v)} />
            <div className="space-y-2">
              <span className="text-xs font-medium texto-suave">Restrições e intolerâncias</span>
              <div className="flex flex-wrap gap-2">
                {RESTRICOES_ALIMENTARES.map((r) => (
                  <Chip key={r.valor} ativo={dados.restricoesAlimentares.includes(r.valor)} onClick={() => atualizar('restricoesAlimentares', alternarLista(dados.restricoesAlimentares, r.valor))}>
                    {r.nome}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <span className="text-xs font-medium texto-suave">Quantas refeições por dia você prefere?</span>
              <div className="flex flex-wrap gap-2">
                {[3, 4, 5, 6].map((n) => (
                  <Chip key={n} ativo={dados.refeicoesPorDia === n} onClick={() => atualizar('refeicoesPorDia', n)}>
                    {n} refeições
                  </Chip>
                ))}
              </div>
            </div>
            <p className="text-[11px] texto-fraco">
              O plano usa alimentos comuns no Brasil (arroz, feijão, frango, ovos, aveia, pão, frutas) e calcula porções em gramas e medidas caseiras.
            </p>
          </Card>
        ) : null}

        {passo === 7 && metas ? (
          <div className="space-y-4">
            <Card className="space-y-3">
              <div className="flex items-center gap-2 text-brand-300">
                <Rocket size={18} />
                <h2 className="text-base font-bold text-[var(--texto)]">Tudo pronto, {dados.nome.split(' ')[0]}!</h2>
              </div>
              <p className="text-xs texto-suave">
                Estas são as metas calculadas para o seu perfil. Na revisão semanal o app ajusta tudo com base no seu peso, aderência e desempenho.
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  { rotulo: 'Calorias/dia', valor: `${metas.calorias}`, sub: `manutenção ${metas.tdee} kcal` },
                  { rotulo: 'Proteína', valor: `${metas.proteinaG} g`, sub: `${metas.proteinaPorKg} g/kg` },
                  { rotulo: 'Carboidrato', valor: `${metas.carboG} g`, sub: 'combustível do treino' },
                  { rotulo: 'Gordura', valor: `${metas.gorduraG} g`, sub: 'hormônios e saciedade' },
                  { rotulo: 'Água', valor: `${(metas.aguaMl / 1000).toFixed(1)} L`, sub: `fibra ${metas.fibraG} g` },
                  { rotulo: 'IMC', valor: `${metas.imc}`, sub: metas.classificacaoImc },
                ].map((item) => (
                  <div key={item.rotulo} className="rounded-2xl superficie p-3">
                    <p className="text-[11px] texto-fraco uppercase">{item.rotulo}</p>
                    <p className="numero text-lg font-bold">{item.valor}</p>
                    <p className="text-[11px] texto-suave">{item.sub}</p>
                  </div>
                ))}
              </div>
              {metas.observacoes.length ? (
                <ul className="space-y-1.5 rounded-2xl superficie p-3 text-[11px] texto-suave">
                  {metas.observacoes.map((obs) => (
                    <li key={obs} className="flex gap-2">
                      <span className="text-brand-300">•</span>
                      {obs}
                    </li>
                  ))}
                </ul>
              ) : null}
            </Card>
            <Card className="space-y-2 text-[11px] texto-fraco">
              <p className="text-xs font-semibold texto-suave">Antes de começar</p>
              <p>
                Este app tem finalidade educacional e não substitui consulta com médico, nutricionista ou educador físico. Em caso de dor, tontura,
                pressão alta ou gestação, procure orientação profissional.
              </p>
            </Card>
          </div>
        ) : null}
      </div>

      <footer className="mt-5 flex items-center gap-3">
        {passo > 0 ? (
          <Botao variante="neutro" onClick={() => setPasso((p) => Math.max(0, p - 1))} icone={<ArrowLeft size={16} />}>
            Voltar
          </Botao>
        ) : null}
        {passo < PASSOS.length - 1 ? (
          <Botao className={juntarClasses('flex-1')} disabled={!podeAvancar()} onClick={() => setPasso((p) => p + 1)}>
            Continuar
            <ArrowRight size={16} />
          </Botao>
        ) : (
          <Botao className="flex-1" onClick={finalizar} icone={<Check size={16} />}>
            Criar meu plano
          </Botao>
        )}
      </footer>
    </div>
  );
}
