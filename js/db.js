/**
 * Vida Integrada - Sistema de Armazenamento Local
 * Desenvolvido Pela marca Tech Infinity Soluções
 * 
 * Armazenamento 100% no dispositivo (IndexedDB / LocalStorage)
 * Sem dependência de nuvem, máxima privacidade e velocidade instantânea.
 */

const DB_NAME = 'VidaIntegradaDB';
const DB_VERSION = 1;

class LocalDatabase {
  constructor() {
    this.db = null;
    this.isReady = false;
    this.readyPromise = this.init();
  }

  async init() {
    if (!('indexedDB' in window)) {
      console.warn('IndexedDB não suportado. Usando LocalStorage de fallback.');
      this.isReady = true;
      return null;
    }

    return new Promise((resolve) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        if (!db.objectStoreNames.contains('habits')) {
          db.createObjectStore('habits', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('tasks')) {
          db.createObjectStore('tasks', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('healthLogs')) {
          db.createObjectStore('healthLogs', { keyPath: 'date' });
        }
        if (!db.objectStoreNames.contains('finances')) {
          db.createObjectStore('finances', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('journal')) {
          db.createObjectStore('journal', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('wheelOfLife')) {
          db.createObjectStore('wheelOfLife', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        this.isReady = true;
        resolve(this.db);
      };

      request.onerror = (event) => {
        console.error('Erro ao abrir IndexedDB:', event.target.error);
        this.isReady = true;
        resolve(null);
      };
    });
  }

  // --- Generic Store Operations ---

  async getAll(storeName) {
    await this.readyPromise;
    if (!this.db) {
      const data = localStorage.getItem(`vi_${storeName}`);
      return data ? JSON.parse(data) : [];
    }

    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      } catch (e) {
        // Fallback
        const data = localStorage.getItem(`vi_${storeName}`);
        resolve(data ? JSON.parse(data) : []);
      }
    });
  }

  async get(storeName, key) {
    await this.readyPromise;
    if (!this.db) {
      const all = await this.getAll(storeName);
      return all.find((item) => (item.id === key || item.date === key || item.key === key)) || null;
    }

    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const req = store.get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      } catch (e) {
        resolve(null);
      }
    });
  }

  async put(storeName, value) {
    await this.readyPromise;
    if (!this.db) {
      const all = await this.getAll(storeName);
      const keyProp = storeName === 'healthLogs' ? 'date' : (storeName === 'settings' ? 'key' : 'id');
      const idx = all.findIndex((item) => item[keyProp] === value[keyProp]);
      if (idx >= 0) {
        all[idx] = value;
      } else {
        all.push(value);
      }
      localStorage.setItem(`vi_${storeName}`, JSON.stringify(all));
      return value;
    }

    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const req = store.put(value);
        req.onsuccess = () => resolve(value);
        req.onerror = () => reject(req.error);
      } catch (e) {
        reject(e);
      }
    });
  }

  async delete(storeName, key) {
    await this.readyPromise;
    if (!this.db) {
      const all = await this.getAll(storeName);
      const keyProp = storeName === 'healthLogs' ? 'date' : (storeName === 'settings' ? 'key' : 'id');
      const filtered = all.filter((item) => item[keyProp] !== key);
      localStorage.setItem(`vi_${storeName}`, JSON.stringify(filtered));
      return true;
    }

    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const req = store.delete(key);
        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
      } catch (e) {
        reject(e);
      }
    });
  }

  async clearStore(storeName) {
    await this.readyPromise;
    if (!this.db) {
      localStorage.removeItem(`vi_${storeName}`);
      return true;
    }

    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const req = store.clear();
        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
      } catch (e) {
        reject(e);
      }
    });
  }

  // --- Setting helpers ---
  async getSetting(key, defaultValue = null) {
    const res = await this.get('settings', key);
    return res !== null && res !== undefined ? res.value : defaultValue;
  }

  async setSetting(key, value) {
    return this.put('settings', { key, value, updatedAt: new Date().toISOString() });
  }

  // --- Storage Capacity & Estimate ---
  async getStorageEstimate() {
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const estimate = await navigator.storage.estimate();
        const usageBytes = estimate.usage || 0;
        const quotaBytes = estimate.quota || 0;
        const usageKB = (usageBytes / 1024).toFixed(1);
        const usageMB = (usageBytes / (1024 * 1024)).toFixed(2);
        const quotaMB = (quotaBytes / (1024 * 1024)).toFixed(0);
        const percent = quotaBytes > 0 ? ((usageBytes / quotaBytes) * 100).toFixed(2) : 0;

        return {
          usageBytes,
          quotaBytes,
          usageFormatted: usageBytes > 1048576 ? `${usageMB} MB` : `${usageKB} KB`,
          quotaFormatted: `${quotaMB} MB`,
          percent: Number(percent)
        };
      } catch (e) {
        console.warn('Erro ao calcular storage estimate:', e);
      }
    }

    // Rough approximation from localStorage
    let totalLen = 0;
    for (let k in localStorage) {
      if (localStorage.hasOwnProperty(k)) {
        totalLen += (localStorage[k].length * 2);
      }
    }
    const kb = (totalLen / 1024).toFixed(1);
    return {
      usageBytes: totalLen,
      quotaBytes: 50 * 1024 * 1024,
      usageFormatted: `${kb} KB`,
      quotaFormatted: `50 MB`,
      percent: 0.1
    };
  }

  async requestPersistentStorage() {
    if (navigator.storage && navigator.storage.persist) {
      try {
        const isPersisted = await navigator.storage.persist();
        return isPersisted;
      } catch (e) {
        return false;
      }
    }
    return false;
  }

  // --- Full Export & Import ---
  async exportFullBackup() {
    const stores = ['habits', 'tasks', 'healthLogs', 'finances', 'journal', 'wheelOfLife', 'settings'];
    const backupData = {
      app: 'Vida Integrada',
      developer: 'Tech Infinity Soluções',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      data: {}
    };

    for (const store of stores) {
      backupData.data[store] = await this.getAll(store);
    }

    return backupData;
  }

  async importFullBackup(backupObj) {
    if (!backupObj || !backupObj.data) {
      throw new Error('Arquivo de backup inválido.');
    }

    const stores = ['habits', 'tasks', 'healthLogs', 'finances', 'journal', 'wheelOfLife', 'settings'];
    for (const store of stores) {
      if (backupObj.data[store] && Array.isArray(backupObj.data[store])) {
        await this.clearStore(store);
        for (const item of backupObj.data[store]) {
          await this.put(store, item);
        }
      }
    }
    return true;
  }

  async resetAll() {
    const stores = ['habits', 'tasks', 'healthLogs', 'finances', 'journal', 'wheelOfLife', 'settings'];
    for (const store of stores) {
      await this.clearStore(store);
    }
  }

  // --- Seed Initial Data if First Launch ---
  async seedIfEmpty() {
    const existingHabits = await this.getAll('habits');
    if (existingHabits.length > 0) return; // already seeded

    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

    // Initial Habits
    const initialHabits = [
      {
        id: 'habit-1',
        title: 'Beber 2.5 Litros de Água',
        category: 'saude',
        color: '#0ea5e9',
        icon: 'droplet',
        frequency: 'daily',
        streak: 3,
        bestStreak: 12,
        completions: [yesterday, today],
        createdAt: new Date().toISOString()
      },
      {
        id: 'habit-2',
        title: 'Leitura Produtiva (20 min)',
        category: 'mente',
        color: '#8b5cf6',
        icon: 'book',
        frequency: 'daily',
        streak: 5,
        bestStreak: 15,
        completions: [yesterday],
        createdAt: new Date().toISOString()
      },
      {
        id: 'habit-3',
        title: 'Atividade Física / Caminhada',
        category: 'corpo',
        color: '#10b981',
        icon: 'activity',
        frequency: 'weekdays',
        streak: 2,
        bestStreak: 7,
        completions: [yesterday, today],
        createdAt: new Date().toISOString()
      },
      {
        id: 'habit-4',
        title: 'Momento de Gratidão e Reflexão',
        category: 'mente',
        color: '#f59e0b',
        icon: 'sun',
        frequency: 'daily',
        streak: 4,
        bestStreak: 10,
        completions: [yesterday],
        createdAt: new Date().toISOString()
      }
    ];

    for (const h of initialHabits) {
      await this.put('habits', h);
    }

    // Initial Tasks
    const initialTasks = [
      {
        id: 'task-1',
        title: 'Instalar o Vida Integrada no Celular / PC',
        description: 'Usar o menu ou botão Instalar para ter o app direto na tela inicial',
        category: 'pessoal',
        priority: 'urgent',
        dueDate: today,
        dueTime: '09:00',
        completed: false,
        completedAt: null,
        createdAt: new Date().toISOString()
      },
      {
        id: 'task-2',
        title: 'Definir metas semanais de saúde e rotina',
        description: 'Ajustar meta de água e adicionar novos hábitos desejados',
        category: 'saude',
        priority: 'high',
        dueDate: today,
        dueTime: '15:00',
        completed: false,
        completedAt: null,
        createdAt: new Date().toISOString()
      },
      {
        id: 'task-3',
        title: 'Revisar orçamento e despesas do mês',
        description: 'Cadastrar contas fixas e entradas previstas no módulo de Finanças',
        category: 'financas',
        priority: 'medium',
        dueDate: today,
        dueTime: '18:30',
        completed: true,
        completedAt: yesterday,
        createdAt: new Date().toISOString()
      }
    ];

    for (const t of initialTasks) {
      await this.put('tasks', t);
    }

    // Initial Health Log for today
    const initialHealth = {
      date: today,
      water: 1250,
      waterGoal: 2500,
      sleepHours: 7.5,
      sleepQuality: 4,
      mood: 'energized',
      moodNote: 'Dia produtivo e com excelente clareza mental.',
      energy: 4,
      medicines: [
        { id: 'med-1', name: 'Multivitamínico / Vitamina D', dose: '1 cápsula', time: '08:00', taken: true },
        { id: 'med-2', name: 'Ômega 3', dose: '1 cápsula', time: '12:30', taken: false }
      ],
      exercises: [
        { id: 'ex-1', name: 'Caminhada Rápida', duration: 30, calories: 155, type: 'aerobico' }
      ]
    };
    await this.put('healthLogs', initialHealth);

    // Initial Finances
    const initialFinances = [
      {
        id: 'fin-1',
        type: 'income',
        amount: 4500.00,
        category: 'Salário / Renda Principal',
        description: 'Salário mensal recebido',
        date: today,
        createdAt: new Date().toISOString()
      },
      {
        id: 'fin-2',
        type: 'expense',
        amount: 850.00,
        category: 'Alimentação & Mercado',
        description: 'Compras mensais para casa',
        date: today,
        createdAt: new Date().toISOString()
      },
      {
        id: 'fin-3',
        type: 'expense',
        amount: 190.00,
        category: 'Saúde & Farmácia',
        description: 'Vitaminas e suplementos de bem-estar',
        date: yesterday,
        createdAt: new Date().toISOString()
      },
      {
        id: 'fin-4',
        type: 'expense',
        amount: 320.00,
        category: 'Transporte',
        description: 'Combustível do veículo',
        date: yesterday,
        createdAt: new Date().toISOString()
      }
    ];

    for (const f of initialFinances) {
      await this.put('finances', f);
    }

    // Initial Journal Entry
    const initialJournal = [
      {
        id: 'journal-1',
        date: today,
        title: 'Um Novo Começo com Vida Integrada',
        content: 'Hoje dei o primeiro passo para organizar toda a minha rotina, saúde física e mental, hábitos saudáveis e finanças em um único lugar seguro no meu próprio aparelho.',
        gratitude: [
          'Minha saúde e disposição para evoluir a cada dia',
          'A oportunidade de aprender algo novo hoje',
          'Pela paz de espírito e foco no que realmente importa'
        ],
        mood: 'energized',
        createdAt: new Date().toISOString()
      }
    ];

    for (const j of initialJournal) {
      await this.put('journal', j);
    }

    // Initial Wheel of Life
    const initialWheel = {
      id: 'current',
      assessmentDate: today,
      scores: {
        health: 8,
        career: 7,
        finances: 7,
        relationships: 8,
        family: 9,
        growth: 8,
        leisure: 6,
        spirituality: 7
      },
      notes: 'Equilíbrio sólido em família e saúde. Meta de aumentar momentos de lazer e descanso consciente.'
    };
    await this.put('wheelOfLife', initialWheel);

    // Initial Settings
    await this.setSetting('theme', 'dark');
    await this.setSetting('userName', 'Usuário');
    await this.setSetting('soundEnabled', true);
    await this.setSetting('dailyWaterGoal', 2500);
    await this.setSetting('installedPromptDismissed', false);
  }
}

// Global instance
window.vidaDB = new LocalDatabase();
