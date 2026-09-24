import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Database,
  Download,
  Info,
  Moon,
  RefreshCw,
  Save,
  Shield,
  Sun,
  Trash2,
  Upload,
  UserCog,
} from 'lucide-react';
import { Alternador, Botao, Campo, Card, Chip, Modal, Seletor, Segmentado, TituloSecao } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { EXERCICIOS } from '@/lib/exercicios';
import { ALIMENTOS } from '@/lib/alimentos';
import { DICAS } from '@/lib/dicas';
import { limparTodasAsFotos } from '@/lib/fotos';
import { tamanhoDosDados } from '@/lib/persistencia';
import { ROTULOS_EQUIPAMENTO } from '@/lib/equipamentos';
import type { GrupoMuscular, NivelAtividade, Objetivo, PadraoAlimentar, PerfilEquipamento, RestricaoAlimentar, RestricaoFisica } from '@/types';

const RESTRICOES_FISICAS: { valor: RestricaoFisica; nome: string }[] = [
  { valor: 'nenhuma', nome: 'Nenhuma' },
  { valor: 'joelho', nome: 'Joelho' },
  { valor: 'lombar', nome: 'Lombar' },
  { valor: 'ombro', nome: 'Ombro' },
  { valor: 'punho_cotovelo', nome: 'Punho/cotovelo' },
  { valor: 'quadril', nome: 'Quadril' },
  { valor: 'tornozelo', nome: 'Tornozelo' },
  { valor: 'cardiovascular', nome: 'Cardíaco' },
  { valor: 'gestacao', nome: 'Gestação' },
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

export default function Config() {
  const estado = useAppStore();
  const perfil = estado.perfil;
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [confirmarReset, setConfirmarReset] = useState(false);
  const [textoImportacao, setTextoImportacao] = useState('');
  const inputArquivo = useRef<HTMLInputElement>(null);
  const [rascunho, setRascunho] = useState(() => ({
    pesoKg: String(perfil?.pesoKg ?? ''),
    alturaCm: String(perfil?.alturaCm ?? ''),
    idade: String(perfil?.idade ?? ''),
    cinturaCm: String(perfil?.cinturaCm ?? ''),
    quadrilCm: String(perfil?.quadrilCm ?? ''),
    pescocoCm: String(perfil?.pescocoCm ?? ''),
    pesoMetaKg: perfil?.pesoMetaKg ? String(perfil.pesoMetaKg) : '',
    prazoSemanas: perfil?.prazoSemanas ? String(perfil.prazoSemanas) : '',
  }));

  if (!perfil) {
    return (
      <Card>
        <p className="text-sm texto-suave">Perfil não encontrado.</p>
      </Card>
    );
  }

  const exportar = () => {
    const json = estado.exportarDados();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vida-integrada-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMensagem('Backup exportado. Guarde o arquivo em local seguro.');
  };

  const importar = (texto: string) => {
    const resultado = estado.importarDados(texto);
    setMensagem(resultado.ok ? 'Dados restaurados com sucesso.' : `Falha ao importar: ${resultado.erro}`);
    setTextoImportacao('');
  };

  const salvarPerfil = (regenerarPlano: boolean) => {
    estado.atualizarPerfil(
      {
        pesoKg: Number(rascunho.pesoKg) || perfil.pesoKg,
        alturaCm: Number(rascunho.alturaCm) || perfil.alturaCm,
        idade: Number(rascunho.idade) || perfil.idade,
        cinturaCm: rascunho.cinturaCm ? Number(rascunho.cinturaCm) : null,
        quadrilCm: rascunho.quadrilCm ? Number(rascunho.quadrilCm) : null,
        pescocoCm: rascunho.pescocoCm ? Number(rascunho.pescocoCm) : null,
        pesoMetaKg: rascunho.pesoMetaKg ? Number(rascunho.pesoMetaKg) : null,
        prazoSemanas: rascunho.prazoSemanas ? Number(rascunho.prazoSemanas) : null,
      },
      { regenerarPlano },
    );
    setMensagem(regenerarPlano ? 'Perfil atualizado e plano recalculado com os novos dados.' : 'Perfil atualizado. As metas foram recalculadas.');
  };

  const alternarLista = <T,>(lista: T[], item: T): T[] => (lista.includes(item) ? lista.filter((i) => i !== item) : [...lista, item]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Ajustes e dados</h1>
        <p className="mt-0.5 text-xs texto-suave">
          Mudou de objetivo, ganhou acesso a uma academia nova ou está em viagem? Ajuste aqui — o app recalcula metas e regenera o plano.
        </p>
      </div>

      {mensagem ? <Card destaque className="text-xs text-brand-200">{mensagem}</Card> : null}

      <Card className="space-y-3">
        <TituloSecao icone={<UserCog size={14} />}>Dados corporais</TituloSecao>
        <div className="grid gap-3 sm:grid-cols-3">
          <Campo rotulo="Peso atual" valor={rascunho.pesoKg} onChange={(v) => setRascunho((r) => ({ ...r, pesoKg: v }))} tipo="number" passo={0.1} sufixo="kg" />
          <Campo rotulo="Altura" valor={rascunho.alturaCm} onChange={(v) => setRascunho((r) => ({ ...r, alturaCm: v }))} tipo="number" sufixo="cm" />
          <Campo rotulo="Idade" valor={rascunho.idade} onChange={(v) => setRascunho((r) => ({ ...r, idade: v }))} tipo="number" sufixo="anos" />
          <Campo rotulo="Cintura" valor={rascunho.cinturaCm} onChange={(v) => setRascunho((r) => ({ ...r, cinturaCm: v }))} tipo="number" passo={0.1} sufixo="cm" />
          <Campo rotulo="Quadril" valor={rascunho.quadrilCm} onChange={(v) => setRascunho((r) => ({ ...r, quadrilCm: v }))} tipo="number" passo={0.1} sufixo="cm" />
          <Campo rotulo="Pescoço" valor={rascunho.pescocoCm} onChange={(v) => setRascunho((r) => ({ ...r, pescocoCm: v }))} tipo="number" passo={0.1} sufixo="cm" />
          <Campo rotulo="Meta de peso" valor={rascunho.pesoMetaKg} onChange={(v) => setRascunho((r) => ({ ...r, pesoMetaKg: v }))} tipo="number" passo={0.5} sufixo="kg" />
          <Campo rotulo="Prazo da meta" valor={rascunho.prazoSemanas} onChange={(v) => setRascunho((r) => ({ ...r, prazoSemanas: v }))} tipo="number" sufixo="semanas" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Botao tamanho="sm" onClick={() => salvarPerfil(true)} icone={<RefreshCw size={14} />}>
            Salvar e regenerar plano
          </Botao>
          <Botao tamanho="sm" variante="neutro" onClick={() => salvarPerfil(false)} icone={<Save size={14} />}>
            Salvar só as metas
          </Botao>
        </div>
      </Card>

      <Card className="space-y-3">
        <TituloSecao icone={<UserCog size={14} />}>Objetivo e rotina</TituloSecao>
        <Seletor
          rotulo="Objetivo principal"
          valor={perfil.objetivo}
          opcoes={[
            { valor: 'emagrecimento' as Objetivo, nome: 'Emagrecer' },
            { valor: 'hipertrofia' as Objetivo, nome: 'Ganhar massa' },
            { valor: 'recomposicao' as Objetivo, nome: 'Recomposição' },
            { valor: 'manutencao' as Objetivo, nome: 'Manter' },
            { valor: 'saude' as Objetivo, nome: 'Saúde' },
            { valor: 'performance' as Objetivo, nome: 'Performance' },
          ]}
          onChange={(v) => {
            estado.atualizarPerfil({ objetivo: v });
            setMensagem('Objetivo atualizado: metas recalculadas. Gere um novo plano para aplicar a nova divisão.');
          }}
        />
        <div className="space-y-2">
          <span className="text-xs font-medium texto-suave">Dias disponíveis por semana</span>
          <div className="flex flex-wrap gap-2">
            {[2, 3, 4, 5, 6].map((n) => (
              <Chip key={n} ativo={perfil.diasPorSemana === n} onClick={() => estado.atualizarPerfil({ diasPorSemana: n })}>
                {n} dias
              </Chip>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <span className="text-xs font-medium texto-suave">Duração da sessão: {perfil.duracaoTreinoMin} min</span>
          <input
            type="range"
            min={30}
            max={120}
            step={5}
            value={perfil.duracaoTreinoMin}
            onChange={(e) => estado.atualizarPerfil({ duracaoTreinoMin: Number(e.target.value) })}
            className="w-full"
          />
        </div>
        <Seletor
          rotulo="Local de treino"
          valor={perfil.equipamento}
          opcoes={(Object.keys(ROTULOS_EQUIPAMENTO) as PerfilEquipamento[]).map((chave) => ({
            valor: chave,
            nome: ROTULOS_EQUIPAMENTO[chave].nome,
            descricao: ROTULOS_EQUIPAMENTO[chave].exemplos,
          }))}
          onChange={(v) => {
            estado.atualizarPerfil({ equipamento: v }, { regenerarPlano: true });
            setMensagem('Local atualizado e plano regenerado com os exercícios compatíveis.');
          }}
        />
        <Seletor
          rotulo="Nível de atividade diária"
          valor={perfil.nivelAtividade}
          opcoes={[
            { valor: 'sedentario' as NivelAtividade, nome: 'Sedentário' },
            { valor: 'leve' as NivelAtividade, nome: 'Levemente ativo' },
            { valor: 'moderado' as NivelAtividade, nome: 'Moderadamente ativo' },
            { valor: 'intenso' as NivelAtividade, nome: 'Muito ativo' },
            { valor: 'atleta' as NivelAtividade, nome: 'Atleta / trabalho físico' },
          ]}
          onChange={(v) => estado.atualizarPerfil({ nivelAtividade: v })}
        />
        <Seletor
          rotulo="Padrão alimentar"
          valor={perfil.padraoAlimentar}
          opcoes={[
            { valor: 'onivoro' as PadraoAlimentar, nome: 'Onívoro' },
            { valor: 'pescetariano' as PadraoAlimentar, nome: 'Pescetariano' },
            { valor: 'vegetariano' as PadraoAlimentar, nome: 'Vegetariano' },
            { valor: 'vegano' as PadraoAlimentar, nome: 'Vegano' },
          ]}
          onChange={(v) => estado.atualizarPerfil({ padraoAlimentar: v })}
        />
        <div className="space-y-2">
          <span className="text-xs font-medium texto-suave">Restrições alimentares</span>
          <div className="flex flex-wrap gap-2">
            {RESTRICOES_ALIMENTARES.map((r) => (
              <Chip
                key={r.valor}
                ativo={perfil.restricoesAlimentares.includes(r.valor)}
                onClick={() => estado.atualizarPerfil({ restricoesAlimentares: alternarLista(perfil.restricoesAlimentares, r.valor) })}
              >
                {r.nome}
              </Chip>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <span className="text-xs font-medium texto-suave">Lesões e limitações</span>
          <div className="flex flex-wrap gap-2">
            {RESTRICOES_FISICAS.map((r) => (
              <Chip
                key={r.valor}
                ativo={perfil.restricoes.includes(r.valor)}
                onClick={() => {
                  if (r.valor === 'nenhuma') estado.atualizarPerfil({ restricoes: ['nenhuma'] }, { regenerarPlano: true });
                  else
                    estado.atualizarPerfil(
                      { restricoes: alternarLista(perfil.restricoes.filter((x) => x !== 'nenhuma'), r.valor) },
                      { regenerarPlano: true },
                    );
                }}
              >
                {r.nome}
              </Chip>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <span className="text-xs font-medium texto-suave">Prioridades musculares</span>
          <div className="flex flex-wrap gap-2">
            {(['gluteos', 'peito', 'costas', 'ombros', 'biceps', 'triceps', 'quadriceps', 'posterior', 'core'] as GrupoMuscular[]).map((g) => (
              <Chip key={g} ativo={perfil.prioridades.includes(g)} onClick={() => estado.atualizarPerfil({ prioridades: alternarLista(perfil.prioridades, g) }, { regenerarPlano: true })}>
                {g}
              </Chip>
            ))}
          </div>
        </div>
      </Card>

      <Card className="space-y-3">
        <TituloSecao icone={<Bell size={14} />}>Preferências</TituloSecao>
        <Segmentado
          valor={estado.preferencias.tema}
          onChange={(v) => estado.atualizarPreferencias({ tema: v })}
          opcoes={[
            { valor: 'escuro' as const, nome: 'Escuro' },
            { valor: 'claro' as const, nome: 'Claro' },
          ]}
        />
        <div className="flex gap-2">
          <span className="flex items-center gap-1.5 text-[11px] texto-fraco">
            <Moon size={12} /> escuro é o padrão
            <Sun size={12} />
          </span>
        </div>
        <Segmentado
          valor={estado.preferencias.unidades}
          onChange={(v) => estado.atualizarPreferencias({ unidades: v })}
          opcoes={[
            { valor: 'metrico' as const, nome: 'Métrico (kg/cm)' },
            { valor: 'imperial' as const, nome: 'Imperial (lb/in)' },
          ]}
        />
        <p className="text-[11px] texto-fraco">
          Em imperial, o app exibe peso em libras, alturas em pés/polegadas e as cargas do treino em libras — convertendo automaticamente para kg no
          armazenamento (assim nada se perde ao trocar de unidade).
        </p>
        <Alternador
          rotulo="Lembrete de treino"
          descricao="Notificação no horário do seu treino (depende de permissão do navegador)"
          ativo={estado.preferencias.notificacoesTreino}
          onChange={async (v) => {
            estado.atualizarPreferencias({ notificacoesTreino: v });
            if (v && 'Notification' in window && Notification.permission === 'default') {
              await Notification.requestPermission();
            }
          }}
        />
        <Alternador
          rotulo="Lembrete de hidratação"
          ativo={estado.preferencias.notificacoesAgua}
          onChange={async (v) => {
            estado.atualizarPreferencias({ notificacoesAgua: v });
            if (v && 'Notification' in window && Notification.permission === 'default') {
              await Notification.requestPermission();
            }
          }}
        />
        <Alternador
          rotulo="Respeitar restrições automaticamente"
          descricao="Remove exercícios contraindicados e alimentos proibidos dos planos"
          ativo={estado.preferencias.honrarRestricoes}
          onChange={(v) => estado.atualizarPreferencias({ honrarRestricoes: v })}
        />
        <Campo
          rotulo="Dia preferido para a revisão semanal (0 = domingo)"
          valor={String(estado.preferencias.revisaoSemanalDia)}
          onChange={(v) => estado.atualizarPreferencias({ revisaoSemanalDia: Number(v) % 7 })}
          tipo="number"
          min={0}
          max={6}
        />
      </Card>

      <Card className="space-y-3">
        <TituloSecao icone={<Database size={14} />}>Seus dados</TituloSecao>
        <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
          {[
            ['Sessões de treino', estado.sessoes.length],
            ['Registros alimentares', estado.registrosAlimentares.length],
            ['Pesagens', estado.registrosPeso.length],
            ['Medidas', estado.medidas.length],
            ['Fotos', estado.fotos.length],
            ['Revisões', estado.checkins.length + estado.revisoes.length],
            ['Dicas lidas', estado.dicasLidas.length],
            ['Conquistas', estado.conquistas.length],
          ].map(([rotulo, valor]) => (
            <div key={String(rotulo)} className="rounded-2xl superficie p-2.5">
              <p className="texto-fraco">{rotulo}</p>
              <p className="numero font-semibold">{valor}</p>
            </div>
          ))}
        </div>
        <p className="text-[11px] texto-fraco">Tamanho aproximado dos dados salvos: {tamanhoDosDados(estado as never)}</p>
        <div className="flex flex-wrap gap-2">
          <Botao tamanho="sm" variante="neutro" onClick={exportar} icone={<Download size={14} />}>
            Exportar backup
          </Botao>
          <Botao tamanho="sm" variante="neutro" onClick={() => inputArquivo.current?.click()} icone={<Upload size={14} />}>
            Importar backup
          </Botao>
          <Botao tamanho="sm" variante="perigo" onClick={() => setConfirmarReset(true)} icone={<Trash2 size={14} />}>
            Apagar tudo
          </Botao>
        </div>
        <input
          ref={inputArquivo}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const texto = await file.text();
            importar(texto);
          }}
        />
        <details className="rounded-2xl superficie p-3">
          <summary className="cursor-pointer text-xs font-semibold texto-suave">Colar backup em JSON manualmente</summary>
          <textarea
            value={textoImportacao}
            onChange={(e) => setTextoImportacao(e.target.value)}
            rows={4}
            placeholder='{"app":"vida-integrada", ...}'
            className="mt-3 w-full rounded-2xl superficie p-3 text-[11px] outline-none"
          />
          <Botao tamanho="sm" className="mt-2" onClick={() => importar(textoImportacao)} disabled={!textoImportacao.trim()}>
            Restaurar JSON
          </Botao>
        </details>
        <div className="flex items-start gap-3 rounded-2xl superficie p-3">
          <Shield size={15} className="mt-0.5 shrink-0 text-brand-300" />
          <p className="text-[11px] texto-suave">
            Seus dados ficam apenas neste dispositivo. Limpar o cache do navegador apaga tudo — por isso o backup periódico é recomendado.
          </p>
        </div>
        <Botao variante="fantasma" tamanho="sm" onClick={() => void limparTodasAsFotos()}>
          Remover todas as fotos do armazenamento local
        </Botao>
      </Card>

      <Card className="space-y-2">
        <TituloSecao icone={<Info size={14} />}>Sobre o Vida Integrada</TituloSecao>
        <p className="text-[11px] texto-suave">
          Aplicativo educativo de treino, nutrição e acompanhamento de progresso. Contém {EXERCICIOS.length} exercícios, {ALIMENTOS.length} alimentos,{' '}
          {DICAS.length} dicas e revisões automáticas semanais e mensais.
        </p>
        <p className="text-[11px] texto-fraco">
          As recomendações se baseiam em diretrizes amplamente aceitas (ACSM, ISSN, OMS, NIH) e em meta-análises revisadas por pares sobre treinamento de
          força, nutrição esportiva e emagrecimento. Este app não realiza diagnóstico, não prescreve dieta nem substitui acompanhamento médico,
          nutricional ou de educador físico. Em caso de dor, tontura, falta de ar, pressão alta, diabetes, doença renal ou gestação, procure um
          profissional de saúde antes de iniciar.
        </p>
        <p className="text-[11px] texto-fraco">Versão 1.0 · funciona offline (PWA) · dados locais por padrão.</p>
      </Card>

      <Modal
        aberto={confirmarReset}
        onFechar={() => setConfirmarReset(false)}
        titulo="Apagar todos os dados?"
        rodape={
          <div className="flex gap-2">
            <Botao variante="neutro" onClick={() => setConfirmarReset(false)}>
              Cancelar
            </Botao>
            <Botao
              variante="perigo"
              className="flex-1"
              onClick={() => {
                estado.resetar(false);
                void limparTodasAsFotos();
                setConfirmarReset(false);
              }}
            >
              Apagar tudo
            </Botao>
          </div>
        }
      >
        <div className="space-y-2">
          <p className="flex items-start gap-2 text-xs text-amber-200">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            Isso remove perfil, planos, treinos, registros, fotos, XP e conquistas deste dispositivo. A ação não pode ser desfeita.
          </p>
          <p className="text-[11px] texto-fraco">Dica: exporte um backup antes de apagar.</p>
          <Botao
            variante="neutro"
            onClick={() => {
              estado.resetar(true);
              setConfirmarReset(false);
              setMensagem('Histórico apagado, mantendo perfil e plano atual.');
            }}
          >
            Apagar só o histórico (manter perfil)
          </Botao>
        </div>
      </Modal>
    </div>
  );
}
