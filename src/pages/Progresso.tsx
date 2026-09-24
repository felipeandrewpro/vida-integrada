import { useMemo, useState } from 'react';
import {
  Camera,
  ChevronDown,
  Dumbbell,
  LineChart,
  Plus,
  Ruler,
  Scale,
  Trash2,
  TrendingDown,
  TrendingUp,
  Target,
} from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart as ReLineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Botao, Campo, Card, Estatistica, Etiqueta, Modal, Progresso as BarraProgresso, Segmentado, TituloSecao, formatarNumero, numeroComSinal } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { mediaMovelPeso, pesosPorSemana, previsaoMeta, recordesPessoais, variacaoMedidas, volumeTotal } from '@/lib/estatisticas';
import { percentualGorduraNavy } from '@/lib/calculadoras';
import { urlDaFoto } from '@/lib/fotos';
import { useEffect } from 'react';
import type { FotoProgresso } from '@/types';
import { cargaParaEntrada, formatarPeso, formatarPesoNumero, lbParaKg, rotuloPeso } from '@/lib/unidades';

type Aba = 'peso' | 'medidas' | 'fotos' | 'recordes';

export default function Progresso() {
  const perfil = useAppStore((s) => s.perfil);
  const metas = useAppStore((s) => s.metas);
  const registrosPeso = useAppStore((s) => s.registrosPeso);
  const medidas = useAppStore((s) => s.medidas);
  const fotos = useAppStore((s) => s.fotos);
  const sessoes = useAppStore((s) => s.sessoes);
  const registrarPeso = useAppStore((s) => s.registrarPeso);
  const removerPeso = useAppStore((s) => s.removerPeso);
  const salvarMedidas = useAppStore((s) => s.salvarMedidas);
  const registrarFoto = useAppStore((s) => s.registrarFoto);
  const removerFoto = useAppStore((s) => s.removerFoto);

  const [aba, setAba] = useState<Aba>('peso');
  const [modalPeso, setModalPeso] = useState(false);
  const [modalMedidas, setModalMedidas] = useState(false);
  const unidades = useAppStore((s) => s.preferencias.unidades);
  const rotuloMassa = rotuloPeso(unidades);
  const [pesoInput, setPesoInput] = useState(() => String(cargaParaEntrada(perfil?.pesoKg ?? 0, unidades) || ''));
  const [pgInput, setPgInput] = useState('');
  const [dataInput, setDataInput] = useState(new Date().toISOString().slice(0, 10));
  const [observacao, setObservacao] = useState('');
  const [medidasForm, setMedidasForm] = useState({
    cinturaCm: '',
    quadrilCm: '',
    peitoCm: '',
    bracoCm: '',
    coxaCm: '',
    panturrilhaCm: '',
    ombroCm: '',
    abdomenCm: '',
  });

  const semanas = useMemo(() => pesosPorSemana(registrosPeso), [registrosPeso]);
  const seriePeso = useMemo(() => mediaMovelPeso(registrosPeso, 5), [registrosPeso]);
  const recordes = useMemo(() => recordesPessoais(sessoes), [sessoes]);
  const variacoes = useMemo(() => {
    if (medidas.length < 2) return {};
    const ordenadas = [...medidas].sort((a, b) => a.data.localeCompare(b.data));
    return variacaoMedidas(medidas, ordenadas[0].data, ordenadas[ordenadas.length - 1].data);
  }, [medidas]);

  const volumesPorSemana = useMemo(() => {
    const mapa = new Map<string, number>();
    for (const sessao of sessoes.filter((s) => s.concluida)) {
      const chave = sessao.data.slice(0, 7);
      mapa.set(chave, (mapa.get(chave) ?? 0) + sessao.volumeTotalKg);
    }
    return [...mapa.entries()].map(([mes, volume]) => ({ mes, volume: Math.round(volume) })).sort((a, b) => a.mes.localeCompare(b.mes)).slice(-6);
  }, [sessoes]);

  if (!perfil || !metas) {
    return (
      <Card>
        <p className="text-sm texto-suave">Complete seu perfil para acompanhar o progresso.</p>
      </Card>
    );
  }

  const pesoInicial = registrosPeso.length ? [...registrosPeso].sort((a, b) => a.data.localeCompare(b.data))[0].pesoKg : perfil.pesoKg;
  const previsao = previsaoMeta({
    pesoInicialKg: pesoInicial,
    pesoAtualKg: perfil.pesoKg,
    pesoMetaKg: perfil.pesoMetaKg,
    pesos: registrosPeso,
    kgPorSemanaPlanejado: metas.projecao.kgPorSemana,
  });
  const variacaoTotal = Math.round((perfil.pesoKg - pesoInicial) * 10) / 10;
  const pgEstimado =
    perfil.cinturaCm && perfil.pescocoCm
      ? percentualGorduraNavy({
          sexo: perfil.sexo,
          alturaCm: perfil.alturaCm,
          cinturaCm: perfil.cinturaCm,
          pescocoCm: perfil.pescocoCm,
          quadrilCm: perfil.quadrilCm,
        })
      : metas.percentualGorduraEstimado;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Progresso</h1>
          <p className="mt-0.5 text-xs texto-suave">Peso, medidas, fotos e recordes — os dados que mostram o que a balança esconde.</p>
        </div>
        <div className="flex gap-2">
          <Botao tamanho="sm" onClick={() => setModalPeso(true)} icone={<Plus size={14} />}>
            Registrar peso
          </Botao>
          <Botao tamanho="sm" variante="neutro" onClick={() => setModalMedidas(true)} icone={<Ruler size={14} />}>
            Medidas
          </Botao>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Estatistica
          rotulo="Peso atual"
          valor={formatarPesoNumero(perfil.pesoKg, unidades)}
          unidade={rotuloMassa}
          legenda={`${numeroComSinal(cargaParaEntrada(variacaoTotal, unidades))} ${rotuloMassa} desde o início`}
          icone={<Scale size={12} />}
        />
        <Estatistica rotulo="IMC" valor={metas.imc} legenda={metas.classificacaoImc} icone={<Target size={12} />} />
        <Estatistica rotulo="% gordura" valor={pgEstimado ?? '—'} unidade={pgEstimado ? '%' : ''} legenda="estimativa" icone={<TrendingDown size={12} />} />
        <Estatistica rotulo="Volume total" valor={formatarNumero(volumeTotal(sessoes.filter((s) => s.concluida)))} unidade="kg" legenda={`${sessoes.filter((s) => s.concluida).length} sessões`} icone={<Dumbbell size={12} />} />
      </div>

      {previsao ? (
        <Card className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Meta: {perfil.pesoMetaKg} kg</p>
              <p className="mt-0.5 text-[11px] texto-suave">{previsao.mensagem}</p>
            </div>
            <Etiqueta cor={previsao.noCaminho ? 'brand' : 'ambar'}>{previsao.noCaminho ? 'No caminho' : 'Ajustar'}</Etiqueta>
          </div>
          <BarraProgresso valor={previsao.progressoPct} altura={10} />
          <div className="flex items-center justify-between text-[11px] texto-fraco">
            <span>Início: {pesoInicial} kg</span>
            <span>{previsao.progressoPct}% do caminho</span>
            <span>Faltam {previsao.kgRestantes} kg (~{previsao.semanas} semanas)</span>
          </div>
        </Card>
      ) : null}

      <Segmentado
        valor={aba}
        onChange={setAba}
        opcoes={[
          { valor: 'peso', nome: 'Peso' },
          { valor: 'medidas', nome: 'Medidas' },
          { valor: 'fotos', nome: 'Fotos' },
          { valor: 'recordes', nome: 'Recordes' },
        ]}
      />

      {aba === 'peso' ? (
        <div className="space-y-4">
          <Card className="space-y-3">
            <TituloSecao icone={<LineChart size={14} />}>Tendência de peso (média móvel) e médias semanais</TituloSecao>
            {seriePeso.length < 2 ? (
              <p className="text-xs texto-suave">
                Registre o peso ao menos 3 vezes por semana. Uma pesagem isolada diz pouco: a tendência mostra o que está realmente acontecendo.
              </p>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={unidades === 'imperial' ? seriePeso.map((p) => ({ ...p, media: cargaParaEntrada(p.media, 'imperial') })) : seriePeso}>
                    <defs>
                      <linearGradient id="gradPeso" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#12d486" stopOpacity={0.45} />
                        <stop offset="100%" stopColor="#12d486" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="data" tick={{ fontSize: 10, fill: '#6d8688' }} tickFormatter={(v: string) => v.slice(5)} />
                    <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={{ fontSize: 10, fill: '#6d8688' }} width={32} />
                    <Tooltip
                      contentStyle={{ background: '#0c1c26', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }}
                      labelFormatter={(v) => `Data: ${v}`}
                      formatter={(v) => [`${v} ${rotuloMassa}`, 'Média móvel']}
                    />
                    <Area type="monotone" dataKey="media" stroke="#12d486" strokeWidth={2} fill="url(#gradPeso)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
            {semanas.length >= 2 ? (
              <div className="grid gap-2">
                {semanas.slice(-4).reverse().map((semana, i, lista) => {
                  const anterior = lista[i + 1];
                  const delta = anterior ? Math.round((semana.media - anterior.media) * 10) / 10 : null;
                  return (
                    <div key={semana.semana} className="flex items-center justify-between rounded-2xl superficie px-3 py-2 text-xs">
                      <span className="texto-suave">Semana de {semana.semana.slice(8)}/{semana.semana.slice(5, 7)} · {semana.registros} pesagens</span>
                      <span className="numero font-semibold">
                        {formatarPeso(semana.media, unidades)}{' '}
                        {delta !== null ? (
                          <span className={delta < 0 ? 'text-brand-300' : delta > 0 ? 'text-amber-200' : 'texto-fraco'}>
                            {' '}
                            ({numeroComSinal(cargaParaEntrada(delta, unidades))})
                          </span>
                        ) : null}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </Card>

          <Card className="space-y-2">
            <TituloSecao icone={<Scale size={14} />}>Histórico de pesagens</TituloSecao>
            {registrosPeso.length === 0 ? (
              <p className="text-xs texto-suave">Nenhuma pesagem registrada.</p>
            ) : (
              [...registrosPeso]
                .sort((a, b) => b.data.localeCompare(a.data))
                .slice(0, 12)
                .map((registro) => (
                  <div key={registro.id} className="flex items-center justify-between gap-2 rounded-2xl superficie px-3 py-2 text-xs">
                    <span className="texto-suave">
                      {new Date(registro.data).toLocaleDateString('pt-BR')}
                      {registro.observacao ? ` · ${registro.observacao}` : ''}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="numero font-semibold">{formatarPeso(registro.pesoKg, unidades)}</span>
                      {registro.percentualGordura ? <span className="texto-fraco">{registro.percentualGordura}% GC</span> : null}
                      <button type="button" onClick={() => removerPeso(registro.id)} className="rounded-lg superficie p-1.5" aria-label="Remover pesagem">
                        <Trash2 size={12} />
                      </button>
                    </span>
                  </div>
                ))
            )}
          </Card>

          <Card className="space-y-3">
            <TituloSecao icone={<TrendingUp size={14} />}>Volume de treino por mês</TituloSecao>
            {volumesPorSemana.length === 0 ? (
              <p className="text-xs texto-suave">Registre treinos para ver a evolução do volume.</p>
            ) : (
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={volumesPorSemana}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="mes" tick={{ fontSize: 10, fill: '#6d8688' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#6d8688' }} width={44} tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} />
                    <Tooltip
                      contentStyle={{ background: '#0c1c26', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }}
                      formatter={(v) => [`${formatarNumero(Number(v))} kg`, 'Volume']}
                    />
                    <Bar dataKey="volume" fill="#27d986" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </div>
      ) : null}

      {aba === 'medidas' ? (
        <div className="space-y-4">
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <TituloSecao icone={<Ruler size={14} />}>Medidas atuais</TituloSecao>
              <Botao tamanho="sm" variante="neutro" onClick={() => setModalMedidas(true)} icone={<Plus size={13} />}>
                Nova medição
              </Botao>
            </div>
            {medidas.length === 0 ? (
              <p className="text-xs texto-suave">
                Meça cintura, quadril e braço uma vez por semana, sempre em jejum e sem contrair. A fita métrica mostra recomposição corporal que a
                balança não vê.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {(
                  [
                    ['cinturaCm', 'Cintura'],
                    ['abdomenCm', 'Abdômen'],
                    ['quadrilCm', 'Quadril'],
                    ['peitoCm', 'Peito'],
                    ['bracoCm', 'Braço'],
                    ['coxaCm', 'Coxa'],
                    ['panturrilhaCm', 'Panturrilha'],
                    ['ombroCm', 'Ombro'],
                  ] as const
                ).map(([campo, label]) => {
                  const ultima = [...medidas].sort((a, b) => b.data.localeCompare(a.data)).find((m) => typeof m[campo] === 'number');
                  const delta = variacoes[campo];
                  if (!ultima) return null;
                  return (
                    <Estatistica
                      key={campo}
                      rotulo={label}
                      valor={ultima[campo] as number}
                      unidade={unidades === 'imperial' ? 'in' : 'cm'}
                      legenda={typeof delta === 'number' ? `${numeroComSinal(delta)} cm no período` : 'primeira medição'}
                    />
                  );
                })}
              </div>
            )}
          </Card>

          {medidas.length >= 2 ? (
            <Card className="space-y-3">
              <TituloSecao icone={<LineChart size={14} />}>Evolução da cintura</TituloSecao>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ReLineChart data={[...medidas].filter((m) => m.cinturaCm).sort((a, b) => a.data.localeCompare(b.data))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="data" tick={{ fontSize: 10, fill: '#6d8688' }} tickFormatter={(v: string) => v.slice(5)} />
                    <YAxis tick={{ fontSize: 10, fill: '#6d8688' }} width={32} domain={['dataMin - 2', 'dataMax + 2']} />
                    <Tooltip contentStyle={{ background: '#0c1c26', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }} />
                    <Line type="monotone" dataKey="cinturaCm" stroke="#38bdf8" strokeWidth={2} dot={{ r: 3 }} />
                  </ReLineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          ) : null}

          <Card className="space-y-2">
            <p className="text-[11px] font-semibold uppercase texto-fraco">Histórico de medidas</p>
            {[...medidas]
              .sort((a, b) => b.data.localeCompare(a.data))
              .slice(0, 8)
              .map((m) => (
                <div key={m.id} className="rounded-2xl superficie px-3 py-2 text-[11px]">
                  <p className="font-semibold">{new Date(m.data).toLocaleDateString('pt-BR')}</p>
                  <p className="mt-0.5 texto-suave">
                    {[
                      m.cinturaCm ? `cintura ${m.cinturaCm}` : null,
                      m.abdomenCm ? `abdômen ${m.abdomenCm}` : null,
                      m.quadrilCm ? `quadril ${m.quadrilCm}` : null,
                      m.bracoCm ? `braço ${m.bracoCm}` : null,
                      m.coxaCm ? `coxa ${m.coxaCm}` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
              ))}
          </Card>
        </div>
      ) : null}

      {aba === 'fotos' ? (
        <div className="space-y-4">
          <Card className="space-y-3">
            <TituloSecao icone={<Camera size={14} />}>Fotos de progresso</TituloSecao>
            <p className="text-[11px] texto-suave">
              As fotos ficam salvas apenas neste dispositivo (armazenamento local do navegador) e nunca são enviadas para servidores. Tire sempre no
              mesmo ângulo, horário e iluminação.
            </p>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed p-4 text-xs texto-suave" style={{ borderColor: 'var(--borda-forte)' }}>
              <Camera size={15} />
              Adicionar foto do progresso
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const { salvarFoto } = await import('@/lib/fotos');
                  const chave = await salvarFoto(file);
                  registrarFoto({ data: new Date().toISOString().slice(0, 10), angulo: 'frente', blobKey: chave });
                }}
              />
            </label>
          </Card>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {[...fotos]
              .sort((a, b) => b.data.localeCompare(a.data))
              .map((foto) => (
                <FotoCard key={foto.id} foto={foto} onRemover={() => removerFoto(foto.id)} />
              ))}
          </div>
        </div>
      ) : null}

      {aba === 'recordes' ? (
        <div className="space-y-4">
          <Card className="space-y-2">
            <TituloSecao icone={<Dumbbell size={14} />}>Recordes pessoais (1RM estimado)</TituloSecao>
            {Object.values(recordes).length === 0 ? (
              <p className="text-xs texto-suave">Nenhum recorde ainda. Registre séries nos treinos para começar a acompanhar.</p>
            ) : (
              Object.values(recordes)
                .sort((a, b) => b.umRmEstimado - a.umRmEstimado)
                .map((recorde) => (
                  <div key={recorde.exercicioId} className="flex items-center justify-between gap-3 rounded-2xl superficie px-3 py-2.5">
                    <div>
                      <p className="text-sm font-medium">{recorde.nome}</p>
                      <p className="text-[11px] texto-fraco">
                        {recorde.cargaKg} kg × {recorde.reps} reps · {new Date(recorde.data).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <Etiqueta cor="azul">1RM ~{recorde.umRmEstimado} kg</Etiqueta>
                  </div>
                ))
            )}
          </Card>
        </div>
      ) : null}

      {/* Modal peso */}
      <Modal
        aberto={modalPeso}
        onFechar={() => setModalPeso(false)}
        titulo="Registrar peso"
        rodape={
          <Botao
            className="w-full"
            onClick={() => {
              registrarPeso({
                // entrada em lb é convertida para kg antes de salvar
                pesoKg: unidades === 'imperial' ? Number(lbParaKg(Number(pesoInput)).toFixed(2)) : Number(pesoInput),
                percentualGordura: pgInput ? Number(pgInput) : null,
                observacao: observacao || undefined,
                data: dataInput,
              });
              setModalPeso(false);
              setObservacao('');
              setPgInput('');
            }}
          >
            Salvar
          </Botao>
        }
      >
        <div className="grid gap-3">
          <Campo rotulo="Peso" valor={pesoInput} onChange={setPesoInput} tipo="number" passo={0.1} sufixo={rotuloMassa} />
          <Campo rotulo="Data" valor={dataInput} onChange={setDataInput} tipo="date" />
          <Campo rotulo="% de gordura (opcional)" valor={pgInput} onChange={setPgInput} tipo="number" passo={0.1} sufixo="%" />
          <Campo rotulo="Observação (opcional)" valor={observacao} onChange={setObservacao} placeholder="Ex.: jejum, após viagem, pós-treino" />
          <p className="text-[11px] texto-fraco">
            Pese sempre em jejum, depois de ir ao banheiro e com a mesma balança. A revisão semanal usa a média para decidir ajustes.
          </p>
        </div>
      </Modal>

      {/* Modal medidas */}
      <Modal
        aberto={modalMedidas}
        onFechar={() => setModalMedidas(false)}
        titulo="Registrar medidas"
        rodape={
          <Botao
            className="w-full"
            onClick={() => {
              salvarMedidas({
                data: dataInput,
                cinturaCm: medidasForm.cinturaCm ? Number(medidasForm.cinturaCm) : null,
                quadrilCm: medidasForm.quadrilCm ? Number(medidasForm.quadrilCm) : null,
                peitoCm: medidasForm.peitoCm ? Number(medidasForm.peitoCm) : null,
                bracoCm: medidasForm.bracoCm ? Number(medidasForm.bracoCm) : null,
                coxaCm: medidasForm.coxaCm ? Number(medidasForm.coxaCm) : null,
                panturrilhaCm: medidasForm.panturrilhaCm ? Number(medidasForm.panturrilhaCm) : null,
                ombroCm: medidasForm.ombroCm ? Number(medidasForm.ombroCm) : null,
                abdomenCm: medidasForm.abdomenCm ? Number(medidasForm.abdomenCm) : null,
              });
              setModalMedidas(false);
            }}
          >
            Salvar medidas
          </Botao>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo rotulo="Data" valor={dataInput} onChange={setDataInput} tipo="date" />
          {(
            [
              ['cinturaCm', 'Cintura (na altura do umbigo)'],
              ['abdomenCm', 'Abdômen (parte mais larga)'],
              ['quadrilCm', 'Quadril'],
              ['peitoCm', 'Peito'],
              ['bracoCm', 'Braço contraído'],
              ['coxaCm', 'Coxa'],
              ['panturrilhaCm', 'Panturrilha'],
              ['ombroCm', 'Ombro'],
            ] as const
          ).map(([campo, label]) => (
            <Campo
              key={campo}
              rotulo={label}
              valor={medidasForm[campo]}
              onChange={(v) => setMedidasForm((m) => ({ ...m, [campo]: v }))}
              tipo="number"
              passo={0.1}
              sufixo="cm"
            />
          ))}
        </div>
        <p className="mt-3 text-[11px] texto-fraco">
          Dica: cintura e abdômen são os melhores indicadores de gordura visceral. Meça sempre no mesmo ponto e sem contrair.
        </p>
      </Modal>

      <Card className="flex items-start gap-3">
        <ChevronDown size={15} className="mt-0.5 shrink-0 text-brand-300" />
        <p className="text-[11px] texto-suave">
          O peso flutua até 2 kg por dia por água, sódio, carboidrato e intestino. Use a média semanal e as medidas — o app faz esse cálculo
          automaticamente nas revisões.
        </p>
      </Card>
    </div>
  );
}

function FotoCard({ foto, onRemover }: { foto: FotoProgresso; onRemover: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let ativo = true;
    void urlDaFoto(foto.blobKey).then((u) => {
      if (ativo) setUrl(u);
    });
    return () => {
      ativo = false;
    };
  }, [foto.blobKey]);

  return (
    <div className="superficie overflow-hidden rounded-2xl">
      <div className="aspect-square w-full bg-[var(--superficie-forte)]">
        {url ? <img src={url} alt={`Foto ${foto.data}`} className="h-full w-full object-cover" /> : null}
      </div>
      <div className="flex items-center justify-between px-2.5 py-2 text-[11px]">
        <span className="texto-suave">{new Date(foto.data).toLocaleDateString('pt-BR')}</span>
        <button type="button" onClick={onRemover} className="rounded-lg superficie p-1.5" aria-label="Remover foto">
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}
