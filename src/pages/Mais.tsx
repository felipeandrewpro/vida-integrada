import { useNavigate } from 'react-router-dom';
import { ChevronRight, Dumbbell, Scale, Settings, Shield, Sparkles } from 'lucide-react';
import { Card, TituloSecao } from '@/components/ui';
import { ITENS_EXTRA } from '@/components/layout/AppShell';
import { useAppStore } from '@/store/useAppStore';
import { ROTULOS_ATIVIDADE, ROTULOS_EXPERIENCIA, ROTULOS_OBJETIVO, ROTULOS_PADRAO, ROTULOS_SEXO, rotuloEquipamento } from '@/lib/rotulos';
import { tamanhoDosDados } from '@/lib/persistencia';
import { formatarAltura, formatarPeso } from '@/lib/unidades';

export default function Mais() {
  const navegar = useNavigate();
  const estado = useAppStore();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Mais</h1>
        <p className="mt-0.5 text-xs texto-suave">Tudo que complementa o seu plano: revisões, conteúdo, calculadoras e ajustes.</p>
      </div>

      <div className="grid gap-2.5">
        {ITENS_EXTRA.map((item) => (
          <Card key={item.rota} className="flex items-center gap-3" onClick={() => navegar(item.rota)}>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl superficie-forte text-brand-300">{item.icone}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{item.nome}</span>
              <span className="block text-[11px] texto-fraco">{item.descricao}</span>
            </span>
            <ChevronRight size={16} className="texto-fraco" />
          </Card>
        ))}
      </div>

      {estado.perfil ? (
        <Card className="space-y-3">
          <TituloSecao icone={<Sparkles size={14} />}>Resumo do seu perfil</TituloSecao>
          <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-3">
            {[
              ['Nome', estado.perfil.nome],
              ['Sexo', ROTULOS_SEXO[estado.perfil.sexo]],
              ['Idade', `${estado.perfil.idade} anos`],
              ['Peso', formatarPeso(estado.perfil.pesoKg, estado.preferencias.unidades)],
              ['Altura', formatarAltura(estado.perfil.alturaCm, estado.preferencias.unidades)],
              ['Objetivo', ROTULOS_OBJETIVO[estado.perfil.objetivo].nome],
              ['Experiência', ROTULOS_EXPERIENCIA[estado.perfil.experiencia]],
              ['Atividade', ROTULOS_ATIVIDADE[estado.perfil.nivelAtividade]],
              ['Local', rotuloEquipamento(estado.perfil.equipamento)],
              ['Padrão alimentar', ROTULOS_PADRAO[estado.perfil.padraoAlimentar]],
              ['Refeições/dia', String(estado.perfil.refeicoesPorDia)],
              ['Dias de treino', `${estado.perfil.diasPorSemana} por semana`],
            ].map(([rotulo, valor]) => (
              <div key={rotulo} className="rounded-2xl superficie p-2.5">
                <p className="texto-fraco">{rotulo}</p>
                <p className="font-semibold">{valor}</p>
              </div>
            ))}
          </div>
          {estado.metas ? (
            <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
              {[
                ['Calorias', `${estado.metas.calorias} kcal`],
                ['Proteína', `${estado.metas.proteinaG} g`],
                ['Água', `${(estado.metas.aguaMl / 1000).toFixed(1)} L`],
                ['IMC', `${estado.metas.imc}`],
              ].map(([rotulo, valor]) => (
                <div key={rotulo} className="rounded-2xl bg-brand-500/10 p-2.5">
                  <p className="texto-suave">{rotulo}</p>
                  <p className="font-semibold text-brand-200">{valor}</p>
                </div>
              ))}
            </div>
          ) : null}
        </Card>
      ) : null}

      <Card className="flex items-start gap-3">
        <Shield size={15} className="mt-0.5 shrink-0 text-brand-300" />
        <div className="text-[11px] texto-suave">
          <p className="font-semibold texto-suave">Privacidade</p>
          <p className="mt-1">
            Seus dados, fotos e registros ficam salvos somente neste dispositivo (armazenamento local do navegador e IndexedDB). Nada é enviado para
            servidores. Tamanho atual: {tamanhoDosDados(estado as never)}.
          </p>
        </div>
      </Card>

      <Card className="flex items-center gap-3" onClick={() => navegar('/config')}>
        <Settings size={15} className="shrink-0 text-brand-300" />
        <span className="flex-1 text-[11px] texto-suave">Precisa mudar peso, objetivo, dias ou preferências? Tudo em Ajustes.</span>
        <ChevronRight size={16} className="texto-fraco" />
      </Card>

      <Card className="flex items-center gap-3">
        <Dumbbell size={15} className="shrink-0 text-brand-300" />
        <span className="flex-1 text-[11px] texto-suave">
          Atalhos: <button type="button" onClick={() => navegar('/treinos')} className="font-semibold text-brand-300">treinar agora</button> ·{' '}
          <button type="button" onClick={() => navegar('/nutricao')} className="font-semibold text-brand-300">registrar refeição</button> ·{' '}
          <button type="button" onClick={() => navegar('/progresso')} className="font-semibold text-brand-300">anotar peso</button>
        </span>
        <Scale size={16} className="texto-fraco" />
      </Card>
    </div>
  );
}
