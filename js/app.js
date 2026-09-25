/**
 * Vida Integrada - Lógica Completa da Aplicação
 * Marca: Vida Integrada - Desenvolvido Pela marca Tech Infinity Soluções
 */

document.addEventListener('DOMContentLoaded', async () => {
  // Inicializa o banco de dados local no dispositivo
  await window.vidaDB.readyPromise;
  await window.vidaDB.seedIfEmpty();

  // Elementos globais
  const tabs = document.querySelectorAll('.nav-link, .bottom-nav-item');
  const panes = document.querySelectorAll('.tab-pane');
  const installBtn = document.getElementById('installAppBtn');
  const installModal = document.getElementById('installGuideModal');
  const themeToggle = document.getElementById('themeToggleBtn');
  const offlineIndicator = document.getElementById('offlineIndicator');

  // Registrar Service Worker para PWA Offline
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').then((reg) => {
        console.log('Vida Integrada PWA registrado com sucesso:', reg.scope);
      }).catch((err) => console.log('Falha ao registrar Service Worker:', err));
    });
  }

  // Suporte a PWA Install Prompt
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.style.display = 'inline-flex';
  });

  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          showToast('Aplicativo instalado no seu dispositivo com sucesso!');
          installBtn.style.display = 'none';
        }
        deferredPrompt = null;
      } else {
        openModal('installGuideModal');
      }
    });
  }

  // Monitoramento de Conexão Online/Offline
  function updateOnlineStatus() {
    if (offlineIndicator) {
      if (!navigator.onLine) {
        offlineIndicator.classList.add('active');
      } else {
        offlineIndicator.classList.remove('active');
      }
    }
  }
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();

  // Navegação entre abas
  function switchTab(targetId) {
    panes.forEach(pane => pane.classList.remove('active'));
    tabs.forEach(tab => tab.classList.remove('active'));

    const activePane = document.getElementById(targetId);
    if (activePane) activePane.classList.add('active');

    document.querySelectorAll(`[data-tab="${targetId}"]`).forEach(el => el.classList.add('active'));
    window.location.hash = targetId;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Atualiza views específicas
    if (targetId === 'dashboard') renderDashboard();
    if (targetId === 'habitos') renderHabits();
    if (targetId === 'tarefas') renderTasks();
    if (targetId === 'saude') renderHealth();
    if (targetId === 'financas') renderFinances();
    if (targetId === 'roda') renderWheelOfLife();
    if (targetId === 'configuracoes') renderStorageInfo();
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      const target = tab.getAttribute('data-tab');
      if (target) switchTab(target);
    });
  });

  // Checagem de rota por hash
  const initialHash = window.location.hash.replace('#', '') || 'dashboard';
  switchTab(initialHash);

  // Tema Claro / Escuro
  const savedTheme = await window.vidaDB.getSetting('theme', 'dark');
  document.documentElement.setAttribute('data-theme', savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', async () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      await window.vidaDB.setSetting('theme', next);
      showToast(`Tema alterado para ${next === 'dark' ? 'Escuro' : 'Claro'}`);
    });
  }

  // --- Renderizadores dos Módulos ---

  // 1. Dashboard
  async function renderDashboard() {
    const today = new Date().toISOString().slice(0, 10);
    const habits = await window.vidaDB.getAll('habits');
    const tasks = await window.vidaDB.getAll('tasks');
    const health = await window.vidaDB.get('healthLogs', today) || { water: 0, waterGoal: 2500 };
    const finances = await window.vidaDB.getAll('finances');

    // Hábitos completados hoje
    const habitsDoneToday = habits.filter(h => h.completions && h.completions.includes(today)).length;
    document.getElementById('metricHabitsVal').textContent = `${habitsDoneToday}/${habits.length}`;

    // Tarefas pendentes
    const tasksPending = tasks.filter(t => !t.completed).length;
    document.getElementById('metricTasksVal').textContent = `${tasksPending} pendentes`;

    // Hidratação
    document.getElementById('metricWaterVal').textContent = `${health.water || 0} ml`;

    // Saldo financeiro
    let totalIncome = 0;
    let totalExpense = 0;
    finances.forEach(f => {
      if (f.type === 'income') totalIncome += Number(f.amount || 0);
      if (f.type === 'expense') totalExpense += Number(f.amount || 0);
    });
    const net = totalIncome - totalExpense;
    document.getElementById('metricFinanceVal').textContent = `R$ ${net.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;

    // Resumo de hábitos no Dashboard
    renderHabitsPreview(habits, today);
    renderTasksPreview(tasks);
    renderStorageInfo();
  }

  function renderHabitsPreview(habits, today) {
    const list = document.getElementById('dashboardHabitsList');
    if (!list) return;
    list.innerHTML = '';
    habits.slice(0, 4).forEach(h => {
      const isDone = h.completions && h.completions.includes(today);
      const div = document.createElement('div');
      div.className = 'habit-card';
      div.innerHTML = `
        <div class="habit-top">
          <div class="habit-title-area">
            <div class="habit-icon" style="background: ${h.color}22; color: ${h.color};">★</div>
            <div>
              <div class="habit-name">${h.title}</div>
              <div class="habit-category-tag">${h.category}</div>
            </div>
          </div>
          <button class="btn btn-secondary toggle-habit-btn" data-id="${h.id}" style="${isDone ? 'background: #10b981; color: white;' : ''}">
            ${isDone ? '✓ Feito Hoje' : 'Marcar'}
          </button>
        </div>
      `;
      div.querySelector('.toggle-habit-btn').addEventListener('click', async () => {
        await toggleHabitDay(h.id, today);
        renderDashboard();
      });
      list.appendChild(div);
    });
  }

  function renderTasksPreview(tasks) {
    const list = document.getElementById('dashboardTasksList');
    if (!list) return;
    list.innerHTML = '';
    tasks.slice(0, 4).forEach(t => {
      const item = document.createElement('div');
      item.className = `task-item ${t.completed ? 'completed' : ''}`;
      item.innerHTML = `
        <div class="task-left">
          <button class="task-checkbox" data-id="${t.id}">${t.completed ? '✓' : ''}</button>
          <div class="task-meta">
            <span class="task-title">${t.title}</span>
            <span class="task-sub"><span>${t.category}</span> <span>${t.dueDate || 'Sem data'}</span></span>
          </div>
        </div>
      `;
      item.querySelector('.task-checkbox').addEventListener('click', async () => {
        t.completed = !t.completed;
        await window.vidaDB.put('tasks', t);
        renderDashboard();
      });
      list.appendChild(item);
    });
  }

  // 2. Hábitos
  async function renderHabits() {
    const today = new Date().toISOString().slice(0, 10);
    const habits = await window.vidaDB.getAll('habits');
    const container = document.getElementById('habitsFullList');
    if (!container) return;
    container.innerHTML = '';

    // Dias da semana recentes (últimos 7 dias)
    const recentDays = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      recentDays.push({
        dateStr: d.toISOString().slice(0, 10),
        weekday: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][d.getDay()]
      });
    }

    habits.forEach(h => {
      const card = document.createElement('div');
      card.className = 'habit-card';
      
      let weekHtml = '';
      recentDays.forEach(day => {
        const isCompleted = h.completions && h.completions.includes(day.dateStr);
        weekHtml += `
          <button class="day-check-btn ${isCompleted ? 'checked' : ''}" data-habit="${h.id}" data-date="${day.dateStr}">
            <span class="day-label">${day.weekday}</span>
            <span class="day-box">${isCompleted ? '✓' : ''}</span>
          </button>
        `;
      });

      card.innerHTML = `
        <div class="habit-top">
          <div class="habit-title-area">
            <div class="habit-icon" style="background:${h.color}22; color:${h.color};">★</div>
            <div>
              <div class="habit-name">${h.title}</div>
              <div class="habit-category-tag">${h.category}</div>
            </div>
          </div>
          <div style="display: flex; gap: 8px; align-items: center;">
            <div class="habit-streak">🔥 ${h.streak || 0} dias</div>
            <button class="btn btn-icon delete-habit-btn" data-id="${h.id}" title="Excluir">✕</button>
          </div>
        </div>
        <div class="week-strip">${weekHtml}</div>
      `;

      card.querySelectorAll('.day-check-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const hid = btn.getAttribute('data-habit');
          const dt = btn.getAttribute('data-date');
          await toggleHabitDay(hid, dt);
          renderHabits();
        });
      });

      card.querySelector('.delete-habit-btn').addEventListener('click', async () => {
        if (confirm(`Excluir o hábito "${h.title}"?`)) {
          await window.vidaDB.delete('habits', h.id);
          renderHabits();
          showToast('Hábito removido');
        }
      });

      container.appendChild(card);
    });
  }

  async function toggleHabitDay(habitId, dateStr) {
    const habit = await window.vidaDB.get('habits', habitId);
    if (!habit) return;
    if (!habit.completions) habit.completions = [];

    const idx = habit.completions.indexOf(dateStr);
    if (idx >= 0) {
      habit.completions.splice(idx, 1);
      habit.streak = Math.max(0, (habit.streak || 1) - 1);
    } else {
      habit.completions.push(dateStr);
      habit.streak = (habit.streak || 0) + 1;
      showToast(`Parabéns! Hábito cumprido em ${dateStr}!`);
    }
    await window.vidaDB.put('habits', habit);
  }

  // 3. Tarefas & Pomodoro
  let pomodoroInterval = null;
  let pomodoroTimeLeft = 25 * 60;
  let pomodoroRunning = false;
  let pomodoroMode = 'work'; // work, break

  const pomoDisplay = document.getElementById('pomodoroTime');
  const pomoBtnToggle = document.getElementById('pomoToggleBtn');
  const pomoBtnReset = document.getElementById('pomoResetBtn');
  const pomoCircle = document.getElementById('pomodoroProgressCircle');

  function updatePomodoroDisplay() {
    if (!pomoDisplay) return;
    const mins = Math.floor(pomodoroTimeLeft / 60);
    const secs = pomodoroTimeLeft % 60;
    pomoDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    if (pomoCircle) {
      const total = pomodoroMode === 'work' ? 25 * 60 : 5 * 60;
      const fraction = pomodoroTimeLeft / total;
      const circumference = 2 * Math.PI * 90;
      pomoCircle.style.strokeDashoffset = `${circumference * (1 - fraction)}`;
    }
  }

  if (pomoBtnToggle) {
    pomoBtnToggle.addEventListener('click', () => {
      if (pomodoroRunning) {
        clearInterval(pomodoroInterval);
        pomodoroRunning = false;
        pomoBtnToggle.textContent = 'Iniciar Foco';
      } else {
        pomodoroRunning = true;
        pomoBtnToggle.textContent = 'Pausar';
        pomodoroInterval = setInterval(() => {
          if (pomodoroTimeLeft > 0) {
            pomodoroTimeLeft--;
            updatePomodoroDisplay();
          } else {
            clearInterval(pomodoroInterval);
            pomodoroRunning = false;
            pomoBtnToggle.textContent = 'Iniciar';
            showToast(pomodoroMode === 'work' ? 'Tempo de foco concluído! Faça uma pausa.' : 'Pausa concluída! Pronto para focar?');
            pomodoroMode = pomodoroMode === 'work' ? 'break' : 'work';
            pomodoroTimeLeft = pomodoroMode === 'work' ? 25 * 60 : 5 * 60;
            document.getElementById('pomodoroModeLabel').textContent = pomodoroMode === 'work' ? 'Foco Produtivo' : 'Pausa Relaxante';
            updatePomodoroDisplay();
          }
        }, 1000);
      }
    });
  }

  if (pomoBtnReset) {
    pomoBtnReset.addEventListener('click', () => {
      clearInterval(pomodoroInterval);
      pomodoroRunning = false;
      pomodoroTimeLeft = 25 * 60;
      pomodoroMode = 'work';
      if (pomoBtnToggle) pomoBtnToggle.textContent = 'Iniciar Foco';
      if (document.getElementById('pomodoroModeLabel')) document.getElementById('pomodoroModeLabel').textContent = 'Foco Produtivo';
      updatePomodoroDisplay();
    });
  }

  async function renderTasks() {
    const tasks = await window.vidaDB.getAll('tasks');
    const container = document.getElementById('tasksFullList');
    if (!container) return;
    container.innerHTML = '';

    tasks.forEach(t => {
      const item = document.createElement('div');
      item.className = `task-item ${t.completed ? 'completed' : ''}`;
      item.innerHTML = `
        <div class="task-left">
          <button class="task-checkbox" data-id="${t.id}">${t.completed ? '✓' : ''}</button>
          <div class="task-meta">
            <span class="task-title">${t.title}</span>
            <span class="task-sub">
              <span class="priority-badge priority-${t.priority || 'medium'}">${t.priority || 'Normal'}</span>
              <span>${t.category || 'Geral'}</span>
              <span>📅 ${t.dueDate || 'Sem prazo'}</span>
            </span>
          </div>
        </div>
        <button class="btn btn-icon delete-task-btn" data-id="${t.id}">✕</button>
      `;

      item.querySelector('.task-checkbox').addEventListener('click', async () => {
        t.completed = !t.completed;
        await window.vidaDB.put('tasks', t);
        renderTasks();
      });

      item.querySelector('.delete-task-btn').addEventListener('click', async () => {
        await window.vidaDB.delete('tasks', t.id);
        renderTasks();
        showToast('Tarefa removida');
      });

      container.appendChild(item);
    });
  }

  // 4. Saúde & Bem-estar
  async function renderHealth() {
    const today = new Date().toISOString().slice(0, 10);
    let log = await window.vidaDB.get('healthLogs', today);
    if (!log) {
      log = { date: today, water: 0, waterGoal: 2500, sleepHours: 7.0, sleepQuality: 4, mood: 'neutral' };
      await window.vidaDB.put('healthLogs', log);
    }

    const waterPct = Math.min(100, Math.round((log.water / (log.waterGoal || 2500)) * 100));
    const fillEl = document.getElementById('waterBottleFill');
    const textEl = document.getElementById('waterBottleText');
    if (fillEl) fillEl.style.height = `${waterPct}%`;
    if (textEl) textEl.textContent = `${log.water || 0} / ${log.waterGoal || 2500} ml (${waterPct}%)`;

    // Atualiza humor selecionado
    document.querySelectorAll('.mood-btn').forEach(btn => {
      if (btn.getAttribute('data-mood') === log.mood) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  // Copos de água rápidos
  document.querySelectorAll('.add-water-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const amount = Number(btn.getAttribute('data-amount') || 250);
      const today = new Date().toISOString().slice(0, 10);
      let log = await window.vidaDB.get('healthLogs', today) || { date: today, water: 0, waterGoal: 2500 };
      log.water = (log.water || 0) + amount;
      await window.vidaDB.put('healthLogs', log);
      renderHealth();
      showToast(`+${amount}ml de água registrados com sucesso!`);
    });
  });

  // Seleção de Humor
  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const mood = btn.getAttribute('data-mood');
      const today = new Date().toISOString().slice(0, 10);
      let log = await window.vidaDB.get('healthLogs', today) || { date: today, water: 0, waterGoal: 2500 };
      log.mood = mood;
      await window.vidaDB.put('healthLogs', log);
      renderHealth();
      showToast('Humor de hoje registrado!');
    });
  });

  // 5. Finanças
  async function renderFinances() {
    const finances = await window.vidaDB.getAll('finances');
    const container = document.getElementById('financesList');
    if (!container) return;
    container.innerHTML = '';

    let income = 0;
    let expense = 0;

    finances.forEach(f => {
      const amt = Number(f.amount || 0);
      if (f.type === 'income') income += amt;
      else expense += amt;

      const item = document.createElement('div');
      item.className = 'transaction-item';
      item.innerHTML = `
        <div>
          <div style="font-weight: 700;">${f.description || f.category}</div>
          <div style="font-size: 0.78rem; color: var(--text-dim);">${f.category} • ${f.date}</div>
        </div>
        <div style="display: flex; align-items: center; gap: 14px;">
          <span style="font-weight: 800; color: ${f.type === 'income' ? '#34d399' : '#f87171'};">
            ${f.type === 'income' ? '+' : '-'} R$ ${amt.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </span>
          <button class="btn btn-icon delete-fin-btn" data-id="${f.id}">✕</button>
        </div>
      `;

      item.querySelector('.delete-fin-btn').addEventListener('click', async () => {
        await window.vidaDB.delete('finances', f.id);
        renderFinances();
        showToast('Transação excluída');
      });

      container.appendChild(item);
    });

    document.getElementById('financeIncomeTotal').textContent = `R$ ${income.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
    document.getElementById('financeExpenseTotal').textContent = `R$ ${expense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
    const net = income - expense;
    const netEl = document.getElementById('financeNetTotal');
    netEl.textContent = `R$ ${net.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
    netEl.style.color = net >= 0 ? 'var(--accent-primary)' : '#f87171';
  }

  // 6. Roda da Vida
  async function renderWheelOfLife() {
    let wheel = await window.vidaDB.get('wheelOfLife', 'current');
    if (!wheel) {
      wheel = {
        id: 'current',
        scores: { health: 7, career: 7, finances: 7, relationships: 7, family: 8, growth: 7, leisure: 6, spirituality: 7 }
      };
      await window.vidaDB.put('wheelOfLife', wheel);
    }

    const categories = [
      { key: 'health', label: 'Saúde & Disposição' },
      { key: 'career', label: 'Carreira & Profissão' },
      { key: 'finances', label: 'Finanças & Prosperidade' },
      { key: 'relationships', label: 'Relacionamentos' },
      { key: 'family', label: 'Família & Lar' },
      { key: 'growth', label: 'Desenvolvimento Pessoal' },
      { key: 'leisure', label: 'Lazer & Criatividade' },
      { key: 'spirituality', label: 'Espiritualidade & Paz' }
    ];

    const slidersContainer = document.getElementById('wheelSlidersGrid');
    if (slidersContainer) {
      slidersContainer.innerHTML = '';
      categories.forEach(cat => {
        const val = wheel.scores[cat.key] || 7;
        const card = document.createElement('div');
        card.className = 'wheel-slider-card';
        card.innerHTML = `
          <div class="wheel-slider-header">
            <span>${cat.label}</span>
            <span class="score" id="wheel_val_${cat.key}">${val}/10</span>
          </div>
          <input type="range" min="1" max="10" value="${val}" class="slider-input" data-key="${cat.key}">
        `;

        card.querySelector('input').addEventListener('input', async (e) => {
          const newVal = Number(e.target.value);
          document.getElementById(`wheel_val_${cat.key}`).textContent = `${newVal}/10`;
          wheel.scores[cat.key] = newVal;
          await window.vidaDB.put('wheelOfLife', wheel);
          drawWheelRadar(wheel.scores);
        });

        slidersContainer.appendChild(card);
      });
    }

    drawWheelRadar(wheel.scores);
  }

  function drawWheelRadar(scores) {
    const polygon = document.getElementById('wheelRadarPolygon');
    if (!polygon) return;

    const keys = ['health', 'career', 'finances', 'relationships', 'family', 'growth', 'leisure', 'spirituality'];
    const cx = 220;
    const cy = 220;
    const maxR = 170;
    const points = [];

    keys.forEach((key, i) => {
      const angle = (i * 2 * Math.PI / keys.length) - (Math.PI / 2);
      const score = (scores[key] || 5) / 10;
      const r = maxR * score;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    });

    polygon.setAttribute('points', points.join(' '));
  }

  // 7. Armazenamento e Backup
  async function renderStorageInfo() {
    const est = await window.vidaDB.getStorageEstimate();
    const bar = document.getElementById('storageBarFill');
    const desc = document.getElementById('storageDescText');
    const status = document.getElementById('storageStatusDetail');

    if (bar) bar.style.width = `${Math.max(2, Math.min(100, est.percent))}%`;
    if (desc) desc.textContent = `${est.usageFormatted} em uso no dispositivo`;
    if (status) status.textContent = `Seus dados estão 100% salvos na memória local do seu aparelho (${est.usageFormatted} utilizados). Totalmente seguro, privado e offline.`;
  }

  // Botões de Backup / Restaurar
  const exportBtn = document.getElementById('exportBackupBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', async () => {
      const data = await window.vidaDB.exportFullBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `VidaIntegrada_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup exportado com sucesso para seu dispositivo!');
    });
  }

  const importInput = document.getElementById('importBackupInput');
  if (importInput) {
    importInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          await window.vidaDB.importFullBackup(parsed);
          showToast('Backup restaurado com sucesso!');
          switchTab('dashboard');
        } catch (err) {
          alert('Erro ao importar backup: ' + err.message);
        }
      };
      reader.readAsText(file);
    });
  }

  // Modais de Criação
  function openModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.add('open');
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.remove('open');
  }

  document.querySelectorAll('.close-modal-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-close');
      if (target) closeModal(target);
      else {
        btn.closest('.modal-overlay').classList.remove('open');
      }
    });
  });

  // Abertura de Modais
  document.getElementById('openAddHabitBtn')?.addEventListener('click', () => openModal('addHabitModal'));
  document.getElementById('openAddTaskBtn')?.addEventListener('click', () => openModal('addTaskModal'));
  document.getElementById('openAddFinanceBtn')?.addEventListener('click', () => openModal('addFinanceModal'));

  // Salvar Hábito
  document.getElementById('saveHabitForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('newHabitTitle').value.trim();
    const category = document.getElementById('newHabitCategory').value;
    const color = document.getElementById('newHabitColor').value;
    if (!title) return;

    await window.vidaDB.put('habits', {
      id: 'habit-' + Date.now(),
      title,
      category,
      color,
      streak: 0,
      completions: [],
      createdAt: new Date().toISOString()
    });

    closeModal('addHabitModal');
    e.target.reset();
    renderHabits();
    renderDashboard();
    showToast('Novo hábito criado!');
  });

  // Salvar Tarefa
  document.getElementById('saveTaskForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('newTaskTitle').value.trim();
    const category = document.getElementById('newTaskCategory').value;
    const priority = document.getElementById('newTaskPriority').value;
    const dueDate = document.getElementById('newTaskDueDate').value;
    if (!title) return;

    await window.vidaDB.put('tasks', {
      id: 'task-' + Date.now(),
      title,
      category,
      priority,
      dueDate,
      completed: false,
      createdAt: new Date().toISOString()
    });

    closeModal('addTaskModal');
    e.target.reset();
    renderTasks();
    renderDashboard();
    showToast('Nova tarefa adicionada!');
  });

  // Salvar Transação Financeira
  document.getElementById('saveFinanceForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const type = document.getElementById('newFinType').value;
    const amount = parseFloat(document.getElementById('newFinAmount').value);
    const category = document.getElementById('newFinCategory').value;
    const description = document.getElementById('newFinDesc').value.trim();
    const date = document.getElementById('newFinDate').value || new Date().toISOString().slice(0, 10);
    if (!amount) return;

    await window.vidaDB.put('finances', {
      id: 'fin-' + Date.now(),
      type,
      amount,
      category,
      description,
      date,
      createdAt: new Date().toISOString()
    });

    closeModal('addFinanceModal');
    e.target.reset();
    renderFinances();
    renderDashboard();
    showToast('Lançamento financeiro salvo!');
  });

  // Exibir Toasts
  function showToast(msg) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<span>✨</span> <span>${msg}</span>`;
    container.appendChild(t);
    setTimeout(() => {
      t.style.opacity = '0';
      t.style.transform = 'translateY(10px)';
      t.style.transition = 'all 0.3s ease';
      setTimeout(() => t.remove(), 300);
    }, 3200);
  }

  // Inicialização
  updatePomodoroDisplay();
  renderDashboard();
});
