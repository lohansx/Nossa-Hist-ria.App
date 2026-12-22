/**
 * NOSSA HISTÓRIA ❤️
 * Banco de Dados Multi-Espaços Persistente (IndexedDB + LocalStorage Fallback)
 * Suporta múltiplos espaços, categorias customizáveis, tarefas editáveis, memórias e compartilhamento por link.
 */

class StoryDatabase {
  constructor() {
    this.dbName = "NossaHistoriaDB_v4";
    this.version = 1;
    this.db = null;
    this.isReady = false;
    this.useLocalStorageFallback = false;

    this.SPACES_KEY = "nh_spaces_v4";
    this.ACTIVE_SPACE_KEY = "nh_active_space_v4";
    this.SPACE_DATA_PREFIX = "nh_space_data_";
  }

  async init() {
    if (this.isReady) return true;

    if (window.authManager) {
      window.authManager.init();
    }

    try {
      if (!window.indexedDB) {
        this.useLocalStorageFallback = true;
        this.ensureInitialData();
        this.isReady = true;
        return true;
      }

      await Promise.race([
        new Promise((resolve) => {
          const request = window.indexedDB.open(this.dbName, this.version);

          request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains("spaceData")) {
              db.createObjectStore("spaceData", { keyPath: "spaceId" });
            }
          };

          request.onsuccess = (event) => {
            this.db = event.target.result;
            this.ensureInitialData();
            this.isReady = true;
            resolve(true);
          };

          request.onerror = () => {
            this.useLocalStorageFallback = true;
            this.ensureInitialData();
            this.isReady = true;
            resolve(true);
          };
        }),

        new Promise((resolve) => setTimeout(() => {
          if (!this.isReady) {
            this.useLocalStorageFallback = true;
            this.ensureInitialData();
            this.isReady = true;
            resolve(true);
          }
        }, 700))
      ]);

      return true;
    } catch (err) {
      console.warn("Usando LocalStorage para persistência:", err);
      this.useLocalStorageFallback = true;
      this.ensureInitialData();
      this.isReady = true;
      return true;
    }
  }

  /* ------------------- MIGRAÇÃO E INICIALIZAÇÃO ------------------- */
  ensureInitialData() {
    let spaces = this.readSpacesMeta();

    if (!spaces || spaces.length === 0) {
      // Verificar se existe legado v3 no localStorage para migrar sem perder nada
      const legacyExp = localStorage.getItem("nh_experiences");
      const legacyMem = localStorage.getItem("nh_memories");
      const legacySet = localStorage.getItem("nh_settings");

      const defaultId = "space_default";
      const inviteCode = this.generateInviteCode();

      const parsedSettings = legacySet ? { ...DEFAULT_SETTINGS, ...JSON.parse(legacySet) } : { ...DEFAULT_SETTINGS };
      if (!parsedSettings.participants || !Array.isArray(parsedSettings.participants)) {
        parsedSettings.participants = parsedSettings.coupleNames ? [parsedSettings.coupleNames] : ["Nós Dois"];
      }

      let initialTasks = [];
      const defaultCatId = "cat_experiencias";
      const initialCategories = [
        { id: defaultCatId, name: "Experiências do Casal", emoji: "❤️", color: "#7A1A2E", order: 0 }
      ];

      if (legacyExp) {
        try {
          const parsedExp = JSON.parse(legacyExp);
          initialTasks = parsedExp.map((e, idx) => ({
            ...e,
            id: Number(e.id) || (idx + 1),
            categoryId: defaultCatId,
            category: e.category || "Experiências do Casal",
            subTag: e.category || "Romântico",
            assignee: "Nós Dois",
            isOriginal25: true
          }));
        } catch {
          initialTasks = this.buildTasksFromTemplate("experiencias", defaultCatId, "Experiências do Casal");
        }
      } else {
        initialTasks = this.buildTasksFromTemplate("experiencias", defaultCatId, "Experiências do Casal");
      }

      const initialMemories = legacyMem ? JSON.parse(legacyMem) : [];

      const defaultSpaceMeta = {
        id: defaultId,
        name: parsedSettings.spaceName || "Nossa História ❤️",
        ownerId: "guest_local",
        sharedWith: [],
        inviteCode,
        isSharedCopy: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      spaces = [defaultSpaceMeta];
      this.writeSpacesMeta(spaces);
      localStorage.setItem(this.ACTIVE_SPACE_KEY, defaultId);

      this.writeSpaceDataSync(defaultId, {
        spaceId: defaultId,
        settings: parsedSettings,
        categories: initialCategories,
        experiences: initialTasks,
        memories: initialMemories
      });
    }
  }

  generateInviteCode() {
    return "NH-" + Math.random().toString(36).substring(2, 6).toUpperCase() + "-" + Math.random().toString(36).substring(2, 5).toUpperCase();
  }

  buildTasksFromTemplate(templateKey, categoryId, categoryName, startId = 1) {
    const tpl = CATEGORY_TEMPLATES.find(t => t.key === templateKey);
    if (!tpl) return [];
    return tpl.tasks.map((t, i) => ({
      id: startId + i,
      title: t.title,
      description: t.description || "",
      romanticTip: t.romanticTip || "",
      categoryId,
      category: categoryName,
      subTag: t.subTag || "",
      status: "pendente",
      scheduledDate: null,
      scheduledTime: null,
      scheduledLocation: "",
      completedDate: null,
      dueDate: null,
      assignee: "Nós Dois",
      notes: "",
      funnyMoments: "",
      rating: 5,
      photos: [],
      isOriginal25: templateKey === "experiencias",
      updatedAt: new Date().toISOString()
    }));
  }

  /* ------------------- GERENCIAMENTO DE ESPAÇOS ------------------- */
  readSpacesMeta() {
    try {
      return JSON.parse(localStorage.getItem(this.SPACES_KEY) || "[]");
    } catch {
      return [];
    }
  }

  writeSpacesMeta(spaces) {
    localStorage.setItem(this.SPACES_KEY, JSON.stringify(spaces));
  }

  getAccessibleSpaces() {
    const all = this.readSpacesMeta();
    if (!window.authManager) return all;
    const accessible = all.filter(s => window.authManager.canAccessSpace(s));
    return accessible;
  }

  getActiveSpaceId() {
    const accessible = this.getAccessibleSpaces();
    const saved = localStorage.getItem(this.ACTIVE_SPACE_KEY);
    if (saved && accessible.some(s => s.id === saved)) {
      return saved;
    }
    if (accessible.length > 0) {
      localStorage.setItem(this.ACTIVE_SPACE_KEY, accessible[0].id);
      return accessible[0].id;
    }
    return null;
  }

  async ensureUserHasSpace() {
    const accessible = this.getAccessibleSpaces();
    if (accessible.length === 0) {
      const user = window.authManager.getCurrentUser();
      const created = await this.createSpace({
        name: `Espaço de ${user.name} ❤️`,
        coupleNames: user.name,
        participants: [user.name],
        theme: "wine-romantic",
        templateId: "couple-full"
      });
      return created.id;
    }
    return this.getActiveSpaceId();
  }

  async setActiveSpace(spaceId) {
    localStorage.setItem(this.ACTIVE_SPACE_KEY, spaceId);
    return spaceId;
  }

  async createSpace({ name, coupleNames, participants, theme = "wine-romantic", templateId = "couple-full" }) {
    await this.init();
    const user = window.authManager ? window.authManager.getCurrentUser() : { id: "guest_local" };
    const spaceId = "space_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
    const cleanName = (name || "Novo Espaço ❤️").trim();

    const tpl = SPACE_TEMPLATES.find(t => t.id === templateId) || SPACE_TEMPLATES[0];
    const categories = [];
    let experiences = [];
    let nextId = 1;

    if (tpl.categories.length === 0) {
      categories.push({ id: "cat_geral", name: "Geral", emoji: "✨", color: "#7A1A2E", order: 0 });
    } else {
      tpl.categories.forEach((catKey, index) => {
        const catTpl = CATEGORY_TEMPLATES.find(c => c.key === catKey);
        if (catTpl) {
          const catId = `cat_${catKey}_${Date.now().toString(36).slice(-3)}_${index}`;
          categories.push({
            id: catId,
            name: catTpl.name.replace("25 ", ""),
            emoji: catTpl.emoji,
            color: catTpl.color,
            order: index
          });
          const tasks = this.buildTasksFromTemplate(catKey, catId, catTpl.name.replace("25 ", ""), nextId);
          nextId += tasks.length;
          experiences = experiences.concat(tasks);
        }
      });
    }

    const parsedParticipants = Array.isArray(participants) && participants.length > 0
      ? participants
      : (coupleNames ? coupleNames.split(/[&,]/).map(s => s.trim()).filter(Boolean) : ["Nós Dois"]);

    const settings = {
      ...DEFAULT_SETTINGS,
      spaceName: cleanName,
      coupleNames: coupleNames || cleanName,
      participants: parsedParticipants,
      theme
    };

    const meta = {
      id: spaceId,
      name: cleanName,
      ownerId: user.id,
      sharedWith: [],
      inviteCode: this.generateInviteCode(),
      isSharedCopy: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const spaces = this.readSpacesMeta();
    spaces.push(meta);
    this.writeSpacesMeta(spaces);

    await this.writeSpaceData(spaceId, {
      spaceId,
      settings,
      categories,
      experiences,
      memories: []
    });

    localStorage.setItem(this.ACTIVE_SPACE_KEY, spaceId);
    return meta;
  }

  async deleteSpace(spaceId) {
    await this.init();
    let spaces = this.readSpacesMeta();
    spaces = spaces.filter(s => s.id !== spaceId);
    this.writeSpacesMeta(spaces);

    localStorage.removeItem(this.SPACE_DATA_PREFIX + spaceId);
    if (!this.useLocalStorageFallback && this.db) {
      try {
        const tx = this.db.transaction(["spaceData"], "readwrite");
        tx.objectStore("spaceData").delete(spaceId);
      } catch (e) {
        console.warn(e);
      }
    }

    const nextId = await this.ensureUserHasSpace();
    return nextId;
  }

  /* ------------------- LEITURA / ESCRITA POR ESPAÇO ------------------- */
  writeSpaceDataSync(spaceId, data) {
    try {
      localStorage.setItem(this.SPACE_DATA_PREFIX + spaceId, JSON.stringify(data));
    } catch (e) {
      console.warn("LocalStorage cheio (muitas fotos). Mantendo no IndexedDB.", e);
    }
  }

  async readSpaceData(spaceId) {
    await this.init();
    const targetId = spaceId || await this.ensureUserHasSpace();

    // Tentar IndexedDB primeiro (suporta fotos pesadas sem limite de 5MB)
    if (!this.useLocalStorageFallback && this.db) {
      const fromIDB = await new Promise((resolve) => {
        try {
          const tx = this.db.transaction(["spaceData"], "readonly");
          const req = tx.objectStore("spaceData").get(targetId);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
      if (fromIDB) return fromIDB;
    }

    const raw = localStorage.getItem(this.SPACE_DATA_PREFIX + targetId);
    if (raw) {
      return JSON.parse(raw);
    }

    // Fallback seguro caso esteja vazio
    return {
      spaceId: targetId,
      settings: { ...DEFAULT_SETTINGS },
      categories: [{ id: "cat_geral", name: "Geral", emoji: "✨", color: "#7A1A2E", order: 0 }],
      experiences: [],
      memories: []
    };
  }

  async writeSpaceData(spaceId, data) {
    await this.init();
    const targetId = spaceId || this.getActiveSpaceId();
    data.spaceId = targetId;

    // Atualizar timestamp nos metadados do espaço
    const spaces = this.readSpacesMeta();
    const metaIdx = spaces.findIndex(s => s.id === targetId);
    if (metaIdx >= 0) {
      spaces[metaIdx].updatedAt = new Date().toISOString();
      if (data.settings && data.settings.spaceName) {
        spaces[metaIdx].name = data.settings.spaceName;
      }
      this.writeSpacesMeta(spaces);
    }

    this.writeSpaceDataSync(targetId, data);

    if (!this.useLocalStorageFallback && this.db) {
      try {
        const tx = this.db.transaction(["spaceData"], "readwrite");
        tx.objectStore("spaceData").put(data);
      } catch (err) {
        console.warn("Erro ao gravar spaceData no IndexedDB:", err);
      }
    }
    return data;
  }

  /* ------------------- CATEGORIAS ------------------- */
  async getAllCategories() {
    const data = await this.readSpaceData();
    const cats = data.categories || [];
    cats.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    return cats;
  }

  async saveCategory(category) {
    const data = await this.readSpaceData();
    if (!data.categories) data.categories = [];

    if (!category.id) {
      category.id = "cat_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5);
      category.order = data.categories.length;
    }

    const idx = data.categories.findIndex(c => c.id === category.id);
    if (idx >= 0) {
      const oldName = data.categories[idx].name;
      data.categories[idx] = { ...data.categories[idx], ...category };
      // Atualizar nome da categoria nas tarefas vinculadas
      if (oldName !== category.name && data.experiences) {
        data.experiences.forEach(t => {
          if (t.categoryId === category.id) t.category = category.name;
        });
      }
    } else {
      data.categories.push(category);
    }

    await this.writeSpaceData(data.spaceId, data);
    return category;
  }

  async moveCategory(catId, direction) {
    const data = await this.readSpaceData();
    const cats = (data.categories || []).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const idx = cats.findIndex(c => c.id === catId);
    if (idx < 0) return;

    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= cats.length) return;

    const temp = cats[idx];
    cats[idx] = cats[targetIdx];
    cats[targetIdx] = temp;

    cats.forEach((c, i) => { c.order = i; });
    data.categories = cats;
    await this.writeSpaceData(data.spaceId, data);
  }

  async deleteCategory(catId) {
    const data = await this.readSpaceData();
    data.categories = (data.categories || []).filter(c => c.id !== catId);

    // Garantir ao menos 1 categoria ou mover tarefas órfãs para outra categoria
    if (data.categories.length === 0) {
      data.categories.push({ id: "cat_geral", name: "Geral", emoji: "✨", color: "#7A1A2E", order: 0 });
    }
    const fallbackCat = data.categories[0];
    (data.experiences || []).forEach(t => {
      if (t.categoryId === catId) {
        t.categoryId = fallbackCat.id;
        t.category = fallbackCat.name;
      }
    });

    await this.writeSpaceData(data.spaceId, data);
    return true;
  }

  async applyCategoryTemplate(templateKey) {
    const tpl = CATEGORY_TEMPLATES.find(t => t.key === templateKey);
    if (!tpl) return null;

    const data = await this.readSpaceData();
    const cleanName = tpl.name.replace("25 ", "");
    let existingCat = (data.categories || []).find(c => c.name.toLowerCase() === cleanName.toLowerCase());

    if (!existingCat) {
      existingCat = {
        id: `cat_${templateKey}_${Date.now().toString(36).slice(-4)}`,
        name: cleanName,
        emoji: tpl.emoji,
        color: tpl.color,
        order: (data.categories || []).length
      };
      data.categories.push(existingCat);
    }

    const maxId = (data.experiences || []).reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
    const newTasks = this.buildTasksFromTemplate(templateKey, existingCat.id, existingCat.name, maxId + 1);

    // Evitar duplicar títulos idênticos na mesma categoria
    const existingTitles = new Set((data.experiences || []).map(t => t.title.toLowerCase()));
    const filteredNew = newTasks.filter(t => !existingTitles.has(t.title.toLowerCase()));

    data.experiences = (data.experiences || []).concat(filteredNew);
    await this.writeSpaceData(data.spaceId, data);
    return { category: existingCat, addedCount: filteredNew.length };
  }

  /* ------------------- TAREFAS / EXPERIÊNCIAS ------------------- */
  async getAllExperiences() {
    const data = await this.readSpaceData();
    return data.experiences || [];
  }

  async getExperience(id) {
    const numId = Number(id);
    const all = await this.getAllExperiences();
    return all.find(e => Number(e.id) === numId) || null;
  }

  async createTask(taskData) {
    const data = await this.readSpaceData();
    const maxId = (data.experiences || []).reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
    const cats = data.categories || [];
    const matchedCat = cats.find(c => c.id === taskData.categoryId) || cats[0] || { id: "cat_geral", name: "Geral" };

    const newTask = {
      id: maxId + 1,
      title: (taskData.title || "Nova atividade").trim(),
      description: (taskData.description || "").trim(),
      romanticTip: (taskData.romanticTip || "").trim(),
      categoryId: matchedCat.id,
      category: matchedCat.name,
      subTag: taskData.subTag || "",
      status: taskData.status || "pendente",
      scheduledDate: taskData.scheduledDate || null,
      scheduledTime: taskData.scheduledTime || null,
      scheduledLocation: taskData.scheduledLocation || "",
      completedDate: taskData.status === "concluida" ? (taskData.completedDate || new Date().toISOString().split("T")[0]) : null,
      dueDate: taskData.dueDate || null,
      assignee: taskData.assignee || "Nós Dois",
      notes: taskData.notes || "",
      funnyMoments: taskData.funnyMoments || "",
      rating: taskData.rating || 5,
      photos: taskData.photos || [],
      isOriginal25: false,
      updatedAt: new Date().toISOString()
    };

    data.experiences = data.experiences || [];
    data.experiences.push(newTask);
    await this.writeSpaceData(data.spaceId, data);
    return newTask;
  }

  async saveExperience(experience) {
    const data = await this.readSpaceData();
    experience.id = Number(experience.id);
    experience.updatedAt = new Date().toISOString();

    if (experience.categoryId && data.categories) {
      const cat = data.categories.find(c => c.id === experience.categoryId);
      if (cat) experience.category = cat.name;
    }

    data.experiences = data.experiences || [];
    const idx = data.experiences.findIndex(e => Number(e.id) === experience.id);
    if (idx >= 0) data.experiences[idx] = experience;
    else data.experiences.push(experience);

    await this.writeSpaceData(data.spaceId, data);
    return experience;
  }

  async deleteExperience(id) {
    const numId = Number(id);
    const data = await this.readSpaceData();
    data.experiences = (data.experiences || []).filter(e => Number(e.id) !== numId);
    await this.writeSpaceData(data.spaceId, data);
    return true;
  }

  /* ------------------- MEMÓRIAS ------------------- */
  async getAllMemories() {
    const data = await this.readSpaceData();
    const list = [...(data.memories || [])];
    list.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
    return list;
  }

  async saveMemory(memory) {
    const data = await this.readSpaceData();
    if (!memory.id) {
      memory.id = "mem_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5);
    }
    memory.updatedAt = new Date().toISOString();

    data.memories = data.memories || [];
    const idx = data.memories.findIndex(m => m.id === memory.id);
    if (idx >= 0) data.memories[idx] = memory;
    else data.memories.push(memory);

    await this.writeSpaceData(data.spaceId, data);
    return memory;
  }

  async deleteMemory(id) {
    const data = await this.readSpaceData();
    data.memories = (data.memories || []).filter(m => m.id !== id);
    await this.writeSpaceData(data.spaceId, data);
    return true;
  }

  /* ------------------- CONFIGURAÇÕES ------------------- */
  async getSettings() {
    const data = await this.readSpaceData();
    return { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
  }

  async saveSettings(settingsObj) {
    const data = await this.readSpaceData();
    data.settings = { ...DEFAULT_SETTINGS, ...settingsObj };
    await this.writeSpaceData(data.spaceId, data);
    return data.settings;
  }

  /* ------------------- COMPARTILHAMENTO POR LINK ------------------- */
  async generateShareLink(includePhotos = false) {
    const activeId = this.getActiveSpaceId();
    const spaces = this.readSpacesMeta();
    const meta = spaces.find(s => s.id === activeId);
    const data = await this.readSpaceData(activeId);

    const payload = {
      v: 4,
      inviteCode: meta ? meta.inviteCode : this.generateInviteCode(),
      settings: data.settings,
      categories: data.categories,
      experiences: (data.experiences || []).map(e => ({
        ...e,
        photos: includePhotos ? e.photos : []
      })),
      memories: includePhotos ? (data.memories || []) : []
    };

    const json = JSON.stringify(payload);
    // Encode UTF-8 para base64 seguro em URL
    const bytes = new TextEncoder().encode(json);
    let bin = "";
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    const b64 = btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

    const baseUrl = window.location.href.split("#")[0].split("?")[0];
    return {
      url: `${baseUrl}#join=${b64}`,
      length: b64.length,
      inviteCode: payload.inviteCode
    };
  }

  async importSharedSpaceFromToken(token) {
    let b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const payload = JSON.parse(json);

    if (!payload.settings || !Array.isArray(payload.experiences)) {
      throw new Error("Link de compartilhamento inválido.");
    }

    const user = window.authManager ? window.authManager.getCurrentUser() : { id: "guest_local" };
    const newId = "space_shared_" + Date.now();
    const spaceName = payload.settings.spaceName || "Espaço Compartilhado ❤️";

    const meta = {
      id: newId,
      name: spaceName,
      ownerId: user.id,
      sharedWith: [user.id],
      inviteCode: payload.inviteCode || this.generateInviteCode(),
      isSharedCopy: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const spaces = this.readSpacesMeta();
    spaces.push(meta);
    this.writeSpacesMeta(spaces);

    await this.writeSpaceData(newId, {
      spaceId: newId,
      settings: payload.settings,
      categories: payload.categories || [],
      experiences: payload.experiences || [],
      memories: payload.memories || []
    });

    localStorage.setItem(this.ACTIVE_SPACE_KEY, newId);
    return meta;
  }

  /* ------------------- BACKUP E RESTAURAÇÃO ------------------- */
  async exportBackup() {
    const data = await this.readSpaceData();
    const spaces = this.readSpacesMeta();
    const meta = spaces.find(s => s.id === data.spaceId);

    const backupData = {
      version: 4,
      appName: data.settings?.spaceName || "Nossa História ❤️",
      exportedAt: new Date().toISOString(),
      meta,
      settings: data.settings,
      categories: data.categories,
      experiences: data.experiences,
      memories: data.memories
    };

    const jsonString = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStr = new Date().toISOString().split("T")[0];
    a.href = url;
    a.download = `nossa-historia-espaco-${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return true;
  }

  async importBackup(jsonString, asNewSpace = false) {
    const parsed = JSON.parse(jsonString);
    if (!parsed.experiences || !Array.isArray(parsed.experiences)) {
      throw new Error("Arquivo de backup inválido.");
    }

    await this.init();

    // Garantir categorias para backups v1/v3
    let categories = parsed.categories;
    let experiences = parsed.experiences;
    if (!categories || categories.length === 0) {
      const catId = "cat_experiencias";
      categories = [{ id: catId, name: "Experiências do Casal", emoji: "❤️", color: "#7A1A2E", order: 0 }];
      experiences = experiences.map(e => ({ ...e, categoryId: e.categoryId || catId }));
    }

    if (asNewSpace) {
      const user = window.authManager ? window.authManager.getCurrentUser() : { id: "guest_local" };
      const newId = "space_imp_" + Date.now();
      const meta = {
        id: newId,
        name: parsed.settings?.spaceName || "Espaço Importado ❤️",
        ownerId: user.id,
        sharedWith: [],
        inviteCode: this.generateInviteCode(),
        isSharedCopy: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const spaces = this.readSpacesMeta();
      spaces.push(meta);
      this.writeSpacesMeta(spaces);
      await this.writeSpaceData(newId, {
        spaceId: newId,
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
        categories,
        experiences,
        memories: parsed.memories || []
      });
      localStorage.setItem(this.ACTIVE_SPACE_KEY, newId);
      return true;
    }

    const activeId = this.getActiveSpaceId();
    await this.writeSpaceData(activeId, {
      spaceId: activeId,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      categories,
      experiences,
      memories: parsed.memories || []
    });
    return true;
  }

  async resetAllProgress() {
    const data = await this.readSpaceData();
    data.experiences = (data.experiences || []).map(item => ({
      ...item,
      status: "pendente",
      scheduledDate: null,
      scheduledTime: null,
      scheduledLocation: "",
      completedDate: null,
      notes: "",
      funnyMoments: "",
      rating: 5,
      photos: [],
      updatedAt: new Date().toISOString()
    }));
    data.memories = [];
    await this.writeSpaceData(data.spaceId, data);
    return true;
  }
}

window.storyDB = new StoryDatabase();
