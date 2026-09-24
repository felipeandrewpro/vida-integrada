import { useMemo, useState } from 'react';
import { Activity, Calculator, Droplets, Dumbbell, HeartPulse, Ruler, Scale, Target, Utensils } from 'lucide-react';
import { Card, Campo, Estatistica, Etiqueta, Segmentado, TituloSecao } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import {
  aguaDiariaMl,
  ajusteCalorico,
  caloriasDaSessao,
  cargaPorPercentualDe1Rm,
  calcularImc,
  calcularTmb,
  calcularUmRm,
  classificarImc,
  classificarPercentualGordura,
  distribuirRefeicoes,
  faixaPesoIdeal,
  fcMaxima,
  fibraDiariaG,
  percentualGorduraNavy,
  pesoIdealRobinson,
  zonasCardio,
} from '@/lib/calculadoras';
import { itensCalculadora, caloriasAtividade } from '@/lib/estatisticas';

type Aba = 'metabolismo' | 'imc' | 'gordura' | 'forca' | 'cardio' | 'hidratacao';

export default function Calculadoras() {
  const perfil = useAppStore((s) => s.perfil);
  const [aba, setAba] = useState<Aba>('metabolismo');

  // Estados independentes para simulação livre
  const [peso, setPeso] = useState(String(perfil?.pesoKg ?? 70));
  const [altura, setAltura] = useState(String(perfil?.alturaCm ?? 170));
  const [idade, setIdade] = useState(String(perfil?.idade ?? 30));
  const [sexo, setSexo] = useState<'masculino' | 'feminino'>(perfil?.sexo ?? 'feminino');
  const [fator, setFator] = useState('1.55');
  const [cintura, setCintura] = useState(String(perfil?.cinturaCm ?? 80));
  const [quadril, setQuadril] = useState(String(perfil?.quadrilCm ?? 100));
  const [pescoco, setPescoco] = useState(String(perfil?.pescocoCm ?? 35));
  const [carga, setCarga] = useState('80');
  const [reps, setReps] = useState('8');
  const [fcRepouso, setFcRepouso] = useState('65');
  const [atividade, setAtividade] = useState(itensCalculadora()[7].id);
  const [minutos, setMinutos] = useState('45');

  const numero = (v: string) => Number(v.replace(',', '.')) || 0;

  const tmb = calcularTmb({ sexo, pesoKg: numero(peso), alturaCm: numero(altura), idade: numero(idade), percentualGordura: null });
  const tdee = Math.round(tmb * numero(fator));
  const imc = calcularImc(numero(peso), numero(altura));
  const [pesoMin, pesoMax] = faixaPesoIdeal(numero(altura));
  const pg = percentualGorduraNavy({ sexo, alturaCm: numero(altura), cinturaCm: numero(cintura), pescocoCm: numero(pescoco), quadrilCm: numero(quadril) });
  const umRm = calcularUmRm(numero(carga), numero(reps));
  const fcmax = fcMaxima(numero(idade));
  const zonas = useMemo(() => zonasCardio(numero(idade), numero(fcRepouso)), [idade, fcRepouso]);
  const itemAtividade = itensCalculadora().find((i) => i.id === atividade);
  const kcalAtividade = itemAtividade ? caloriasAtividade(itemAtividade.mets, numero(peso), numero(minutos)) : 0;
  const ajustes = (['emagrecimento', 'recomposicao', 'manutencao', 'hipertrofia'] as const).map((objetivo) => ({
    objetivo,
    ...ajusteCalorico({ objetivo, percentualGordura: pg, sexo }),
  }));
  const distribuicaoExemplo = distribuirRefeicoes({
    refeicoes: perfil?.refeicoesPorDia ?? 4,
    calorias: tdee,
    proteinaG: Math.round(numero(peso) * 2),
    carboG: Math.round((tdee - Math.round(numero(peso) * 2) * 4 - numero(peso) * 0.8 * 9) / 4),
    gorduraG: Math.round(numero(peso) * 0.8),
    horarioTreino: perfil?.horarioTreino ?? 'noite',
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Calculadoras</h1>
        <p className="mt-0.5 text-xs texto-suave">
          Simule cenários com liberdade: metabolismo, composição corporal, força, cardio e hidratação. Os valores usam as mesmas fórmulas do seu plano.
        </p>
      </div>

      <Segmentado
        valor={aba}
        onChange={setAba}
        opcoes={[
          { valor: 'metabolismo', nome: 'Calorias' },
          { valor: 'imc', nome: 'IMC' },
          { valor: 'gordura', nome: '% gordura' },
          { valor: 'forca', nome: '1RM' },
          { valor: 'cardio', nome: 'Cardio' },
          { valor: 'hidratacao', nome: 'Água' },
        ]}
      />

      {aba !== 'imc' && aba !== 'hidratacao' ? (
        <Card className="grid gap-3 sm:grid-cols-4">
          <Campo rotulo="Peso" valor={peso} onChange={setPeso} tipo="number" passo={0.1} sufixo="kg" />
          <Campo rotulo="Altura" valor={altura} onChange={setAltura} tipo="number" sufixo="cm" />
          <Campo rotulo="Idade" valor={idade} onChange={setIdade} tipo="number" sufixo="anos" />
          <div>
            <span className="mb-1 block text-xs font-medium texto-suave">Sexo</span>
            <Segmentado valor={sexo} onChange={setSexo} opcoes={[{ valor: 'feminino' as const, nome: 'Fem' }, { valor: 'masculino' as const, nome: 'Masc' }]} />
          </div>
        </Card>
      ) : null}

      {aba === 'metabolismo' ? (
        <div className="space-y-4">
          <Card className="space-y-3">
            <TituloSecao icone={<Calculator size={14} />}>Gasto energético</TituloSecao>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Estatistica rotulo="TMB" valor={tmb} unidade="kcal" legenda="metabolismo basal" />
              <Estatistica rotulo="Gasto total" valor={tdee} unidade="kcal" legenda={`fator ${fator}`} />
              <Estatistica rotulo="Por treino" valor={caloriasDaSessao({ pesoKg: numero(peso), duracaoMin: 60, modalidade: 'musculacao', esforco: 7 })} unidade="kcal" legenda="musculação 60 min" />
              <Estatistica rotulo="Fibra/dia" valor={fibraDiariaG(tdee)} unidade="g" legenda="14 g por 1.000 kcal" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo rotulo="Fator de atividade" valor={fator} onChange={setFator} tipo="number" passo={0.005} ajuda="1,2 sedentário · 1,375 leve · 1,55 moderado · 1,725 intenso · 1,9 atleta" />
              <div className="rounded-2xl superficie p-3 text-[11px] texto-suave">
                A TMB usa Mifflin-St Jeor. Se você informar percentual de gordura no perfil, o app faz a média com Katch-McArdle (baseada em massa magra),
                o que reduz o erro da estimativa.
              </div>
            </div>
          </Card>

          <Card className="space-y-3">
            <TituloSecao icone={<Target size={14} />}>Calorias por objetivo</TituloSecao>
            <div className="grid gap-2 sm:grid-cols-2">
              {ajustes.map((ajuste) => (
                <div key={ajuste.objetivo} className="rounded-2xl superficie p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold capitalize">{ajuste.objetivo}</p>
                    <Etiqueta cor={ajuste.percentual < 0 ? 'brand' : ajuste.percentual > 0 ? 'azul' : 'neutro'}>{ajuste.rotulo}</Etiqueta>
                  </div>
                  <p className="numero mt-1 text-lg font-bold">{Math.round(tdee * (1 + ajuste.percentual))} kcal</p>
                  <p className="mt-0.5 text-[11px] texto-suave">{ajuste.descricao}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <TituloSecao icone={<Utensils size={14} />}>Distribuição por refeição (exemplo com seus horários)</TituloSecao>
            <div className="grid gap-2">
              {distribuicaoExemplo.map((dist) => (
                <div key={dist.nome} className="flex items-center justify-between rounded-2xl superficie px-3 py-2 text-xs">
                  <span className="texto-suave">
                    {dist.horario} · {dist.nome}
                  </span>
                  <span className="numero">
                    {dist.calorias} kcal · {dist.proteinaG} P / {dist.carboG} C / {dist.gorduraG} G
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : null}

      {aba === 'imc' ? (
        <div className="space-y-4">
          <Card className="space-y-3">
            <TituloSecao icone={<Ruler size={14} />}>Índice de massa corporal</TituloSecao>
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo rotulo="Peso" valor={peso} onChange={setPeso} tipo="number" passo={0.1} sufixo="kg" />
              <Campo rotulo="Altura" valor={altura} onChange={setAltura} tipo="number" sufixo="cm" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Estatistica rotulo="IMC" valor={imc} legenda={classificarImc(imc)} />
              <Estatistica rotulo="Faixa saudável" valor={`${pesoMin}–${pesoMax}`} unidade="kg" legenda="IMC 18,5 a 24,9" />
              <Estatistica rotulo="Peso ideal (Robinson)" valor={pesoIdealRobinson(sexo, numero(altura))} unidade="kg" legenda="referência antropométrica" />
              <Estatistica rotulo="Distância da faixa" valor={numero(peso) > pesoMax ? `+${Math.round((numero(peso) - pesoMax) * 10) / 10}` : numero(peso) < pesoMin ? `-${Math.round((pesoMin - numero(peso)) * 10) / 10}` : '0'} unidade="kg" legenda={numero(peso) >= pesoMin && numero(peso) <= pesoMax ? 'dentro da faixa' : 'ajuste necessário'} />
            </div>
            <div className="rounded-2xl superficie p-3 text-[11px] texto-suave">
              O IMC não distingue músculo de gordura: atletas podem ter IMC alto e ótima composição corporal, e pessoas sedentárias podem ter IMC normal
              com excesso de gordura. Use junto com cintura e percentual de gordura.
            </div>
          </Card>
        </div>
      ) : null}

      {aba === 'gordura' ? (
        <div className="space-y-4">
          <Card className="space-y-3">
            <TituloSecao icone={<Ruler size={14} />}>Percentual de gordura (método da Marinha)</TituloSecao>
            <div className="grid gap-3 sm:grid-cols-3">
              <Campo rotulo="Cintura (no umbigo)" valor={cintura} onChange={setCintura} tipo="number" passo={0.1} sufixo="cm" />
              <Campo rotulo="Pescoço" valor={pescoco} onChange={setPescoco} tipo="number" passo={0.1} sufixo="cm" />
              {sexo === 'feminino' ? <Campo rotulo="Quadril" valor={quadril} onChange={setQuadril} tipo="number" passo={0.1} sufixo="cm" /> : null}
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <Estatistica rotulo="Gordura estimada" valor={pg ?? '—'} unidade={pg ? '%' : ''} legenda={pg ? classificarPercentualGordura(sexo, pg) : 'informe as medidas'} />
              <Estatistica rotulo="Massa magra" valor={pg ? Math.round((numero(peso) * (1 - pg / 100)) * 10) / 10 : '—'} unidade="kg" legenda="músculo, osso, água e órgãos" />
              <Estatistica rotulo="Massa gorda" valor={pg ? Math.round((numero(peso) * (pg / 100)) * 10) / 10 : '—'} unidade="kg" legenda="a estimativa que queremos reduzir" />
            </div>
            <div className="rounded-2xl superficie p-3 text-[11px] texto-suave">
              Meça a cintura na altura do umbigo, relaxado, ao final de uma expiração normal. Pescoço abaixo da laringe. Faça sempre de manhã, antes de
              comer. O erro médio do método é de 3-4%, suficiente para acompanhar tendência.
            </div>
          </Card>
        </div>
      ) : null}

      {aba === 'forca' ? (
        <div className="space-y-4">
          <Card className="space-y-3">
            <TituloSecao icone={<Dumbbell size={14} />}>1RM estimado e tabela de cargas</TituloSecao>
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo rotulo="Carga utilizada" valor={carga} onChange={setCarga} tipo="number" passo={0.5} sufixo="kg" />
              <Campo rotulo="Repetições realizadas" valor={reps} onChange={setReps} tipo="number" ajuda="Válido entre 1 e 12 repetições" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Estatistica rotulo="1RM (Epley)" valor={umRm} unidade="kg" legenda="carga máxima estimada" />
              <Estatistica rotulo="5RM" valor={cargaPorPercentualDe1Rm(umRm, 5)} unidade="kg" legenda="força / hipertrofia" />
              <Estatistica rotulo="10RM" valor={cargaPorPercentualDe1Rm(umRm, 10)} unidade="kg" legenda="hipertrofia" />
              <Estatistica rotulo="15RM" valor={cargaPorPercentualDe1Rm(umRm, 15)} unidade="kg" legenda="resistência" />
            </div>
            <div className="grid gap-1.5">
              {[1, 2, 3, 5, 8, 10, 12, 15, 20].map((repeticoes) => (
                <div key={repeticoes} className="flex items-center justify-between rounded-xl superficie px-3 py-1.5 text-[11px]">
                  <span className="texto-suave">{repeticoes} repetições máximas</span>
                  <span className="numero font-semibold">{cargaPorPercentualDe1Rm(umRm, repeticoes)} kg</span>
                </div>
              ))}
            </div>
            <p className="text-[11px] texto-fraco">
              A fórmula de Epley perde precisão acima de 12 repetições (subestima). Use a estimativa como referência de progressão, não como prova de
              força máxima — testar 1RM exige supervisão e técnica sólida.
            </p>
          </Card>
        </div>
      ) : null}

      {aba === 'cardio' ? (
        <div className="space-y-4">
          <Card className="space-y-3">
            <TituloSecao icone={<HeartPulse size={14} />}>Zonas de treino (Karvonen)</TituloSecao>
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo rotulo="Frequência cardíaca de repouso" valor={fcRepouso} onChange={setFcRepouso} tipo="number" sufixo="bpm" ajuda="Meça ao acordar, ainda deitado" />
              <Estatistica rotulo="FC máxima (Tanaka)" valor={fcmax} unidade="bpm" legenda="208 - 0,7 × idade" />
            </div>
            <div className="grid gap-1.5">
              {zonas.map((zona) => (
                <div key={zona.nome} className="rounded-2xl superficie px-3 py-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">{zona.nome}</span>
                    <span className="numero texto-suave">
                      {zona.min} – {zona.max} bpm
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] texto-suave">{zona.descricao}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <TituloSecao icone={<Activity size={14} />}>Gasto calórico por atividade</TituloSecao>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <span className="mb-1 block text-xs font-medium texto-suave">Atividade</span>
                <select value={atividade} onChange={(e) => setAtividade(e.target.value)} className="w-full rounded-2xl superficie bg-transparent px-3 py-2.5 text-sm outline-none">
                  {itensCalculadora().map((item) => (
                    <option key={item.id} value={item.id} className="bg-[var(--fundo-elevado)]">
                      {item.nome}
                    </option>
                  ))}
                </select>
              </div>
              <Campo rotulo="Duração" valor={minutos} onChange={setMinutos} tipo="number" sufixo="min" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <Estatistica rotulo="Gasto estimado" valor={kcalAtividade} unidade="kcal" legenda="nesta sessão" />
              <Estatistica rotulo="MET" valor={itemAtividade?.mets ?? 0} legenda="intensidade relativa" />
              <Estatistica rotulo="Equivalente" valor={`${Math.round(kcalAtividade / 100) * 100}`} unidade="kcal" legenda={`${Math.round(kcalAtividade / 4)} g de carbo`} />
            </div>
            <p className="text-[11px] texto-fraco">
              Cálculo por MET (equivalente metabólico): kcal = MET × 3,5 × peso ÷ 200 × minutos. Relógios e esteiras superestimam em 10-25% — use como
              referência, não como licença alimentar.
            </p>
          </Card>
        </div>
      ) : null}

      {aba === 'hidratacao' ? (
        <div className="space-y-4">
          <Card className="space-y-3">
            <TituloSecao icone={<Droplets size={14} />}>Meta de hidratação</TituloSecao>
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo rotulo="Peso" valor={peso} onChange={setPeso} tipo="number" passo={0.1} sufixo="kg" />
              <Campo rotulo="Duração do treino" valor={minutos} onChange={setMinutos} tipo="number" sufixo="min" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Estatistica rotulo="Meta diária" valor={(aguaDiariaMl(numero(peso), numero(minutos)) / 1000).toFixed(2).replace('.', ',')} unidade="L" legenda="35 ml/kg + treino" />
              <Estatistica rotulo="Durante o treino" valor={Math.round(((numero(minutos) / 60) * 600) / 50) * 50} unidade="ml" legenda="500-750 ml por hora" />
              <Estatistica rotulo="Por refeição" valor={Math.round(aguaDiariaMl(numero(peso), numero(minutos)) / 10 / 50) * 50} unidade="ml" legenda="distribuído em 7-10 tomadas" />
              <Estatistica rotulo="Eletrólitos" valor={numero(minutos) > 60 ? 'Sim' : 'Opcional'} legenda="treinos acima de 60 min" />
            </div>
            <div className="rounded-2xl superficie p-3 text-[11px] texto-suave">
              Perder apenas 2% do peso em água reduz força e resistência. Sinais de desidratação: urina escura, boca seca, dor de cabeça e queda de
              desempenho. Em treinos longos ou dias quentes, adicione sódio (300-500 mg por litro).
            </div>
          </Card>
        </div>
      ) : null}

      <Card className="flex items-start gap-3">
        <Scale size={15} className="mt-0.5 shrink-0 text-brand-300" />
        <p className="text-[11px] texto-suave">
          Todas as fórmulas têm margem de erro de 5-15%. Use os resultados como ponto de partida e ajuste com os dados reais: peso médio, medidas e
          desempenho nos treinos.
        </p>
      </Card>
    </div>
  );
}
