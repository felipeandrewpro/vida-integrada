import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Info,
  Lightbulb,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Botao, Card, Estatistica, Etiqueta, Modal, Segmentado, TituloSecao, formatarNumero, numeroComSinal } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { formatarDataBR } from '@/lib/estatisticas';
import { revisaoMensalPendente, revisaoSemanalPendente, objetivoSemanalRotulo } from '@/lib/revisoes';
import { OBJETIVOS_SEMANA_LABEL } from '@/lib/rotulos';
import type { CheckIn, RevisaoMensal } from '@/types';

type Aba = 'semanal' | 'mensal' | 'historico';

export default function Revisoes() {
  const estado = useAppStore();
  const [aba, setAba] = useState<Aba>('semanal');
  const [resultado, setResultado] = useState<{ tipo: 'semanal' | 'mensal'; dados: CheckIn | RevisaoMensal } | null>(null);
  const [processando, setProcessando] = useState(false);

  const perfil = estado.perfil;
  const metas = estado.metas;
  if (!perfil || !metas) {
    return (
      <Card>
        <p className="text-sm texto-suave">Complete seu perfil para usar as revisões.</p>
      </Card>
    );
  }

  const pendenteSemanal = revisaoSemanalPendente(estado);
  const pendenteMensal = revisaoMensalPendente(estado);
  const ultimaSemanal = [...estado.checkins].filter((c) => c.tipo === 'semanal').slice(-1)[0];
  const ultimaMensal = estado.revisoes.slice(-1)[0];

  const executarSemanal = () => {
    setProcessando(true);
    const checkin = estado.concluirCheckinSemanal();
    if (checkin) setResultado({ tipo: 'semanal', dados: checkin });
    setProcessando(false);
  };

  const executarMensal = () => {
    setProcessando(true);
    const revisao = estado.concluirRevisaoMensal();
    if (revisao) setResultado({ tipo: 'mensal', dados: revisao });
    setProcessando(false);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Revisões</h1>
        <p className="mt-0.5 text-xs texto-suave">
          Toda semana o app lê seus dados e ajusta calorias, volume de treino e cardio. Todo mês recalcula o metabolismo, fecha o mesociclo e define as
          metas do próximo ciclo.
        </p>
      </div>

      <Segmentado
        valor={aba}
        onChange={setAba}
        opcoes={[
          { valor: 'semanal', nome: 'Semanal' },
          { valor: 'mensal', nome: 'Mensal' },
          { valor: 'historico', nome: 'Histórico' },
        ]}
      />

      {aba === 'semanal' ? (
        <div className="space-y-4">
          <Card destaque className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-sm font-bold">
                  <ClipboardCheck size={16} className="text-brand-300" />
                  Revisão semanal
                </p>
                <p className="mt-1 text-[11px] texto-suave">{pendenteSemanal.motivo}</p>
              </div>
              <Etiqueta cor={pendenteSemanal.pendente ? 'ambar' : 'brand'}>{pendenteSemanal.pendente ? 'Pendente' : 'Em dia'}</Etiqueta>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Estatistica rotulo="Aderência treino" valor={`${estado.checkins.length ? ultimaSemanal?.aderenciaTreino ?? 0 : 0}%`} legenda="últimos 7 dias" />
              <Estatistica rotulo="Aderência dieta" valor={`${ultimaSemanal?.aderenciaNutricao ?? 0}%`} legenda="kcal e proteína na meta" />
              <Estatistica rotulo="Peso médio" valor={ultimaSemanal?.pesoMedioKg ?? perfil.pesoKg} unidade="kg" legenda={ultimaSemanal ? numeroComSinal(ultimaSemanal.variacaoPesoKg) + ' kg' : 'sem registro'} />
              <Estatistica rotulo="Volume" valor={formatarNumero(ultimaSemanal?.volumeTotalKg ?? 0)} unidade="kg" legenda={`${ultimaSemanal?.treinosFeitos ?? 0} treinos`} />
            </div>
            <div className="rounded-2xl superficie p-3">
              <p className="text-[11px] font-semibold uppercase texto-fraco">O que esta revisão vai avaliar</p>
              <ul className="mt-1.5 space-y-1 text-[11px] texto-suave">
                <li>• Peso médio da semana vs esperado para {objetivoSemanalRotulo(perfil.objetivo)}.</li>
                <li>• Aderência de treino e volume levantado por grupo muscular.</li>
                <li>• Média de calorias, proteína e hidratação dos registros.</li>
                <li>• Percepção de esforço e sinais de fadiga acumulada.</li>
              </ul>
            </div>
            <Botao className="w-full" disabled={processando} onClick={executarSemanal} icone={<RefreshCw size={15} />}>
              {pendenteSemanal.pendente ? 'Fazer revisão semanal agora' : 'Refazer revisão (extra)'}
            </Botao>
            <p className="text-[11px] texto-fraco">
              A revisão semanal gera automaticamente a próxima semana de treino com as cargas e o volume ajustados. Seus dados históricos ficam salvos
              para comparar tendências.
            </p>
          </Card>

          {ultimaSemanal ? <ResumoCheckin checkin={ultimaSemanal} /> : null}

          <Card className="space-y-2">
            <TituloSecao icone={<Lightbulb size={14} />}>Objetivo da semana por objetivo</TituloSecao>
            {OBJETIVOS_SEMANA_LABEL.map((item) => (
              <p key={item.objetivo} className={`flex gap-2 text-[11px] ${item.objetivo === perfil.objetivo ? 'text-brand-300' : 'texto-suave'}`}>
                <span>•</span>
                <span>
                  <strong>{item.nome}:</strong> {item.regra}
                </span>
              </p>
            ))}
          </Card>
        </div>
      ) : null}

      {aba === 'mensal' ? (
        <div className="space-y-4">
          <Card destaque className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-sm font-bold">
                  <CalendarDays size={16} className="text-brand-300" />
                  Revisão mensal
                </p>
                <p className="mt-1 text-[11px] texto-suave">{pendenteMensal.motivo}</p>
              </div>
              <Etiqueta cor={pendenteMensal.pendente ? 'ambar' : 'brand'}>{pendenteMensal.pendente ? 'Disponível' : 'Em dia'}</Etiqueta>
            </div>
            <div className="rounded-2xl superficie p-3 text-[11px] texto-suave">
              <p className="font-semibold uppercase texto-fraco">O que acontece na revisão mensal</p>
              <ul className="mt-1.5 space-y-1">
                <li>• Recalcula TMB e gasto diário com o seu novo peso (as calorias mudam conforme você muda).</li>
                <li>• Avalia composição corporal: gordura, massa magra, cintura e IMC.</li>
                <li>• Fecha o mesociclo, gera um novo com variação de exercícios e aplica deload a cada 3 meses.</li>
                <li>• Define metas mensuráveis para o próximo mês com base nos seus dados reais.</li>
                <li>• Registra PRs (recordes pessoais) e volume acumulado do mês.</li>
              </ul>
            </div>
            <Botao className="w-full" disabled={processando} onClick={executarMensal} icone={<CalendarCheck size={15} />}>
              {estado.checkins.length < 3 ? 'Fazer revisão mensal (recomendado após 4 semanas)' : 'Fazer revisão mensal agora'}
            </Botao>
          </Card>

          {ultimaMensal ? <ResumoRevisao revisao={ultimaMensal} /> : null}
        </div>
      ) : null}

      {aba === 'historico' ? (
        <div className="space-y-3">
          <Card className="space-y-2">
            <TituloSecao icone={<Activity size={14} />}>Resumo de aderência</TituloSecao>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Estatistica rotulo="Revisões semanais" valor={estado.checkins.length} legenda="feitas" />
              <Estatistica rotulo="Revisões mensais" valor={estado.revisoes.length} legenda="feitas" />
              <Estatistica
                rotulo="Aderência média treino"
                valor={`${estado.checkins.length ? Math.round(estado.checkins.reduce((a, c) => a + c.aderenciaTreino, 0) / estado.checkins.length) : 0}%`}
                legenda="histórico"
              />
              <Estatistica
                rotulo="Aderência média dieta"
                valor={`${estado.checkins.length ? Math.round(estado.checkins.reduce((a, c) => a + c.aderenciaNutricao, 0) / estado.checkins.length) : 0}%`}
                legenda="histórico"
              />
            </div>
          </Card>

          {[...estado.checkins].reverse().map((checkin) => (
            <Card key={checkin.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Semana {checkin.semana} · {formatarDataBR(checkin.data)}</p>
                <Etiqueta cor={checkin.aderenciaTreino >= 80 ? 'brand' : checkin.aderenciaTreino >= 60 ? 'azul' : 'ambar'}>
                  {checkin.aderenciaTreino}% treino
                </Etiqueta>
              </div>
              <p className="text-[11px] texto-suave">{checkin.resumo}</p>
              <div className="flex flex-wrap gap-1.5">
                {checkin.decisoes.slice(0, 3).map((decisao, i) => (
                  <Etiqueta key={`${decisao}-${i}`} cor="neutro">
                    {decisao.length > 68 ? `${decisao.slice(0, 68)}…` : decisao}
                  </Etiqueta>
                ))}
              </div>
            </Card>
          ))}

          {[...estado.revisoes].reverse().map((revisao) => (
            <Card key={revisao.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold capitalize">Revisão mensal · {revisao.mes}</p>
                <Etiqueta cor="violeta">mesociclo {revisao.mesociclo} → {revisao.novoMesociclo}</Etiqueta>
              </div>
              <p className="text-[11px] texto-suave">
                Peso {revisao.pesoInicialKg} → {revisao.pesoFinalKg} kg ({numeroComSinal(revisao.deltaPesoKg)} kg) · cintura {numeroComSinal(revisao.deltaCinturaCm)} cm · volume{' '}
                {formatarNumero(revisao.volumeTotalKg)} kg
              </p>
            </Card>
          ))}

          {estado.checkins.length === 0 && estado.revisoes.length === 0 ? (
            <Card>
              <p className="text-xs texto-suave">Nenhuma revisão registrada ainda. Faça a primeira na aba Semanal.</p>
            </Card>
          ) : null}
        </div>
      ) : null}

      <Card className="flex items-start gap-3">
        <Info size={15} className="mt-0.5 shrink-0 text-brand-300" />
        <p className="text-[11px] texto-suave">
          As revisões são o coração do Vida Integrada: elas transformam seus registros em decisões. Sem registro, a decisão vira chute — por isso o app
          pede peso 3x por semana e as refeições principais.
        </p>
      </Card>

      {/* Modal de resultado */}
      <Modal
        aberto={!!resultado}
        onFechar={() => setResultado(null)}
        titulo={resultado?.tipo === 'semanal' ? 'Revisão semanal concluída' : 'Revisão mensal concluída'}
        rodape={
          <Botao className="w-full" onClick={() => setResultado(null)}>
            Entendi, vamos à próxima semana
          </Botao>
        }
      >
        {resultado?.tipo === 'semanal' ? <ResumoCheckin checkin={resultado.dados as CheckIn} /> : null}
        {resultado?.tipo === 'mensal' ? <ResumoRevisao revisao={resultado.dados as RevisaoMensal} /> : null}
      </Modal>
    </div>
  );
}

function ResumoCheckin({ checkin }: { checkin: CheckIn }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Estatistica rotulo="Treinos" valor={`${checkin.treinosFeitos}/${checkin.treinosPlanejados}`} legenda={`${checkin.aderenciaTreino}% aderência`} />
        <Estatistica rotulo="Volume" valor={formatarNumero(checkin.volumeTotalKg)} unidade="kg" legenda="semana" />
        <Estatistica rotulo="Calorias médias" valor={checkin.kcalMedia || '—'} legenda="por dia registrado" />
        <Estatistica rotulo="Proteína média" valor={checkin.proteinaMedia || '—'} unidade="g" legenda="meta diária" />
      </div>

      {checkin.atualizacoes.length ? (
        <div className="rounded-2xl superficie p-3">
          <p className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase texto-fraco">
            <CheckCircle2 size={13} className="text-brand-300" /> O que os dados mostraram
          </p>
          <ul className="space-y-1 text-[11px] texto-suave">
            {checkin.atualizacoes.map((item, i) => (
              <li key={`${item}-${i}`}>• {item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {checkin.alertas.length ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3">
          <p className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase text-amber-200">
            <AlertTriangle size={13} /> Atenção
          </p>
          <ul className="space-y-1 text-[11px] text-amber-100">
            {checkin.alertas.map((item, i) => (
              <li key={`${item}-${i}`}>• {item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="rounded-2xl bg-brand-500/10 p-3">
        <p className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase text-brand-200">
          <Sparkles size={13} /> Ajustes aplicados na próxima semana
        </p>
        <ul className="space-y-1 text-[11px] text-brand-100">
          {checkin.decisoes.map((item, i) => (
            <li key={`${item}-${i}`}>• {item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ResumoRevisao({ revisao }: { revisao: RevisaoMensal }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Estatistica rotulo="Peso" valor={`${revisao.pesoInicialKg} → ${revisao.pesoFinalKg}`} unidade="kg" legenda={`${numeroComSinal(revisao.deltaPesoKg)} kg`} />
        <Estatistica rotulo="Cintura" valor={numeroComSinal(revisao.deltaCinturaCm)} unidade="cm" legenda="no mês" />
        <Estatistica rotulo="Massa magra" valor={numeroComSinal(revisao.deltaMassaMagraKg)} unidade="kg" legenda="estimativa" />
        <Estatistica rotulo="Volume" valor={formatarNumero(revisao.volumeTotalKg)} unidade="kg" legenda={`${revisao.aderenciaTreino}% aderência`} />
      </div>

      <div className="rounded-2xl superficie p-3">
        <p className="mb-1.5 text-[11px] font-semibold uppercase texto-fraco">Como foi o mês</p>
        <ul className="space-y-1 text-[11px] texto-suave">
          {revisao.narrativa.map((item, i) => (
            <li key={`${item}-${i}`}>• {item}</li>
          ))}
        </ul>
      </div>

      {revisao.prs.length ? (
        <div className="rounded-2xl superficie p-3">
          <p className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase texto-fraco">
            <Award size={13} className="text-amber-300" /> Recordes do mês
          </p>
          <ul className="space-y-1 text-[11px] texto-suave">
            {revisao.prs.map((pr) => (
              <li key={`${pr.exercicio}-${pr.data}`}>
                • {pr.exercicio}: {pr.cargaKg} kg em {formatarDataBR(pr.data)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="rounded-2xl bg-brand-500/10 p-3">
        <p className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase text-brand-200">
          <TrendingUp size={13} /> Metas do próximo mês
        </p>
        <ul className="space-y-1 text-[11px] text-brand-100">
          {revisao.metasProximoMes.map((item, i) => (
            <li key={`${item}-${i}`}>• {item}</li>
          ))}
        </ul>
      </div>

      {revisao.ajustes.length ? (
        <div className="rounded-2xl superficie p-3">
          <p className="mb-1.5 text-[11px] font-semibold uppercase texto-fraco">Ajustes técnicos aplicados</p>
          <ul className="space-y-1 text-[11px] texto-suave">
            {revisao.ajustes.map((item, i) => (
              <li key={`${item}-${i}`}>• {item}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
