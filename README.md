# Vida Integrada 💪🥗📈

Aplicativo completo de academia, treino, nutrição e acompanhamento de progresso — com **planos realmente personalizados** por peso, altura, idade, rotina, experiência, equipamentos e restrições — e **revisões automáticas semanais e mensais** que ajustam calorias, volume de treino e cardio com base nos seus dados reais.

> PWA (funciona offline), em português, com todos os dados salvos **apenas no seu dispositivo**.

---

## ✨ O que o app faz

### Treino personalizado
- **Biblioteca com 70 exercícios** com execução passo a passo, dicas, erros comuns, respiração, variações e contraindicações.
- **Divisão automática** conforme os dias disponíveis (2 a 6): Full Body A/B/C, Push/Pull/Legs, Upper/Lower.
- **Prescrição individual**: séries, faixa de repetições, RIR (repetições na reserva), descanso, temperatura de execução e **carga inicial estimada** a partir do seu peso corporal, sexo, nível e exercício.
- **Periodização ondulatória** de 4 semanas (base → acúmulo → intensificação → **deload** automático).
- **Volume auditado por grupo muscular** contra faixas científicas (MEV/MAV) conforme experiência e objetivo.
- **Sessão guiada** com cronômetro total, cronômetro de descanso com som, registro de série por série e somatório de volume.
- **Sobrecarga progressiva automática**: bateu o topo da faixa com folga → próxima sessão sugere +incremento; abaixo do mínimo → reduz ~7%.
- **Cardio prescrito** por objetivo (LISS/HIIT/passos), com zonas de FC calculadas.
- Filtro de segurança: exercícios contraindicados para suas lesões são **removidos automaticamente**.

### Nutrição calculada e prática
- **Motor metabólico**: TMB (Mifflin-St Jeor, combinada com Katch-McArdle quando há % de gordura), fatores de atividade (FAO/OMS), ajuste calórico por objetivo (−20% no emagrecimento, +12% na hipertrofia, −5% na recomposição) e **piso calórico de segurança** (nunca abaixo da TMB).
- **Macros individualizados**: proteína por g/kg (1,6 a 2,6 conforme objetivo/experiência), gordura mínima para saúde hormonal, carboidrato como variável de ajuste, fibras, água e sódio.
- **Plano alimentar de 7 dias** gerado a partir de **~100 alimentos brasileiros** (TACO/USDA), com pools por refeição (nada de arroz no café da manhã), **limites de porção** e fechamento de macros que fica dentro de ±8% das metas.
- **Distribuição de refeições** (3 a 6) com pré/pós-treino ajustados ao horário em que você treina.
- **Troca inteligente de alimentos**: substitui mantendo o macro principal ajustando automaticamente os gramas.
- **Diário alimentar** com busca, porções em gramas e resumo de macros do dia.
- **Lista de compras** agregada por categoria a partir do plano da semana.
- **18 receitas** com macros por porção e compatibilidade com seu padrão alimentar.
- **Suplementação baseada em evidência**, priorizada e contextualizada (com alertas de lactose, cafeína e doença renal).
- Respeita padrão alimentar (onívoro, pescetariano, vegetariano, vegano) e restrições (lactose, glúten, ovos, soja, castanhas, etc.).

### Dicas e educação
- **38 dicas** classificadas por objetivo, categoria e **nível de evidência** (alta / moderada / prática), com passos aplicáveis.
- Destaque para **emagrecimento, hipertrofia, recomposição**, sono, recuperação, suplementos, saúde, mental e 40+.
- **6 trilhas guiadas** (primeiros 30 dias, emagrecer sem perder músculo, ganho de massa limpo, sono, comer fora, mulheres e força).

### Progresso e acompanhamento
- **Peso**: gráfico de média móvel, médias semanais, histórico e **previsão de meta** baseada na tendência real.
- **Medidas corporais** (cintura, abdômen, quadril, peito, braço, coxa, panturrilha, ombro) com variação no período.
- **% de gordura** pela fórmula da Marinha (US Navy) com estimativa por IMC/idade quando não há medidas.
- **Fotos de progresso** guardadas em IndexedDB (nunca saem do aparelho).
- **Recordes pessoais** com 1RM estimado (Epley) e volume semanal/mensal.
- **Hidratação** com meta por peso + tempo de treino.

### Revisões semanais e mensais (o coração do app)
**Semanal** lê peso médio, aderência de treino e dieta, volume, esforço percebido e hidratação, e decide:
- perda acelerada → **+150 kcal** para proteger massa magra;
- platô (3-4 semanas estáveis) → **−120 kcal ou +1.500 passos/dia**;
- aderência ≥ 85% → **+10-15% de volume**; aderência baixa → simplifica a divisão;
- esforço médio ≥ 9/10 → **deload** antecipado;
- proteína média abaixo da meta → reforço proteico direcionado;
- gera automaticamente a **próxima semana** já com cargas, séries e deload aplicados.

**Mensal** recalcula TMB e gasto com o novo peso, avalia composição (gordura, massa magra, cintura), fecha o mesociclo, aplica deload a cada 3 meses, lista PRs do mês e define **metas mensuráveis** para o próximo ciclo.

### Gamificação e coach
- **30 conquistas**, XP por treino/registro/revisão/dica, níveis com títulos e sequência de semanas.
- **Motor de insights** que prioriza o que importa hoje (revisão pendente, proteína faltando, platô, recaída de rotina, hidratação).

### Extras
- **Calculadoras**: calorias por objetivo, IMC, % de gordura, 1RM + tabela de cargas, zonas de FC, gasto por atividade (METs), hidratação.
- **Unidades métrico/imperial** (kg↔lb, cm↔in, alturas em pés/polegadas) com conversão automática.
- **Lembretes locais** de treino, água e refeições (notificações do navegador, uma vez por dia).
- **Backup/restauração em JSON**, exportação e migração de dados entre versões.
- **Tema escuro e claro**, layout mobile-first e atalhos de PWA.
- **Privacidade total**: sem servidor, sem conta, sem telemetria.

---

## 🚀 Como rodar

```bash
npm install
npm run dev      # abre em http://localhost:5173
```

Outros comandos:

```bash
npm run build      # build de produção + PWA (service worker)
npm run preview    # serve o build
npm run typecheck  # TypeScript estrito, sem emitir arquivos
npm test           # 100 testes automatizados (domínio + fluxo + telas)
```

Para instalar no celular: abra no navegador → “Adicionar à tela de início” (Android/iOS). Funciona offline depois do primeiro acesso.

---

## 🧱 Arquitetura

```
src/
├── types.ts                    # modelos de domínio (perfil, plano, metas, revisões...)
├── lib/
│   ├── calculadoras.ts         # TMB, IMC, % gordura, 1RM, zonas de FC, metas, periodização
│   ├── exercicios.ts           # biblioteca de exercícios (execução, dicas, contraindicações)
│   ├── equipamentos.ts         # equipamentos por perfil de academia
│   ├── motorTreinos.ts         # divisão, seleção de exercícios, onda de periodização, progressão
│   ├── alimentos.ts            # banco de alimentos, pools por refeição, limites de porção
│   ├── motorNutricional.ts     # montagem das refeições, lista de compras, suplementação
│   ├── receitas.ts, dicas.ts, trilhas.ts, conquistas.ts
│   ├── estatisticas.ts         # médias de peso, PRs, sequências, aderência, previsões
│   ├── revisoes.ts             # revisão semanal e mensal (decisões + ajustes)
│   ├── coach.ts                # motor de insights priorizados
│   ├── unidades.ts             # conversões métrico/imperial
│   ├── fotos.ts                # fotos de progresso no IndexedDB
│   └── persistencia.ts         # estado inicial, export/import, migração
├── store/useAppStore.ts        # estado global (Zustand + persist) com todas as ações
├── hooks/{useDados,useLembretes}.ts
├── components/{ui,layout}      # design system e shell com navegação
└── pages/                      # Onboarding, Painel, Treinos, Sessão, Nutrição, Progresso,
                                # Plano semanal, Exercícios, Revisões, Dicas, Conquistas,
                                # Calculadoras, Ajustes, Mais
```

**Stack**: React 19 + TypeScript (strict) + Vite 8 + Tailwind CSS 4 + Zustand 5 + React Router 7 + Recharts 3 + lucide-react + idb-keyval + vite-plugin-pwa, testes com Vitest (100 testes: fórmulas, motores, fluxo de uso real no store e renderização de todas as telas).

---

## 🔬 Base científica (resumo)

| Área | Referência usada |
| --- | --- |
| TMB | Mifflin-St Jeor (1990); Katch-McArdle; Cunningham |
| Gasto diário | Fatores de atividade FAO/OMS/ACSM |
| Ajuste calórico | Meta-análises de déficit/superávit e preservação de massa magra |
| Proteína | ISSN Position Stand (1,6-2,6 g/kg conforme objetivo) |
| % de gordura | US Navy (circunferências); Deurenberg (IMC/idade) |
| Peso ideal | IMC 18,5-24,9; Robinson (1983) |
| 1RM | Epley; Brzycki |
| FC máxima | Tanaka (2001); zonas de Karvonen |
| Programação | Volume semanal por grupo (MEV/MAV), RIR, deload, dupla progressão |
| Cardio e saúde | OMS (150-300 min moderado + 2 sessões de força) |
| Antropometria | Relação cintura-estatura e medidas seriadas |

---

## ⚠️ Aviso importante

O Vida Integrada é um aplicativo **educativo**. Ele não realiza diagnóstico nem substitui avaliação de médico, nutricionista ou profissional de educação física. Em caso de dor, tontura, falta de ar, pressão alta, diabetes, doença renal, gestação ou pós-parto, procure orientação profissional antes de iniciar ou ajustar o treino e a alimentação.

---

## 📄 Licença

Uso educacional e pessoal. © Vida Integrada.
