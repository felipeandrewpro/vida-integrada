import type { Dica, Objetivo } from '@/types';

const todas: Objetivo[] = ['emagrecimento', 'hipertrofia', 'recomposicao', 'manutencao', 'saude', 'performance'];

/**
 * Biblioteca de dicas do Vida Integrada.
 * Cada dica tem afinidade por objetivo, nível de evidência e passos práticos.
 */
export const DICAS: Dica[] = [
  // ── EMAGRECIMENTO ──
  {
    id: 'deficit-moderado',
    titulo: 'Déficit moderado emagrece mais (e melhor) que dieta radical',
    texto:
      'Dietas muito agressivas derrubam massa muscular, força e humor, e a chance de recuperar o peso é enorme. Um déficit de 15-25% das calorias de manutenção preserva músculo e é sustentável por meses.',
    categoria: 'emagrecimento',
    objetivoAfinidade: ['emagrecimento', 'recomposicao'],
    tags: ['deficit', 'fundamento'],
    evidencia: 'alta',
    passos: [
      'Calcule sua manutenção (o app faz isso com seu peso, altura, idade e rotina).',
      'Reduza 15-25% — nunca abaixo da sua taxa metabólica basal.',
      'Pese-se 3-4x por semana, sempre em jejum, e olhe a média semanal.',
    ],
  },
  {
    id: 'proteina-saciedade',
    titulo: 'Proteína é o macro que mais segura a fome',
    texto:
      'Proteína aumenta saciedade, gasta mais calorias para ser digerida e protege músculo em déficit. Entre 1,8 e 2,4 g por kg é a faixa ideal para quem quer emagrecer.',
    categoria: 'emagrecimento',
    objetivoAfinidade: ['emagrecimento', 'recomposicao', 'hipertrofia'],
    tags: ['proteina', 'saciedade'],
    evidencia: 'alta',
    passos: ['Coloque uma fonte proteica em TODAS as refeições.', 'Use ovos, iogurte proteico, frango, peixe, tofu, lentilha.', 'Se faltar 20 g no fim do dia, um scoop de whey resolve.'],
  },
  {
    id: 'volume-alimentar',
    titulo: 'Coma volume: salada e sopa antes do prato principal',
    texto:
      'Alimentos com muita água e fibra enchem o estômago com pouquíssimas calorias. Começar por eles reduz naturalmente o quanto você come depois.',
    categoria: 'emagrecimento',
    objetivoAfinidade: ['emagrecimento', 'saude', 'recomposicao'],
    tags: ['fibra', 'saciedade', 'pratico'],
    evidencia: 'moderada',
    passos: ['1 prato de salada ou sopa antes do almoço e do jantar.', 'Meta de 25-35 g de fibra por dia.', 'Tome água antes das refeições — ajuda a saciedade.'],
  },
  {
    id: 'kcal-liquidas',
    titulo: 'Calorias líquidas enganam o cérebro',
    texto:
      'Suco, refrigerante, café com leite e creme, álcool e bebidas doces somam muitas calorias sem saciar. Um copo de suco pode ter o mesmo de uma refeição inteira.',
    categoria: 'emagrecimento',
    objetivoAfinidade: ['emagrecimento', 'recomposicao', 'saude'],
    tags: ['bebidas', 'pratico'],
    evidencia: 'alta',
    passos: ['Troque suco por fruta inteira.', 'Água com gás, limão e hortelã como substituto do refrigerante.', 'Reserve o álcool para ocasiões pontuais: 7 kcal/g.'],
  },
  {
    id: 'planalto-peso',
    titulo: 'Platô de peso tem explicação (e solução)',
    texto:
      'Quando você emagrece, seu corpo gasta menos (menos massa, menos movimento espontâneo, adaptação metabólica). Se a média de peso não mudou em 2-3 semanas, é hora de ajustar — não de desistir.',
    categoria: 'emagrecimento',
    objetivoAfinidade: ['emagrecimento', 'recomposicao'],
    tags: ['plato', 'ajuste'],
    evidencia: 'alta',
    passos: ['Confirme o platô com 14 dias de peso médio.', 'Ajuste: -100 a -150 kcal OU +1.500 passos/dia.', 'Nunca corte calorias abaixo da TMB: prefira aumentar o gasto.'],
  },
  {
    id: 'musculacao-emagrecimento',
    titulo: 'Musculação é a melhor cardio para emagrecer bem',
    texto:
      'Musculação mantém (e às vezes aumenta) massa magra em déficit. Sem ela, boa parte do peso perdido é músculo — e o efeito sanfona fica muito mais provável.',
    categoria: 'emagrecimento',
    objetivoAfinidade: ['emagrecimento', 'recomposicao'],
    tags: ['treino', 'massa magra'],
    evidencia: 'alta',
    passos: ['2 a 4 sessões de força por semana.', 'Mantenha as cargas — não vire "treino leve" só porque está em déficit.', 'Cardio é complemento, não substituto.'],
  },

  // ── HIPERTROFIA ──
  {
    id: 'sobrecarga-progressiva',
    titulo: 'Sem sobrecarga progressiva não existe hipertrofia',
    texto:
      'Músculo cresce quando precisa lidar com um desafio crescente. Se você treina igual por meses, o corpo não tem motivo para mudar.',
    categoria: 'hipertrofia',
    objetivoAfinidade: ['hipertrofia', 'recomposicao', 'performance'],
    tags: ['progressão', 'fundamento'],
    evidencia: 'alta',
    passos: ['Registre carga e repetições de cada série.', 'Suba carga ou repetições toda semana nos exercícios principais.', 'Dupla progressão: bata o topo da faixa de reps em todas as séries, depois aumente a carga.'],
  },
  {
    id: 'volume-semanal',
    titulo: 'Volume: 10 a 20 séries por grupo muscular por semana',
    texto:
      'É a faixa com melhor relação estímulo/fadiga para a maioria das pessoas. Menos que isso dificilmente gera crescimento; muito mais aumenta fadiga sem ganho proporcional.',
    categoria: 'hipertrofia',
    objetivoAfinidade: ['hipertrofia', 'recomposicao'],
    tags: ['volume', 'programação'],
    evidencia: 'alta',
    passos: ['Conte séries diretas e metade das indiretas.', 'Comece com 10-12 e suba 1-2 séries por semana.', 'Reduza volume em semana de pouco sono ou estresse alto.'],
  },
  {
    id: 'rir-2',
    titulo: 'Pare a 1-3 repetições da falha e evolua mais',
    texto:
      'Treinar até a falha em todas as séries gera fadiga desproporcional ao estímulo. Deixar 1-3 repetições "na reserva" permite mais volume útil e melhor recuperação.',
    categoria: 'hipertrofia',
    objetivoAfinidade: ['hipertrofia', 'recomposicao', 'performance'],
    tags: ['rir', 'intensidade'],
    evidencia: 'alta',
    passos: ['Exercícios principais: 2-3 RIR.', 'Isolamentos e máquinas: 0-1 RIR.', 'Falha fica para a última série, e só nos acessórios.'],
  },
  {
    id: 'amplitude-total',
    titulo: 'Amplitude controlada estimula mais que amplitude heroica',
    texto:
      'Ir da posição de maior alongamento até a contração máxima (dentro da sua mobilidade) é o que gera mais crescimento. Meia amplitude pela metade do resultado é desperdício de tempo.',
    categoria: 'treino',
    objetivoAfinidade: ['hipertrofia', 'recomposicao', 'saude'],
    tags: ['execução', 'amplitude'],
    evidencia: 'alta',
    passos: ['Desça em 2-3 segundos.', 'Sinta o alongamento na posição final.', 'Se a amplitude trava, trabalhe mobilidade — não a carga.'],
  },
  {
    id: 'frequencia-2x',
    titulo: 'Treinar cada grupo 2x por semana rende mais',
    texto:
      'O mesmo volume dividido em duas sessões produz mais crescimento do que concentrado em uma. É a base das divisões Upper/Lower e Push/Pull/Legs.',
    categoria: 'hipertrofia',
    objetivoAfinidade: ['hipertrofia', 'recomposicao'],
    tags: ['frequência', 'divisão'],
    evidencia: 'alta',
    passos: ['Prefira 4 dias Upper/Lower ×2.', 'Ou 3 dias full body para iniciantes.', 'Evite o velho "um grupo por dia" com volume gigante.'],
  },
  {
    id: 'bulk-limpo',
    titulo: 'Superávit de 10-15% cresce músculo com pouca gordura',
    texto:
      'Ganhar massa não exige comer tudo pela frente. Um superávit pequeno (200-350 kcal) é suficiente para ganhar 0,25-0,5% do peso por semana com mínimo acúmulo de gordura.',
    categoria: 'hipertrofia',
    objetivoAfinidade: ['hipertrofia', 'performance'],
    tags: ['bulking', 'nutrição'],
    evidencia: 'alta',
    passos: ['Aumente 200-350 kcal ao invés de 800.', 'Mire 0,5 a 1 kg por mês.', 'Se subir mais de 1% do peso por semana, reduza o excedente.'],
  },
  {
    id: 'carga-mental-musculo',
    titulo: 'Conexão mente-músculo não é esoterismo',
    texto:
      'Focar na musculatura que trabalha aumenta a ativação dela em séries leves e ajuda no resultado de hipertrofia. Mas não troque carga alta por "sentir" em exercícios pesados.',
    categoria: 'treino',
    objetivoAfinidade: ['hipertrofia', 'recomposicao'],
    tags: ['execução', 'foco'],
    evidencia: 'moderada',
    passos: ['Antes de cada série, pense no músculo que deve trabalhar.', 'Isolamentos: 2-3 segundos de contração no pico.', 'Compostos pesados: foco em empurrar/puxar com força.'],
  },

  // ── NUTRIÇÃO GERAL ──
  {
    id: 'refeicoes-proteina-distribuida',
    titulo: 'Distribua proteína ao longo do dia (não só no pós-treino)',
    texto:
      'A síntese proteica responde a doses de 20-40 g por refeição. Então, espalhar a proteína em 3-5 refeições rende mais do que concentrar tudo no jantar.',
    categoria: 'nutricao',
    objetivoAfinidade: todas,
    tags: ['proteina', 'timing'],
    evidencia: 'alta',
    passos: ['3-5 refeições com 20-40 g de proteína cada.', 'Café da manhã costuma ser o ponto fraco brasileiro — reforce com ovos, iogurte ou whey.'],
  },
  {
    id: 'carbo-combustivel',
    titulo: 'Carboidrato não engorda: excesso calórico engorda',
    texto:
      'Carboidrato é o combustível que permite treinar forte. Dietas low carb funcionam quando geram déficit — não por mágica hormonal. Para performance e prazer, ele tem lugar garantido.',
    categoria: 'nutricao',
    objetivoAfinidade: todas,
    tags: ['carbo', 'mitos'],
    evidencia: 'alta',
    passos: ['Concentre carboidrato nos dias de treino.', 'Prefira fontes com fibra: aveia, arroz integral, batata-doce, frutas.', 'Nada de culpa: ajuste a porção à sua meta.'],
  },
  {
    id: 'gordura-hormonal',
    titulo: 'Gordura boa também é essencial',
    texto: 'Abaixo de 0,5 g de gordura por kg pode prejudicar hormônios, pele e absorção de vitaminas. A faixa de 0,7-1,1 g/kg é segura para a maioria.',
    categoria: 'nutricao',
    objetivoAfinidade: todas,
    tags: ['gordura', 'hormônios'],
    evidencia: 'alta',
    passos: ['Azeite, abacate, castanhas, ovos, peixes gordos.', 'Evite dieta "low fat" radical.', 'Gordura tem 9 kcal/g: ajuste a porção, não elimine.'],
  },
  {
    id: 'fibra-intestino',
    titulo: 'Fibra controla fome, intestino e Colesterol',
    texto: 'Meta de 25-35 g/dia melhora saciedade, regularidade intestinal e saúde cardiovascular. Aumente devagar e beba mais água para evitar gases.',
    categoria: 'nutricao',
    objetivoAfinidade: todas,
    tags: ['fibra', 'saúde'],
    evidencia: 'alta',
    passos: ['Feijão, lentilha, aveia, chia, frutas com casca, vegetais.', 'Aumente 5 g por semana até chegar na meta.', 'Beba água junto: fibra sem água endurece o bolo intestinal.'],
  },
  {
    id: 'refeicao-livre',
    titulo: 'Refeição livre faz parte do plano',
    texto:
      'Flexibilidade melhora aderência, e aderência é o que dá resultado. Uma refeição livre por semana, sem compensações, não estraga nada.',
    categoria: 'mental',
    objetivoAfinidade: ['emagrecimento', 'recomposicao', 'manutencao'],
    tags: ['aderência', 'saúde mental'],
    evidencia: 'moderada',
    passos: ['Planeje a refeição livre (dia e local).', 'Coma com prazer, sem culpa e sem "descontar" no dia seguinte.', 'Volte ao plano na próxima refeição, não na segunda-feira.'],
  },
  {
    id: 'aldente-preparo',
    titulo: 'O mundo real come fora de casa: tenha um plano B',
    texto: 'Restaurante, viagem, casa de família: escolher bem fora de casa é uma habilidade que se treina.',
    categoria: 'nutricao',
    objetivoAfinidade: todas,
    tags: ['praticidade', 'adesão'],
    evidencia: 'pratica',
    passos: ['Priorize grelhados, assados e porções de proteína.', 'Molhos e frituras à parte.', 'Se for álcool, escolha opções menos calóricas e alterne com água.'],
  },

  // ── TREINO ──
  {
    id: 'aquecimento-certo',
    titulo: 'Aquecimento inteligente leva 8 minutos e melhora a série principal',
    texto:
      '5 minutos de cardio leve + mobilidade do movimento do dia + 2 séries de aproximação. Isso melhora desempenho e reduz risco de dor no dia seguinte.',
    categoria: 'treino',
    objetivoAfinidade: todas,
    tags: ['aquecimento', 'segurança'],
    evidencia: 'alta',
    passos: ['Nunca comece pela carga máxima.', 'Séries de aproximação: 50% e 75% da carga de trabalho.', 'Alongamento estático longo fica para depois do treino.'],
  },
  {
    id: 'descanso-entre-series',
    titulo: 'Descanso entre séries: 2-3 min em compostos, 45-90s em isolados',
    texto: 'Descanso curto demais derruba a qualidade das séries seguintes e reduz o volume total — resultado pior.',
    categoria: 'treino',
    objetivoAfinidade: todas,
    tags: ['descanso', 'execução'],
    evidencia: 'alta',
    passos: ['Compostos pesados: 2-3 min.', 'Acessórios: 60-90 s.', 'Use o cronômetro do app — percepção de tempo engana.'],
  },
  {
    id: 'diario-de-treino',
    titulo: 'O que não é medido não evolui',
    texto: 'Anotar carga, repetições e como você se sentiu é o que permite o ajuste semanal. Sem registro, toda progressão é chute.',
    categoria: 'treino',
    objetivoAfinidade: todas,
    tags: ['registro', 'progressão'],
    evidencia: 'alta',
    passos: ['Registre a série assim que terminar.', 'Anote também o RIR percebido e a energia do dia.', 'Revise semanalmente e ajuste carga sem esperar meses.'],
  },
  {
    id: 'deload',
    titulo: 'Deload não é preguiça: é o que sustenta o progresso',
    texto:
      'A cada 4-8 semanas de treino pesado, reduza o volume em ~40% por uma semana. Você perde zero músculo e volta mais forte, com articulações e sistema nervoso recuperados.',
    categoria: 'recuperacao',
    objetivoAfinidade: ['hipertrofia', 'performance', 'recomposicao'],
    tags: ['deload', 'periodização'],
    evidencia: 'alta',
    passos: ['Programe a semana de deload no calendário.', 'Mantenha a técnica e a frequência, reduza séries e carga.', 'Se a força caiu por 2 semanas, talvez seja hora de deload antes do previsto.'],
  },
  {
    id: 'unilateral-equilibrio',
    titulo: 'Inclua exercícios unilaterais',
    texto: 'Trabalhar um lado por vez corrige assimetrias, fortalece estabilizadores e reduz a sobrecarga da coluna.',
    categoria: 'treino',
    objetivoAfinidade: todas,
    tags: ['unilateral', 'prevenção'],
    evidencia: 'moderada',
    passos: ['Búlgaro, afundo, remada unilateral, desenvolvimento unilateral.', 'Comece pelo lado mais fraco e iguale as repetições.', 'Ótimo para quem tem histórico de dor lombar.'],
  },
  {
    id: 'cardio-separado',
    titulo: 'Separe cardio de musculação (quando possível)',
    texto:
      'Cardio intenso imediatamente antes da musculação reduz força e volume. Se tiver que fazer junto, faça o cardio depois ou em horário diferente.',
    categoria: 'cardio',
    objetivoAfinidade: ['hipertrofia', 'recomposicao', 'performance'],
    tags: ['concorrência', 'cardio'],
    evidencia: 'moderada',
    passos: ['Musculação primeiro, cardio leve depois.', 'Ou separe por 6+ horas.', 'HIIT: máximo 2-3x por semana quando o foco é hipertrofia.'],
  },
  {
    id: 'passos-diarios',
    titulo: 'Passos são o cardio mais subestimado',
    texto: 'Caminhar não atrapalha a recuperação e aumenta o gasto energético diário de forma consistente. É o ajuste mais fácil em qualquer estratégia.',
    categoria: 'cardio',
    objetivoAfinidade: todas,
    tags: ['NEAT', 'passos'],
    evidencia: 'alta',
    passos: ['Mire 8.000-10.000 passos/dia.', '+1.000 passos ≈ 40-50 kcal dependendo do peso.', 'Faça ligações em pé, estacione mais longe, suba escadas.'],
  },

  // ── RECUPERAÇÃO E SONO ──
  {
    id: 'sono-musculo',
    titulo: 'Dormir menos de 6h pode cortar seus ganhos em 60%',
    texto:
      'Privação de sono reduz síntese proteica, aumenta cortisol e fome, e piora desempenho. Nenhum suplemento compete com 7-9 horas de sono.',
    categoria: 'sono',
    objetivoAfinidade: todas,
    tags: ['sono', 'recuperação'],
    evidencia: 'alta',
    passos: ['Horário fixo para dormir e acordar.', 'Sem cafeína 8h antes de dormir e sem telas 1h antes.', 'Quarto escuro, silencioso e fresco (18-21 °C).'],
  },
  {
    id: 'dor-muscular',
    titulo: 'Dor muscular não mede qualidade do treino',
    texto: 'DOR tardia é normal em treino novo ou volume diferente, mas deixa de aparecer conforme você adapta. Ausência de dor não significa treino ruim.',
    categoria: 'recuperacao',
    objetivoAfinidade: todas,
    tags: ['doms', 'recuperação'],
    evidencia: 'alta',
    passos: ['Use carga/volume e desempenho como referência, não a dor.', 'Dor forte e articular não é normal: reduza carga e revise a técnica.', 'Caminhada leve, hidratação e proteína ajudam na recuperação.'],
  },
  {
    id: 'alongamento-mobilidade',
    titulo: 'Mobilidade antes, alongamento depois',
    texto: 'Antes do treino, movimentos dinâmicos preparam articulações. Depois, alongamentos mais longos ajudam relaxamento e amplitude.',
    categoria: 'recuperacao',
    objetivoAfinidade: todas,
    tags: ['mobilidade', 'flexibilidade'],
    evidencia: 'moderada',
    passos: ['5-8 min de mobilidade específica no aquecimento.', '30-60 s por músculo ao final.', 'Mobilidade de tornozelo e quadril melhora agachamentos.'],
  },
  {
    id: 'estresse-cortisol',
    titulo: 'Estresse alto sabota treino e dieta',
    texto: 'Cortisol elevado crônico piora recuperação, aumenta vontade de doce e dificulta a perda de gordura. Gerenciar estresse é parte do treino.',
    categoria: 'mental',
    objetivoAfinidade: todas,
    tags: ['estresse', 'cortisol'],
    evidencia: 'moderada',
    passos: ['10 min de respiração lenta por dia (4s inspira / 6s expira).', 'Caminhada ao ar livre sem celular.', 'Em semanas pesadas, reduza 20-30% do volume.'],
  },
  {
    id: 'hidratacao-desempenho',
    titulo: 'Perder 2% do peso em água já reduz a força',
    texto: 'Beba ao longo do dia e reidrate durante o treino. Sede já é sinal de desidratação leve.',
    categoria: 'saude',
    objetivoAfinidade: todas,
    tags: ['hidratação', 'desempenho'],
    evidencia: 'alta',
    passos: ['35 ml por kg + 500-750 ml por hora de treino.', 'Cor da urina clara (amarelo claro) é um bom marcador.', 'Treinos acima de 60 min: considere eletrólitos.'],
  },

  // ── SAÚDE E LONGEVIDADE ──
  {
    id: 'forca-apos-40',
    titulo: 'Depois dos 40 (e dos 50), força é o melhor remédio',
    texto: 'Perdemos 3-8% de massa muscular por década após os 30. Treino de força preserva massa, densidade óssea, equilíbrio e independência.',
    categoria: 'idosos',
    objetivoAfinidade: ['saude', 'recomposicao', 'manutencao'],
    tags: ['longevidade', 'sarcopenia'],
    evidencia: 'alta',
    passos: ['2-3 sessões de força por semana, com progressão.', 'Proteína de 1,2-1,6 g/kg (mais que o recomendado genérico).', 'Inclua exercícios de equilíbrio e mobilidade.'],
  },
  {
    id: 'saude-cardiovascular',
    titulo: 'OMS: 150-300 min de cardio moderado + 2 dias de força',
    texto: 'É a dose mínima para reduzir risco cardiovascular, diabetes tipo 2, depressão e mortalidade geral.',
    categoria: 'saude',
    objetivoAfinidade: ['saude', 'manutencao', 'emagrecimento'],
    tags: ['OMS', 'cardio'],
    evidencia: 'alta',
    passos: ['30-45 min de cardio moderado em 5 dias ou HIIT 2x.', '2 sessões de força cobrindo o corpo todo.', 'Quebre o sedentarismo: 5 min de movimento a cada hora.'],
  },
  {
    id: 'densidade-ossea',
    titulo: 'Carga mecânica fortalece osso',
    texto: 'Impacto e carga progressiva aumentam a densidade mineral óssea — fundamental na prevenção de osteopenia e osteoporose.',
    categoria: 'saude',
    objetivoAfinidade: ['saude', 'manutencao'],
    tags: ['osso', 'força'],
    evidencia: 'alta',
    passos: ['Exercícios com pé no chão: agachamento, terra, step-up.', 'Cálcio (1.000-1.200 mg) e vitamina D adequados.', 'Evite passar meses só em máquinas leves.'],
  },
  {
    id: 'mulheres-ciclo',
    titulo: 'Treino no ciclo menstrual: ajuste, não pare',
    texto:
      'Desempenho pode variar ao longo do ciclo. Ajustar intensidade na fase lútea (quando necessário) mantém a consistência, e treino de força é seguro em todas as fases.',
    categoria: 'mulheres',
    objetivoAfinidade: todas,
    tags: ['ciclo', 'mulheres'],
    evidencia: 'moderada',
    passos: ['Registre energia por fase do ciclo.', 'Em dias de menos energia, reduza carga 5-10% e mantenha a frequência.', 'TPM aumenta vontade de doce: planeje uma sobremesa dentro da meta.'],
  },

  // ── SUPLEMENTOS ──
  {
    id: 'creatina-mito',
    titulo: 'Creatina não faz mal aos rins (em pessoas saudáveis)',
    texto: 'É o suplemento mais estudado do mundo, com décadas de evidência em segurança e eficácia para força e massa muscular.',
    categoria: 'suplementos',
    objetivoAfinidade: todas,
    tags: ['creatina', 'mitos'],
    evidencia: 'alta',
    passos: ['3-5 g por dia, todos os dias.', 'Não precisa de fase de saturação.', 'Se tiver doença renal, consulte seu médico antes.'],
  },
  {
    id: 'whey-nao-obrigatorio',
    titulo: 'Sem whey na mochila? Comida resolve',
    texto: 'Whey é só uma proteína prática. Ovos, iogurte, frango, atum e tofu cumprem o mesmo papel — o que importa é o total do dia.',
    categoria: 'suplementos',
    objetivoAfinidade: todas,
    tags: ['whey', 'praticidade'],
    evidencia: 'alta',
    passos: ['Só compre whey se ajudar a fechar a meta de proteína.', 'Compare o custo por grama de proteína com ovos e leite.', 'Leia o rótulo: procure 20 g+ de proteína por dose.'],
  },
  {
    id: 'suplemento-milagre',
    titulo: 'Termogênico não faz o trabalho por você',
    texto: 'Cafeína e alguns compostos podem dar uma pequena ajuda no gasto e no apetite, mas nada substitui déficit calórico, sono e treino.',
    categoria: 'suplementos',
    objetivoAfinidade: ['emagrecimento'],
    tags: ['termogênico', 'expectativas'],
    evidencia: 'moderada',
    passos: ['Priorize: treino, déficit, proteína, sono, passos.', 'Cafeína (3-6 mg/kg) antes do treino é a "ajuda" mais confiável.', 'Desconfie de "queima gordura localizada".'],
  },

  // ── INICIANTE ──
  {
    id: 'primeiros-30-dias',
    titulo: 'Seus primeiros 30 dias: menos é mais',
    texto:
      'Comece com 2-3 treinos por semana, foco em aprender os movimentos e criar o hábito. Intensidade máxima nos primeiros 30 dias é a receita para dor e abandono.',
    categoria: 'iniciante',
    objetivoAfinidade: todas,
    tags: ['iniciante', 'hábito'],
    evidencia: 'alta',
    passos: ['3 treinos por semana nas 2 primeiras semanas.', 'Aprenda 8-10 exercícios muito bem.', 'Meta do primeiro mês: constância, não carga.'],
  },
  {
    id: 'vergonha-academia',
    titulo: 'Todo mundo começou mal — inclusive os fortões',
    texto: 'A ansiedade para treinar em público é normal e passa rápido. Foque em você: ninguém está julgando, todos estão cuidando da própria série.',
    categoria: 'mental',
    objetivoAfinidade: todas,
    tags: ['iniciante', 'confiança'],
    evidencia: 'pratica',
    passos: ['Comece em horários mais tranquilos.', 'Tenha um plano escrito: reduz a vergonha e a indecisão.', 'Fones de ouvido ajudam no foco.'],
  },
  {
    id: 'consistencia-vencer-perfeicao',
    titulo: 'Consistência ganha da perfeição sempre',
    texto:
      '80% bem feito por 12 meses vence 100% perfeito por 3 semanas seguidas de abandono. O plano ideal é o que você consegue repetir em uma semana cheia.',
    categoria: 'mental',
    objetivoAfinidade: todas,
    tags: ['hábito', 'aderência'],
    evidencia: 'alta',
    passos: ['Defina o mínimo viável: 2 treinos e 1 registro por semana.', 'Nunca falte duas vezes seguidas.', 'Acompanhe a sequência de semanas (o app faz isso).'],
  },
  {
    id: 'prepara-mochila',
    titulo: 'Prepare o cenário: a decisão vence a motivação',
    texto: 'Mochila pronta, roupa separada, garrafa cheia e treino definido reduzem atrito e aumentam muito a chance de você ir.',
    categoria: 'mental',
    objetivoAfinidade: todas,
    tags: ['hábito', 'ambiente'],
    evidencia: 'moderada',
    passos: ['Deixe a mochila pronta na noite anterior.', 'Marque o horário do treino na agenda como compromisso.', 'Treine sempre no mesmo horário quando possível.'],
  },
  {
    id: 'calorias-nao-precisas-contar-sempre',
    titulo: 'Não precisa contar calorias para sempre',
    texto: 'Contar por algumas semanas ensina porção e composição. Depois disso, você pode usar porções e padrões — voltando a contar só quando estagnar.',
    categoria: 'nutricao',
    objetivoAfinidade: ['manutencao', 'saude', 'recomposicao'],
    tags: ['flexibilidade', 'comportamento'],
    evidencia: 'moderada',
    passos: ['Use o plano de refeições como referência visual.', 'Mantenha o registro nos dias em que fugir do padrão.', 'Recontagem por 1-2 semanas se o peso estagnar.'],
  },
  {
    id: 'peso-flutuacao',
    titulo: 'O peso da balança oscila 1-2 kg por dia (e é normal)',
    texto: 'Sal, carboidrato, água, intestino e ciclo menstrual mexem no número. Olhe médias semanais, não dias isolados.',
    categoria: 'emagrecimento',
    objetivoAfinidade: todas,
    tags: ['pesagem', 'expectativas'],
    evidencia: 'alta',
    passos: ['Pese em jejum, mesma balança, mesmo horário.', 'Use a média de 7 dias para decidir ajustes.', 'Meça cintura: mostra progresso mesmo com peso parado.'],
  },
];

/** Dica do dia determinística pela data. */
export function dicaDoDia(data = new Date()): Dica {
  const base = data.toISOString().slice(0, 10);
  let hash = 0;
  for (let i = 0; i < base.length; i++) hash = (hash * 31 + base.charCodeAt(i)) % 100000;
  return DICAS[hash % DICAS.length];
}

export function dicasPorObjetivo(objetivo: Objetivo): Dica[] {
  return DICAS.filter((d) => d.objetivoAfinidade.includes(objetivo));
}

export function buscarDicas(termo: string, categoria?: string): Dica[] {
  const t = termo.trim().toLowerCase();
  return DICAS.filter((d) => {
    const combina = !t || d.titulo.toLowerCase().includes(t) || d.texto.toLowerCase().includes(t) || d.tags.some((tag) => tag.includes(t));
    return combina && (!categoria || d.categoria === categoria);
  });
}

export const ROTULOS_DICA: Record<Dica['categoria'], string> = {
  emagrecimento: 'Emagrecimento',
  hipertrofia: 'Hipertrofia',
  nutricao: 'Nutrição',
  treino: 'Treino',
  recuperacao: 'Recuperação',
  sono: 'Sono',
  mental: 'Mente e hábitos',
  saude: 'Saúde geral',
  suplementos: 'Suplementos',
  cardio: 'Cardio',
  iniciante: 'Iniciante',
  mulheres: 'Mulheres',
  homens: 'Homens',
  idosos: '40+ / idosos',
};
