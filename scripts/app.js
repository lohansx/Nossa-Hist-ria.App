/**
 * NOSSA HISTÓRIA ❤️
 * Controlador Principal da Plataforma Multi-Espaços (app.js)
 */

class StoryApp {
  constructor() {
    this.currentView = "home";
    this.experiences = [];
    this.categories = [];
    this.settings = {};
    this.filterStatus = "todas";
    this.filterCategory = "todas";
    this.checklistViewMode = "cards"; // 'cards' | 'list'
    this.searchTerm = "";
    this.activeExperienceId = null; // null = criando nova tarefa
    this.tempModalPhotos = [];
    this.selectedThemeInModal = "wine-romantic";
  }

  async init() {
    console.log("Iniciando Nossa História ❤️...");

    // 1. Verificar se o usuário chegou através de um link compartilhado (#join=...)
    await this.handleIncomingShareLink();

    // 2. Inicializar Banco de Dados e Garantir Espaço Ativo
    await window.storyDB.init();
    await window.storyDB.ensureUserHasSpace();
    await this.loadActiveSpaceData();

    // 3. Inicializar Módulos Subjacentes
    await window.coupleCalendar.init();
    await window.memoryGallery.init();
    await window.romanticRoulette.init();
    await window.storyTimeline.init();

    // 4. Vincular Eventos
    this.bindNavigation();
    this.bindFilterAndSearch();
    this.bindModalEvents();
    this.bindSettingsEvents();
    this.bindSpaceEvents();
    this.bindCategoryEvents();
    this.bindAuthEvents();

    // 5. Renderizar Interface Inicial
    this.applySettingsToUI();
    this.updateStatsAndProgress();
    this.renderHomeCategories();
    this.renderHomeHighlights();
    this.renderCategoryFilterBar();
    this.renderExperiencesList();
    this.updateHeaderUserUI();

    this.initConfettiCanvas();
  }

  async loadActiveSpaceData() {
    this.settings = await window.storyDB.getSettings();
    this.categories = await window.storyDB.getAllCategories();
    this.experiences = await window.storyDB.getAllExperiences();
  }

  /* ------------------- LINK COMPARTILHADO (#join=...) ------------------- */
  async handleIncomingShareLink() {
    const hash = window.location.hash || "";
    if (!hash.startsWith("#join=")) return;

    const token = hash.replace("#join=", "").trim();
    if (!token) return;

    try {
      await window.storyDB.init();
      const meta = await window.storyDB.importSharedSpaceFromToken(token);
      window.location.hash = "home";
      setTimeout(() => {
        this.showToast(`Espaço "${meta.name}" importado para sua conta! ❤️`, "heart");
      }, 450);
    } catch (err) {
      console.error("Erro ao importar espaço compartilhado:", err);
      window.location.hash = "home";
      setTimeout(() => {
        this.showToast("Não foi possível ler o link compartilhado.", "info");
      }, 450);
    }
  }

  /* ------------------- NAVEGAÇÃO SPA ------------------- */
  bindNavigation() {
    const navButtons = document.querySelectorAll("[data-nav]");
    navButtons.forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const targetView = btn.getAttribute("data-nav");
        this.navigate(targetView);
      });
    });

    window.addEventListener("hashchange", () => {
      const hash = window.location.hash.replace("#", "");
      if (hash && ["home", "experiences", "calendar", "memories", "roulette", "timeline"].includes(hash)) {
        this.navigate(hash, false);
      }
    });

    if (window.location.hash) {
      const hash = window.location.hash.replace("#", "");
      if (["home", "experiences", "calendar", "memories", "roulette", "timeline"].includes(hash)) {
        this.navigate(hash, false);
      }
    }
  }

  navigate(viewName, updateHash = true) {
    this.currentView = viewName;
    if (updateHash) {
      window.location.hash = viewName;
    }

    const views = document.querySelectorAll(".app-view");
    views.forEach(v => {
      if (v.id === `view-${viewName}`) {
        v.style.display = "block";
        v.classList.add("fade-in");
      } else {
        v.style.display = "none";
        v.classList.remove("fade-in");
      }
    });

    document.querySelectorAll("[data-nav]").forEach(btn => {
      if (btn.getAttribute("data-nav") === viewName) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    window.scrollTo({ top: 0, behavior: "smooth" });

    if (viewName === "calendar") window.coupleCalendar.refresh();
    if (viewName === "memories") window.memoryGallery.refresh();
    if (viewName === "timeline") window.storyTimeline.refresh();
    if (viewName === "roulette") window.romanticRoulette.refresh();
    if (viewName === "experiences") {
      this.renderCategoryFilterBar();
      this.renderExperiencesList();
    }
    if (viewName === "home") {
      this.renderHomeCategories();
      this.renderHomeHighlights();
    }
  }

  /* ------------------- TEMA, CABEÇALHO & PERFIL DO ESPAÇO ------------------- */
  applySettingsToUI() {
    const theme = this.settings.theme || "wine-romantic";
    document.documentElement.setAttribute("data-theme", theme);

    const spaceName = this.settings.spaceName || "Nossa História ❤️";
    const subtitle = this.settings.subtitle || "Colecionando momentos, construindo memórias.";
    const participants = Array.isArray(this.settings.participants) && this.settings.participants.length > 0
      ? this.settings.participants.join(" & ")
      : (this.settings.coupleNames || "Nós Dois");

    const headerBrandTitle = document.getElementById("header-brand-title");
    const headerBrandSubtitle = document.getElementById("header-brand-subtitle");
    const headerSpaceName = document.getElementById("header-space-name");
    const bannerTitle = document.getElementById("hero-couple-title");
    const bannerSubtitle = document.getElementById("hero-couple-subtitle");
    const coupleBadge = document.getElementById("hero-couple-badge");
    const quoteEl = document.getElementById("hero-banner-quote");
    const footerQuote = document.getElementById("footer-romantic-quote");

    if (headerBrandTitle) headerBrandTitle.textContent = spaceName.replace(" ❤️", "");
    if (headerBrandSubtitle) headerBrandSubtitle.textContent = participants;
    if (headerSpaceName) headerSpaceName.textContent = spaceName;
    if (bannerTitle) bannerTitle.textContent = spaceName;
    if (bannerSubtitle) bannerSubtitle.textContent = `"${subtitle}"`;

    if (coupleBadge) {
      let anniversaryText = "";
      if (this.settings.anniversaryDate) {
        const days = this.calculateDaysTogether(this.settings.anniversaryDate);
        anniversaryText = ` • ${days} dias juntos`;
      }
      coupleBadge.innerHTML = `<span>💑</span> <span>${participants}${anniversaryText}</span> <span>✏️</span>`;
    }

    const activeQuote = this.settings.quote || MOTIVATIONAL_PHRASES[0];
    if (quoteEl) quoteEl.textContent = `"${activeQuote}"`;
    if (footerQuote) footerQuote.textContent = `"${activeQuote}"`;
  }

  calculateDaysTogether(startDateStr) {
    if (!startDateStr) return 0;
    const start = new Date(startDateStr);
    const now = new Date();
    const diff = now - start;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    return days >= 0 ? days : 0;
  }

  /* ------------------- ESTATÍSTICAS E PROGRESSO ------------------- */
  updateStatsAndProgress() {
    const total = this.experiences.length;
    const completed = this.experiences.filter(e => e.status === "concluida").length;
    const pending = total - completed;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    const totalEl = document.getElementById("stat-total-val");
    const completedEl = document.getElementById("stat-completed-val");
    const pendingEl = document.getElementById("stat-pending-val");

    if (totalEl) totalEl.textContent = String(total).padStart(2, "0");
    if (completedEl) completedEl.textContent = String(completed).padStart(2, "0");
    if (pendingEl) pendingEl.textContent = String(pending).padStart(2, "0");

    const barFill = document.getElementById("home-progress-fill");
    const percentEl = document.getElementById("home-progress-percent");
    const progressCaption = document.getElementById("home-progress-caption");

    if (barFill) barFill.style.width = `${percentage}%`;
    if (percentEl) percentEl.textContent = `${percentage}%`;
    if (progressCaption) {
      if (total === 0) {
        progressCaption.innerHTML = `<span>Adicione a primeira tarefa ou escolha um modelo pronto!</span> <span>0 itens</span>`;
      } else if (completed === 0) {
        progressCaption.innerHTML = `<span>Nossa jornada está apenas começando...</span> <span>${total} esperando</span>`;
      } else if (completed === total) {
        progressCaption.innerHTML = `<span>Parabéns! Todos os ${total} planos foram realizados! ❤️</span> <span>100% Completo!</span>`;
      } else {
        progressCaption.innerHTML = `<span>${completed} de ${total} atividades concluídas juntos</span> <span>Faltam ${pending}</span>`;
      }
    }
  }

  renderHomeCategories() {
    const grid = document.getElementById("home-categories-grid");
    if (!grid) return;

    grid.innerHTML = "";
    this.categories.forEach(cat => {
      const catTasks = this.experiences.filter(t => t.categoryId === cat.id);
      const done = catTasks.filter(t => t.status === "concluida").length;
      const total = catTasks.length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;

      const card = document.createElement("div");
      card.className = "home-cat-card";
      card.onclick = () => {
        this.filterCategory = cat.id;
        this.navigate("experiences");
      };

      card.innerHTML = `
        <div class="home-cat-top">
          <div class="home-cat-title">
            <span>${cat.emoji || "✨"}</span>
            <span>${cat.name}</span>
          </div>
          <span class="home-cat-count">${done}/${total}</span>
        </div>
        <div class="home-cat-bar">
          <div class="home-cat-bar-fill" style="width:${pct}%; background:${cat.color || "var(--wine-700)"};"></div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  renderHomeHighlights() {
    const nextPlannedContainer = document.getElementById("home-next-planned-card");
    if (!nextPlannedContainer) return;

    const planned = this.experiences.filter(e => e.status === "planejada" && (e.scheduledDate || e.dueDate));
    planned.sort((a, b) => new Date(a.scheduledDate || a.dueDate) - new Date(b.scheduledDate || b.dueDate));

    if (planned.length > 0) {
      const next = planned[0];
      const dateStr = next.scheduledDate || next.dueDate;
      const dateFormatted = this.formatDate(dateStr);
      nextPlannedContainer.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.4rem;">
          <span style="font-size:0.75rem; font-weight:700; color:var(--wine-700); text-transform:uppercase;">Próximo Compromisso</span>
          <span class="exp-status-badge planejada">Planejado</span>
        </div>
        <h4 style="font-size:1.1rem; color:var(--wine-900); margin-bottom:0.3rem;">#${next.id} - ${next.title}</h4>
        <p style="font-size:0.84rem; color:var(--gray-600); margin-bottom:0.65rem;">
          📅 <strong>${dateFormatted}</strong> ${next.scheduledTime ? `às <strong>${next.scheduledTime}</strong>` : ""} ${next.scheduledLocation ? `• 📍 ${next.scheduledLocation}` : ""}
        </p>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button class="btn-primary" style="padding:0.42rem 0.9rem; font-size:0.82rem;" onclick="window.app.quickMarkCompleted(${next.id})">
            Marcar como Concluída ❤️
          </button>
          <button class="btn-subtle" style="padding:0.42rem 0.9rem; font-size:0.82rem;" onclick="window.app.openExperienceModal(${next.id})">
            Editar Detalhes
          </button>
        </div>
      `;
    } else {
      const randomQuote = MOTIVATIONAL_PHRASES[Math.floor(Math.random() * MOTIVATIONAL_PHRASES.length)];
      nextPlannedContainer.innerHTML = `
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:1rem;">
          <div>
            <h4 style="font-size:1.05rem; color:var(--wine-900); margin-bottom:0.25rem;">Nenhum compromisso agendado ainda</h4>
            <p style="font-size:0.85rem; color:var(--gray-600);">${randomQuote}</p>
          </div>
          <div style="display:flex; gap:0.5rem;">
            <button class="btn-secondary" onclick="window.app.openNewTaskModal()" style="padding:0.5rem 0.9rem; font-size:0.82rem;">+ Nova Tarefa</button>
            <button class="btn-primary" onclick="window.app.navigate('roulette')" style="padding:0.5rem 1rem; font-size:0.84rem; white-space:nowrap;">
              Sortear Momento 🎲
            </button>
          </div>
        </div>
      `;
    }
  }

  /* ------------------- CHECKLIST & EXPERIÊNCIAS ------------------- */
  bindFilterAndSearch() {
    const searchInput = document.getElementById("exp-search-input");
    const filterPills = document.querySelectorAll(".filter-pill");
    const addTaskBtn = document.getElementById("add-new-task-btn");

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchTerm = e.target.value.toLowerCase().trim();
        this.renderExperiencesList();
      });
    }

    filterPills.forEach(pill => {
      pill.addEventListener("click", () => {
        filterPills.forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        this.filterStatus = pill.getAttribute("data-filter");
        this.renderExperiencesList();
      });
    });

    if (addTaskBtn) {
      addTaskBtn.addEventListener("click", () => this.openNewTaskModal());
    }
  }

  setChecklistViewMode(mode) {
    this.checklistViewMode = mode;
    const cardsBtn = document.getElementById("mode-cards-btn");
    const listBtn = document.getElementById("mode-list-btn");
    if (cardsBtn) cardsBtn.classList.toggle("active", mode === "cards");
    if (listBtn) listBtn.classList.toggle("active", mode === "list");
    this.renderExperiencesList();
  }

  renderCategoryFilterBar() {
    const bar = document.getElementById("category-filter-bar");
    if (!bar) return;

    bar.innerHTML = "";

    const allPill = document.createElement("button");
    allPill.className = `cat-pill ${this.filterCategory === "todas" ? "active" : ""}`;
    allPill.innerHTML = `<span>✨</span> <span>Todas (${this.experiences.length})</span>`;
    allPill.onclick = () => {
      this.filterCategory = "todas";
      this.renderCategoryFilterBar();
      this.renderExperiencesList();
    };
    bar.appendChild(allPill);

    this.categories.forEach(cat => {
      const count = this.experiences.filter(e => e.categoryId === cat.id).length;
      const pill = document.createElement("button");
      pill.className = `cat-pill ${this.filterCategory === cat.id ? "active" : ""}`;
      pill.innerHTML = `<span>${cat.emoji || "🏷️"}</span> <span>${cat.name} (${count})</span>`;
      pill.onclick = () => {
        this.filterCategory = cat.id;
        this.renderCategoryFilterBar();
        this.renderExperiencesList();
      };
      bar.appendChild(pill);
    });
  }

  renderExperiencesList() {
    const grid = document.getElementById("experiences-grid");
    if (!grid) return;

    grid.className = this.checklistViewMode === "list" ? "checklist-compact-list" : "experiences-grid";

    const list = this.experiences.filter(exp => {
      if (this.filterCategory !== "todas" && exp.categoryId !== this.filterCategory) {
        return false;
      }
      if (this.filterStatus !== "todas" && exp.status !== this.filterStatus) {
        return false;
      }
      if (this.searchTerm) {
        const titleMatch = (exp.title || "").toLowerCase().includes(this.searchTerm);
        const descMatch = (exp.description || "").toLowerCase().includes(this.searchTerm);
        const catMatch = (exp.category || "").toLowerCase().includes(this.searchTerm);
        const notesMatch = (exp.notes || "").toLowerCase().includes(this.searchTerm);
        const numMatch = String(exp.id).includes(this.searchTerm);
        return titleMatch || descMatch || catMatch || notesMatch || numMatch;
      }
      return true;
    });

    grid.innerHTML = "";

    if (list.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <h3 class="empty-state-title">Nenhum item encontrado</h3>
          <p class="empty-state-text">Crie uma nova tarefa nesta categoria ou ajuste os filtros acima.</p>
          <div style="display:flex; gap:0.5rem; margin-top:0.5rem;">
            <button class="btn-primary" onclick="window.app.openNewTaskModal()">+ Criar Nova Tarefa</button>
            <button class="btn-subtle" onclick="window.app.openTemplatesModal()">✨ Ver Ideias Prontas</button>
          </div>
        </div>
      `;
      return;
    }

    list.forEach(exp => {
      const isDone = exp.status === "concluida";
      const isPlanned = exp.status === "planejada";
      const catObj = this.categories.find(c => c.id === exp.categoryId);
      const catLabel = catObj ? `${catObj.emoji || ""} ${catObj.name}` : (exp.category || "Geral");

      if (this.checklistViewMode === "list") {
        const row = document.createElement("div");
        row.className = `compact-task-row status-${exp.status}`;
        const dateTarget = isDone ? exp.completedDate : (exp.scheduledDate || exp.dueDate);
        row.innerHTML = `
          <div class="compact-task-left">
            <button class="compact-check-btn ${isDone ? "checked" : ""}" onclick="window.app.toggleExperienceStatus(${exp.id})" title="Marcar / Desmarcar">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
            </button>
            <div class="compact-task-info">
              <span class="compact-task-title">${exp.title}</span>
              <div class="compact-task-meta">
                <span>${catLabel}</span>
                ${exp.assignee ? `<span>• 👤 ${exp.assignee}</span>` : ""}
                ${dateTarget ? `<span>• 📅 ${this.formatDate(dateTarget)}</span>` : ""}
              </div>
            </div>
          </div>
          <div class="compact-task-actions">
            <button class="btn-icon" onclick="window.app.openScheduleModal(${exp.id})" title="Agendar no Calendário">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            </button>
            <button class="btn-icon" onclick="window.app.openExperienceModal(${exp.id})" title="Editar item">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
          </div>
        `;
        grid.appendChild(row);
        return;
      }

      // Modo Cards Elegantes
      const card = document.createElement("div");
      card.className = `exp-card status-${exp.status}`;

      let statusBadgeText = "Pendente";
      if (isDone) statusBadgeText = "Concluída ❤️";
      else if (isPlanned) statusBadgeText = "Planejada ⏳";

      let dateChip = "";
      if (isDone && exp.completedDate) {
        dateChip = `
          <div class="exp-date-indicator">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            Concluída em ${this.formatDate(exp.completedDate)}
          </div>
        `;
      } else if ((isPlanned && exp.scheduledDate) || exp.dueDate) {
        const dt = exp.scheduledDate || exp.dueDate;
        dateChip = `
          <div class="exp-date-indicator" style="background:var(--status-planned-bg); color:var(--status-planned-text);">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            ${isPlanned ? "Agendado para" : "Prazo:"} ${this.formatDate(dt)}
          </div>
        `;
      }

      let photoStripHtml = "";
      if (exp.photos && exp.photos.length > 0) {
        photoStripHtml = `<div class="exp-photo-strip">`;
        exp.photos.slice(0, 4).forEach(p => {
          const src = typeof p === "string" ? p : p.dataUrl;
          photoStripHtml += `<img src="${src}" class="exp-photo-thumb" onclick="window.memoryGallery.openLightbox('${src}', '${(exp.title || "").replace(/'/g, "\\'")}')" alt="Foto">`;
        });
        if (exp.photos.length > 4) {
          photoStripHtml += `<span style="font-size:0.75rem; color:var(--wine-700); font-weight:700; align-self:center;">+${exp.photos.length - 4}</span>`;
        }
        photoStripHtml += `</div>`;
      }

      card.innerHTML = `
        <div class="exp-card-header">
          <span class="exp-number-tag">#${String(exp.id).padStart(2, "0")} • ${catLabel}</span>
          <span class="exp-status-badge ${exp.status}">${statusBadgeText}</span>
        </div>

        <div class="exp-card-body">
          <h3 class="exp-title">${exp.title}</h3>
          ${exp.description ? `<p class="exp-desc">${exp.description}</p>` : ""}

          ${exp.assignee ? `<div style="font-size:0.76rem; color:var(--gray-600); font-weight:600;">👤 ${exp.assignee}</div>` : ""}
          ${dateChip}
          ${photoStripHtml}

          ${exp.romanticTip ? `
            <div class="exp-tip-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
              <span><strong>Dica:</strong> ${exp.romanticTip}</span>
            </div>
          ` : ""}
        </div>

        <div class="exp-card-footer">
          <button class="btn-card-action btn-card-complete ${isDone ? "is-done" : ""}" onclick="window.app.toggleExperienceStatus(${exp.id})" title="${isDone ? "Desmarcar conclusão" : "Marcar como concluída"}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            ${isDone ? "Concluída" : "Concluir"}
          </button>

          <div style="display:flex; gap:0.35rem;">
            <button class="btn-icon" onclick="window.app.openScheduleModal(${exp.id})" title="Adicionar ao Calendário">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            </button>

            <button class="btn-icon" onclick="window.app.openExperienceModal(${exp.id})" title="Editar item / Fotos / Observações">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
          </div>
        </div>
      `;

      grid.appendChild(card);
    });
  }

  async toggleExperienceStatus(id) {
    const exp = await window.storyDB.getExperience(id);
    if (!exp) return;

    if (exp.status === "concluida") {
      exp.status = "pendente";
      exp.completedDate = null;
      await window.storyDB.saveExperience(exp);
      this.showToast(`Item #${exp.id} voltou para Pendente.`, "info");
    } else {
      exp.status = "concluida";
      if (!exp.completedDate) {
        exp.completedDate = new Date().toISOString().split("T")[0];
      }
      await window.storyDB.saveExperience(exp);
      this.triggerHeartConfetti();
      this.showToast(`Item #${exp.id} concluído! ❤️`, "heart");
    }

    await this.refreshAll();
  }

  async quickMarkCompleted(id) {
    await this.toggleExperienceStatus(id);
  }

  /* ------------------- MODAL CRIAR / EDITAR TAREFA ------------------- */
  bindModalEvents() {
    document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop || e.target.classList.contains("close-modal-btn")) {
          this.closeModal(backdrop.id);
        }
      });
    });

    const saveExpBtn = document.getElementById("save-experience-modal-btn");
    if (saveExpBtn) {
      saveExpBtn.addEventListener("click", () => this.saveActiveExperienceModal());
    }

    const deleteExpBtn = document.getElementById("delete-experience-modal-btn");
    if (deleteExpBtn) {
      deleteExpBtn.addEventListener("click", () => {
        if (!this.activeExperienceId) return;
        const idToDelete = this.activeExperienceId;
        this.confirmAction(
          "Excluir item do checklist?",
          "Esta tarefa e suas observações serão removidas deste espaço.",
          async () => {
            await window.storyDB.deleteExperience(idToDelete);
            this.closeModal("experience-details-modal");
            this.showToast("Item excluído com sucesso.", "check");
            await this.refreshAll();
          }
        );
      });
    }

    const saveScheduleBtn = document.getElementById("save-schedule-modal-btn");
    if (saveScheduleBtn) {
      saveScheduleBtn.addEventListener("click", () => this.saveScheduleModal());
    }

    const fileInput = document.getElementById("exp-modal-photo-file");
    const previewContainer = document.getElementById("exp-modal-photos-preview");

    if (fileInput && previewContainer) {
      fileInput.addEventListener("change", async (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;

        for (const file of files) {
          try {
            const compressed = await window.memoryGallery.compressImage(file);
            this.tempModalPhotos.push(compressed);
            this.renderModalPhotoThumbs(previewContainer);
          } catch (err) {
            console.error("Erro na compressão de foto:", err);
            this.showToast("Erro ao processar imagem.", "info");
          }
        }
      });
    }
  }

  populateTaskModalSelects(selectedCategoryId, selectedAssignee) {
    const catSelect = document.getElementById("exp-modal-category-select");
    const assigneeSelect = document.getElementById("exp-modal-assignee-select");

    if (catSelect) {
      catSelect.innerHTML = "";
      this.categories.forEach(c => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = `${c.emoji || ""} ${c.name}`;
        catSelect.appendChild(opt);
      });
      if (selectedCategoryId && this.categories.some(c => c.id === selectedCategoryId)) {
        catSelect.value = selectedCategoryId;
      }
    }

    if (assigneeSelect) {
      assigneeSelect.innerHTML = "";
      const participants = Array.isArray(this.settings.participants) && this.settings.participants.length > 0
        ? this.settings.participants
        : ["Nós Dois"];
      const options = [...new Set(["Nós Dois", ...participants])];
      options.forEach(p => {
        const opt = document.createElement("option");
        opt.value = p;
        opt.textContent = p;
        assigneeSelect.appendChild(opt);
      });
      if (selectedAssignee && options.includes(selectedAssignee)) {
        assigneeSelect.value = selectedAssignee;
      }
    }
  }

  openNewTaskModal() {
    this.activeExperienceId = null;

    document.getElementById("exp-modal-number").textContent = "NOVO ITEM";
    document.getElementById("exp-modal-heading").textContent = "Adicionar Tarefa ou Experiência";
    document.getElementById("exp-modal-title-input").value = "";
    document.getElementById("exp-modal-desc-input").value = "";
    document.getElementById("exp-modal-tip-input").value = "";
    document.getElementById("exp-modal-status-select").value = "pendente";
    document.getElementById("exp-modal-due-date").value = "";
    document.getElementById("exp-modal-completed-date").value = "";
    document.getElementById("exp-modal-notes").value = "";
    document.getElementById("exp-modal-funny").value = "";
    document.getElementById("exp-modal-photo-file").value = "";

    const defaultCat = this.filterCategory !== "todas" ? this.filterCategory : (this.categories[0]?.id || "");
    this.populateTaskModalSelects(defaultCat, "Nós Dois");

    this.tempModalPhotos = [];
    this.renderModalPhotoThumbs(document.getElementById("exp-modal-photos-preview"));

    const delBtn = document.getElementById("delete-experience-modal-btn");
    if (delBtn) delBtn.style.display = "none";

    this.openModal("experience-details-modal");
  }

  async openExperienceModal(id) {
    this.activeExperienceId = id;
    const exp = await window.storyDB.getExperience(id);
    if (!exp) return;

    document.getElementById("exp-modal-number").textContent = `#${String(exp.id).padStart(2, "0")} • EDITAR ITEM`;
    document.getElementById("exp-modal-heading").textContent = exp.title;
    document.getElementById("exp-modal-title-input").value = exp.title || "";
    document.getElementById("exp-modal-desc-input").value = exp.description || "";
    document.getElementById("exp-modal-tip-input").value = exp.romanticTip || "";
    document.getElementById("exp-modal-status-select").value = exp.status || "pendente";
    document.getElementById("exp-modal-due-date").value = exp.scheduledDate || exp.dueDate || "";
    document.getElementById("exp-modal-completed-date").value = exp.completedDate || "";
    document.getElementById("exp-modal-notes").value = exp.notes || "";
    document.getElementById("exp-modal-funny").value = exp.funnyMoments || "";
    document.getElementById("exp-modal-photo-file").value = "";

    this.populateTaskModalSelects(exp.categoryId, exp.assignee || "Nós Dois");

    this.tempModalPhotos = (exp.photos || []).map(p => typeof p === "string" ? p : p.dataUrl);
    this.renderModalPhotoThumbs(document.getElementById("exp-modal-photos-preview"));

    const delBtn = document.getElementById("delete-experience-modal-btn");
    if (delBtn) delBtn.style.display = "inline-flex";

    this.openModal("experience-details-modal");
  }

  renderModalPhotoThumbs(container) {
    if (!container) return;
    container.innerHTML = "";
    this.tempModalPhotos.forEach((photoUrl, index) => {
      const wrap = document.createElement("div");
      wrap.style.position = "relative";
      wrap.style.display = "inline-block";
      wrap.innerHTML = `
        <img src="${photoUrl}" style="width:70px; height:70px; border-radius:8px; object-fit:cover; border:1px solid #ddd;">
        <span style="position:absolute; top:-5px; right:-5px; background:#DC2626; color:#fff; border-radius:50%; width:20px; height:20px; display:flex; align-items:center; justify-content:center; font-size:12px; cursor:pointer;" onclick="window.app.removeModalPhoto(${index})">×</span>
      `;
      container.appendChild(wrap);
    });
  }

  removeModalPhoto(index) {
    this.tempModalPhotos.splice(index, 1);
    const container = document.getElementById("exp-modal-photos-preview");
    if (container) this.renderModalPhotoThumbs(container);
  }

  async saveActiveExperienceModal() {
    const title = document.getElementById("exp-modal-title-input").value.trim();
    if (!title) {
      alert("Por favor, informe um título para a tarefa ou experiência.");
      return;
    }

    const categoryId = document.getElementById("exp-modal-category-select").value;
    const assignee = document.getElementById("exp-modal-assignee-select").value;
    const description = document.getElementById("exp-modal-desc-input").value.trim();
    const romanticTip = document.getElementById("exp-modal-tip-input").value.trim();
    const status = document.getElementById("exp-modal-status-select").value;
    const dueDate = document.getElementById("exp-modal-due-date").value || null;
    const compDate = document.getElementById("exp-modal-completed-date").value || null;
    const notes = document.getElementById("exp-modal-notes").value.trim();
    const funnyMoments = document.getElementById("exp-modal-funny").value.trim();

    if (!this.activeExperienceId) {
      // Criando nova tarefa
      const created = await window.storyDB.createTask({
        title,
        categoryId,
        assignee,
        description,
        romanticTip,
        status,
        scheduledDate: status === "planejada" ? dueDate : null,
        dueDate,
        completedDate: compDate,
        notes,
        funnyMoments,
        photos: this.tempModalPhotos
      });
      if (created.status === "concluida") this.triggerHeartConfetti();
      this.closeModal("experience-details-modal");
      this.showToast(`"${created.title}" adicionada ao checklist! ✨`, "check");
      await this.refreshAll();
      return;
    }

    // Editando existente
    const exp = await window.storyDB.getExperience(this.activeExperienceId);
    if (!exp) return;

    const prevStatus = exp.status;
    exp.title = title;
    exp.categoryId = categoryId;
    exp.assignee = assignee;
    exp.description = description;
    exp.romanticTip = romanticTip;
    exp.status = status;
    exp.dueDate = dueDate;
    if (status === "planejada" && dueDate) exp.scheduledDate = dueDate;
    exp.notes = notes;
    exp.funnyMoments = funnyMoments;
    exp.photos = this.tempModalPhotos;
    exp.completedDate = status === "concluida"
      ? (compDate || exp.completedDate || new Date().toISOString().split("T")[0])
      : compDate;

    await window.storyDB.saveExperience(exp);

    if (prevStatus !== "concluida" && exp.status === "concluida") {
      this.triggerHeartConfetti();
    }

    this.closeModal("experience-details-modal");
    this.showToast(`Item #${exp.id} salvo com sucesso! ❤️`, "check");
    await this.refreshAll();
  }

  /* ------------------- GERENCIADOR DE CATEGORIAS & MODELOS ------------------- */
  bindCategoryEvents() {
    const saveCatBtn = document.getElementById("save-category-btn");
    if (saveCatBtn) {
      saveCatBtn.addEventListener("click", async () => {
        const editId = document.getElementById("cat-edit-id").value;
        const emoji = document.getElementById("cat-emoji-input").value.trim() || "✨";
        const name = document.getElementById("cat-name-input").value.trim();
        const color = document.getElementById("cat-color-input").value || "#7A1A2E";

        if (!name) {
          alert("Digite um nome para a categoria.");
          return;
        }

        await window.storyDB.saveCategory({ id: editId || null, name, emoji, color });
        this.resetCategoryForm();
        this.showToast(`Categoria "${name}" salva! 🏷️`, "check");
        await this.refreshAll();
        this.renderCategoryManagerList();
      });
    }
  }

  openCategoryManagerModal() {
    this.resetCategoryForm();
    this.renderCategoryManagerList();
    this.openModal("category-manager-modal");
  }

  resetCategoryForm() {
    document.getElementById("cat-edit-id").value = "";
    document.getElementById("cat-emoji-input").value = "✨";
    document.getElementById("cat-name-input").value = "";
    document.getElementById("cat-color-input").value = "#7A1A2E";
    document.getElementById("cat-form-heading").textContent = "Criar Nova Categoria";
    document.getElementById("cat-cancel-edit-btn").style.display = "none";
  }

  editCategoryInForm(catId) {
    const cat = this.categories.find(c => c.id === catId);
    if (!cat) return;
    document.getElementById("cat-edit-id").value = cat.id;
    document.getElementById("cat-emoji-input").value = cat.emoji || "✨";
    document.getElementById("cat-name-input").value = cat.name;
    document.getElementById("cat-color-input").value = cat.color || "#7A1A2E";
    document.getElementById("cat-form-heading").textContent = `Editando: ${cat.name}`;
    document.getElementById("cat-cancel-edit-btn").style.display = "inline-flex";
  }

  renderCategoryManagerList() {
    const container = document.getElementById("category-manager-list");
    if (!container) return;
    container.innerHTML = "";

    this.categories.forEach((cat, idx) => {
      const count = this.experiences.filter(t => t.categoryId === cat.id).length;
      const row = document.createElement("div");
      row.className = "manager-item-row";
      row.innerHTML = `
        <div style="display:flex; align-items:center; gap:0.6rem;">
          <span style="width:12px; height:12px; border-radius:50%; background:${cat.color || "#7A1A2E"}; display:inline-block;"></span>
          <span>${cat.emoji || "✨"}</span>
          <div>
            <strong style="font-size:0.9rem; color:var(--wine-900);">${cat.name}</strong>
            <div style="font-size:0.74rem; color:var(--gray-600);">${count} ${count === 1 ? "item" : "itens"}</div>
          </div>
        </div>
        <div style="display:flex; gap:0.3rem; align-items:center;">
          ${idx > 0 ? `<button class="btn-icon" style="width:30px; height:30px;" onclick="window.app.moveCat('${cat.id}', 'up')" title="Subir">↑</button>` : ""}
          ${idx < this.categories.length - 1 ? `<button class="btn-icon" style="width:30px; height:30px;" onclick="window.app.moveCat('${cat.id}', 'down')" title="Descer">↓</button>` : ""}
          <button class="btn-subtle" style="padding:0.28rem 0.6rem; font-size:0.75rem;" onclick="window.app.editCategoryInForm('${cat.id}')">Editar</button>
          <button class="btn-outline-danger" style="padding:0.28rem 0.55rem; font-size:0.75rem;" onclick="window.app.confirmDeleteCategory('${cat.id}', '${cat.name.replace(/'/g, "\\'")}')">×</button>
        </div>
      `;
      container.appendChild(row);
    });
  }

  async moveCat(catId, dir) {
    await window.storyDB.moveCategory(catId, dir);
    await this.refreshAll();
    this.renderCategoryManagerList();
  }

  confirmDeleteCategory(catId, name) {
    if (this.categories.length <= 1) {
      alert("O espaço precisa ter pelo menos uma categoria.");
      return;
    }
    this.confirmAction(
      `Excluir categoria "${name}"?`,
      "As tarefas desta categoria não serão apagadas — elas serão movidas para a primeira categoria restante.",
      async () => {
        await window.storyDB.deleteCategory(catId);
        if (this.filterCategory === catId) this.filterCategory = "todas";
        await this.refreshAll();
        this.renderCategoryManagerList();
        this.showToast(`Categoria "${name}" removida.`, "check");
      }
    );
  }

  openTemplatesModal() {
    const listEl = document.getElementById("templates-catalog-list");
    if (listEl) {
      listEl.innerHTML = "";
      CATEGORY_TEMPLATES.forEach(tpl => {
        const card = document.createElement("div");
        card.className = "template-pack-card";
        card.innerHTML = `
          <div>
            <div style="display:flex; align-items:center; gap:0.45rem; margin-bottom:0.25rem;">
              <span style="font-size:1.15rem;">${tpl.emoji}</span>
              <strong style="color:var(--wine-900); font-size:0.95rem;">${tpl.name}</strong>
              <span style="font-size:0.72rem; background:var(--blush-100); color:var(--wine-800); padding:2px 7px; border-radius:99px; font-weight:700;">${tpl.tasks.length} ideias</span>
            </div>
            <p style="font-size:0.8rem; color:var(--gray-600);">${tpl.description}</p>
          </div>
          <button class="btn-primary" style="padding:0.45rem 0.9rem; font-size:0.78rem; white-space:nowrap;" onclick="window.app.addTemplatePack('${tpl.key}')">
            + Adicionar
          </button>
        `;
        listEl.appendChild(card);
      });
    }
    this.openModal("templates-modal");
  }

  async addTemplatePack(templateKey) {
    const res = await window.storyDB.applyCategoryTemplate(templateKey);
    if (res) {
      this.closeModal("templates-modal");
      this.showToast(`Seção "${res.category.name}" adicionada (${res.addedCount} itens)! ✨`, "heart");
      await this.refreshAll();
    }
  }

  /* ------------------- ESPAÇOS & COMPARTILHAMENTO ------------------- */
  bindSpaceEvents() {
    const openSpacesBtn = document.getElementById("open-spaces-btn");
    const heroShareBtn = document.getElementById("hero-share-btn");
    const createSpaceBtn = document.getElementById("create-new-space-btn");
    const copyShareBtn = document.getElementById("copy-share-link-btn");
    const exportShareBtn = document.getElementById("export-space-share-btn");

    if (openSpacesBtn) openSpacesBtn.addEventListener("click", () => this.openSpacesModal());
    if (heroShareBtn) heroShareBtn.addEventListener("click", () => this.openSpacesModal());

    if (createSpaceBtn) {
      createSpaceBtn.addEventListener("click", async () => {
        const name = document.getElementById("new-space-name-input").value.trim();
        const partRaw = document.getElementById("new-space-participants-input").value.trim();
        const templateId = document.getElementById("new-space-template-select").value;

        if (!name) {
          alert("Digite um nome para o novo espaço.");
          return;
        }

        const participants = partRaw ? partRaw.split(",").map(s => s.trim()).filter(Boolean) : ["Nós Dois"];
        await window.storyDB.createSpace({
          name,
          coupleNames: participants.join(" & "),
          participants,
          theme: this.settings.theme || "wine-romantic",
          templateId
        });

        document.getElementById("new-space-name-input").value = "";
        document.getElementById("new-space-participants-input").value = "";
        this.filterCategory = "todas";
        this.closeModal("spaces-modal");
        this.showToast(`Espaço "${name}" criado! ❤️`, "heart");
        await this.refreshAll();
      });
    }

    if (copyShareBtn) {
      copyShareBtn.addEventListener("click", async () => {
        try {
          const share = await window.storyDB.generateShareLink(false);
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(share.url);
            this.showToast("Link de convite copiado! Envie para quem você ama 🔗", "check");
          } else {
            prompt("Copie o link abaixo para compartilhar este espaço:", share.url);
          }
        } catch (err) {
          console.error(err);
          this.showToast("Erro ao gerar link de convite.", "info");
        }
      });
    }

    if (exportShareBtn) {
      exportShareBtn.addEventListener("click", async () => {
        await window.storyDB.exportBackup();
        this.showToast("Arquivo completo baixado! Envie o JSON para importar com fotos 💾", "check");
      });
    }
  }

  openSpacesModal() {
    const activeId = window.storyDB.getActiveSpaceId();
    const spaces = window.storyDB.getAccessibleSpaces();
    const activeMeta = spaces.find(s => s.id === activeId);

    const codeBadge = document.getElementById("space-invite-code-badge");
    if (codeBadge && activeMeta) {
      codeBadge.textContent = `Código: ${activeMeta.inviteCode}`;
    }

    const listEl = document.getElementById("spaces-list-container");
    if (listEl) {
      listEl.innerHTML = "";
      spaces.forEach(sp => {
        const isCurrent = sp.id === activeId;
        const row = document.createElement("div");
        row.className = `manager-item-row ${isCurrent ? "is-active-space" : ""}`;
        row.innerHTML = `
          <div>
            <strong style="font-size:0.92rem; color:var(--wine-900);">${sp.name}</strong>
            <div style="font-size:0.74rem; color:var(--gray-600);">
              ${isCurrent ? "● Espaço ativo agora" : "Clique para abrir"} ${sp.isSharedCopy ? "• 🔗 Compartilhado" : ""}
            </div>
          </div>
          <div style="display:flex; gap:0.4rem;">
            ${!isCurrent ? `<button class="btn-primary" style="padding:0.35rem 0.75rem; font-size:0.78rem;" onclick="window.app.switchSpace('${sp.id}')">Abrir</button>` : ""}
            ${spaces.length > 1 ? `<button class="btn-outline-danger" style="padding:0.3rem 0.6rem; font-size:0.75rem;" onclick="window.app.confirmDeleteSpace('${sp.id}', '${sp.name.replace(/'/g, "\\'")}')">×</button>` : ""}
          </div>
        `;
        listEl.appendChild(row);
      });
    }

    const tplSelect = document.getElementById("new-space-template-select");
    if (tplSelect && tplSelect.options.length === 0) {
      SPACE_TEMPLATES.forEach(t => {
        const opt = document.createElement("option");
        opt.value = t.id;
        opt.textContent = t.name;
        tplSelect.appendChild(opt);
      });
    }

    this.openModal("spaces-modal");
  }

  async switchSpace(spaceId) {
    await window.storyDB.setActiveSpace(spaceId);
    this.filterCategory = "todas";
    this.filterStatus = "todas";
    this.closeModal("spaces-modal");
    await this.refreshAll();
    this.showToast(`Espaço alterado para "${this.settings.spaceName}"! ✨`, "check");
  }

  confirmDeleteSpace(spaceId, name) {
    this.confirmAction(
      `Excluir o espaço "${name}"?`,
      "Todos os itens, fotos e memórias deste espaço serão removidos permanentemente deste navegador.",
      async () => {
        await window.storyDB.deleteSpace(spaceId);
        this.filterCategory = "todas";
        await this.refreshAll();
        this.openSpacesModal();
        this.showToast(`Espaço "${name}" excluído.`, "check");
      }
    );
  }

  /* ------------------- CONTA, LOGIN & PRIVACIDADE ------------------- */
  bindAuthEvents() {
    const openAuthBtn = document.getElementById("open-auth-btn");
    if (openAuthBtn) {
      openAuthBtn.addEventListener("click", () => this.openAuthModal());
    }
  }

  updateHeaderUserUI() {
    const user = window.authManager ? window.authManager.getCurrentUser() : { name: "Visitante", isGuest: true };
    const label = document.getElementById("header-user-name");
    if (label) {
      label.textContent = user.isGuest ? "Entrar" : user.name.split(" ")[0];
    }
  }

  openAuthModal() {
    const body = document.getElementById("auth-modal-body");
    const user = window.authManager.getCurrentUser();

    if (!user.isGuest) {
      body.innerHTML = `
        <div style="background:var(--blush-50); padding:1.1rem; border-radius:var(--radius-md); border:1px solid var(--blush-200);">
          <div style="font-size:0.78rem; text-transform:uppercase; font-weight:700; color:var(--wine-700);">Conta Conectada</div>
          <h4 style="font-size:1.15rem; margin:0.2rem 0;">${user.name}</h4>
          <p style="font-size:0.84rem; color:var(--gray-600);">${user.email}</p>
        </div>
        <p style="font-size:0.84rem; color:var(--gray-600);">
          Seus espaços privados ficam isolados nesta conta neste navegador. Use "Meus Espaços" para gerenciar seus checklists ou gerar links de compartilhamento.
        </p>
        <button class="btn-outline-danger" id="auth-logout-btn" style="width:fit-content;">Sair da Conta</button>
      `;
      document.getElementById("auth-logout-btn").onclick = async () => {
        window.authManager.logout();
        await window.storyDB.ensureUserHasSpace();
        this.updateHeaderUserUI();
        await this.refreshAll();
        this.closeModal("auth-modal");
        this.showToast("Você saiu da conta e voltou ao modo local.", "info");
      };
    } else {
      body.innerHTML = `
        <p style="font-size:0.85rem; color:var(--gray-600);">
          Crie sua conta gratuita para isolar seus espaços privados neste dispositivo. A estrutura também está pronta para sincronização em nuvem (Supabase/Firebase).
        </p>
        <div style="display:flex; gap:0.5rem;">
          <button class="filter-pill active" id="tab-login-btn" onclick="window.app.toggleAuthTab('login')">Entrar</button>
          <button class="filter-pill" id="tab-register-btn" onclick="window.app.toggleAuthTab('register')">Criar Conta</button>
        </div>

        <div id="auth-login-form" style="display:flex; flex-direction:column; gap:0.75rem;">
          <div class="form-group">
            <label class="form-label">E-mail</label>
            <input type="email" class="form-input" id="login-email-input" placeholder="seu@email.com">
          </div>
          <div class="form-group">
            <label class="form-label">Senha</label>
            <input type="password" class="form-input" id="login-pass-input" placeholder="Sua senha">
          </div>
          <button class="btn-primary" id="submit-login-btn">Entrar na Minha Conta</button>
        </div>

        <div id="auth-register-form" style="display:none; flex-direction:column; gap:0.75rem;">
          <div class="form-group">
            <label class="form-label">Seu Nome</label>
            <input type="text" class="form-input" id="reg-name-input" placeholder="Ex: Lucas">
          </div>
          <div class="form-group">
            <label class="form-label">E-mail</label>
            <input type="email" class="form-input" id="reg-email-input" placeholder="seu@email.com">
          </div>
          <div class="form-group">
            <label class="form-label">Senha (mín. 4 caracteres)</label>
            <input type="password" class="form-input" id="reg-pass-input" placeholder="Crie uma senha">
          </div>
          <button class="btn-primary" id="submit-register-btn">Criar Conta Gratuita ✨</button>
        </div>
      `;

      document.getElementById("submit-login-btn").onclick = async () => {
        try {
          const email = document.getElementById("login-email-input").value;
          const pass = document.getElementById("login-pass-input").value;
          const u = window.authManager.login(email, pass);
          await window.storyDB.ensureUserHasSpace();
          this.updateHeaderUserUI();
          await this.refreshAll();
          this.closeModal("auth-modal");
          this.showToast(`Bem-vindo(a) de volta, ${u.name}! ❤️`, "heart");
        } catch (err) {
          alert(err.message);
        }
      };

      document.getElementById("submit-register-btn").onclick = async () => {
        try {
          const name = document.getElementById("reg-name-input").value;
          const email = document.getElementById("reg-email-input").value;
          const pass = document.getElementById("reg-pass-input").value;
          const u = window.authManager.register(name, email, pass);
          await window.storyDB.ensureUserHasSpace();
          this.updateHeaderUserUI();
          await this.refreshAll();
          this.closeModal("auth-modal");
          this.showToast(`Conta criada para ${u.name}! Seu espaço privado está pronto ❤️`, "heart");
        } catch (err) {
          alert(err.message);
        }
      };
    }

    this.openModal("auth-modal");
  }

  toggleAuthTab(tab) {
    const loginForm = document.getElementById("auth-login-form");
    const regForm = document.getElementById("auth-register-form");
    const loginBtn = document.getElementById("tab-login-btn");
    const regBtn = document.getElementById("tab-register-btn");
    if (!loginForm || !regForm) return;

    if (tab === "login") {
      loginForm.style.display = "flex";
      regForm.style.display = "none";
      loginBtn.classList.add("active");
      regBtn.classList.remove("active");
    } else {
      loginForm.style.display = "none";
      regForm.style.display = "flex";
      regBtn.classList.add("active");
      loginBtn.classList.remove("active");
    }
  }

  /* ------------------- CONFIGURAÇÕES, TEMAS & BACKUP ------------------- */
  bindSettingsEvents() {
    const openSettingsBtn = document.getElementById("open-settings-btn");
    const coupleBadge = document.getElementById("hero-couple-badge");
    const saveSettingsBtn = document.getElementById("save-settings-btn");
    const exportBtn = document.getElementById("export-backup-btn");
    const importInput = document.getElementById("import-backup-file");
    const resetBtn = document.getElementById("reset-progress-btn");

    if (openSettingsBtn) openSettingsBtn.addEventListener("click", () => this.openSettingsModal());
    if (coupleBadge) coupleBadge.addEventListener("click", () => this.openSettingsModal());

    if (saveSettingsBtn) {
      saveSettingsBtn.addEventListener("click", async () => {
        const spaceName = document.getElementById("settings-space-name-input").value.trim() || "Nossa História ❤️";
        const namesRaw = document.getElementById("settings-names-input").value.trim();
        const subtitle = document.getElementById("settings-subtitle-input").value.trim() || DEFAULT_SETTINGS.subtitle;
        const dateVal = document.getElementById("settings-date-input").value || "";
        const quote = document.getElementById("settings-quote-input").value.trim() || DEFAULT_SETTINGS.quote;

        const participants = namesRaw ? namesRaw.split(/[&,]/).map(s => s.trim()).filter(Boolean) : ["Nós Dois"];

        this.settings.spaceName = spaceName;
        this.settings.subtitle = subtitle;
        this.settings.participants = participants;
        this.settings.coupleNames = participants.join(" & ");
        this.settings.anniversaryDate = dateVal;
        this.settings.quote = quote;
        this.settings.theme = this.selectedThemeInModal || "wine-romantic";

        await window.storyDB.saveSettings(this.settings);
        this.applySettingsToUI();
        this.closeModal("settings-modal");
        this.showToast("Personalização salva com carinho! ❤️", "check");
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener("click", async () => {
        await window.storyDB.exportBackup();
        this.showToast("Backup baixado com sucesso! Guarde com carinho 💾", "check");
      });
    }

    if (importInput) {
      importInput.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            await window.storyDB.importBackup(event.target.result, true);
            this.showToast("Backup importado como um novo espaço! 🎉", "heart");
            this.closeModal("settings-modal");
            await this.refreshAll();
          } catch (err) {
            alert("Erro ao ler o arquivo de backup. Verifique se é um arquivo JSON válido.");
          }
        };
        reader.readAsText(file);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        this.confirmAction(
          "Reiniciar progresso deste espaço?",
          "Todas as atividades deste espaço voltarão para 'Pendente' e as fotos serão limpas. Esta ação não poderá ser desfeita.",
          async () => {
            await window.storyDB.resetAllProgress();
            this.closeModal("settings-modal");
            this.showToast("Progresso reiniciado. Um novo capítulo começa agora! ❤️", "heart");
            await this.refreshAll();
          }
        );
      });
    }
  }

  openSettingsModal() {
    document.getElementById("settings-space-name-input").value = this.settings.spaceName || "Nossa História ❤️";
    document.getElementById("settings-names-input").value = Array.isArray(this.settings.participants)
      ? this.settings.participants.join(", ")
      : (this.settings.coupleNames || "");
    document.getElementById("settings-subtitle-input").value = this.settings.subtitle || "";
    document.getElementById("settings-date-input").value = this.settings.anniversaryDate || "";
    document.getElementById("settings-quote-input").value = this.settings.quote || "";

    this.selectedThemeInModal = this.settings.theme || "wine-romantic";
    this.renderThemeSelector();
    this.openModal("settings-modal");
  }

  renderThemeSelector() {
    const grid = document.getElementById("theme-selector-grid");
    if (!grid) return;
    grid.innerHTML = "";

    VISUAL_THEMES.forEach(t => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `theme-option ${this.selectedThemeInModal === t.id ? "active" : ""}`;
      btn.onclick = () => {
        this.selectedThemeInModal = t.id;
        document.documentElement.setAttribute("data-theme", t.id);
        this.renderThemeSelector();
      };
      btn.innerHTML = `
        <div class="theme-swatches">
          ${t.swatches.map(c => `<span class="theme-swatch-dot" style="background:${c};"></span>`).join("")}
        </div>
        <strong style="font-size:0.84rem; color:var(--dark-900); display:block;">${t.name}</strong>
        <span style="font-size:0.72rem; color:var(--gray-600); line-height:1.25; display:block; margin-top:2px;">${t.desc}</span>
      `;
      grid.appendChild(btn);
    });
  }

  /* ------------------- MODAL DE AGENDAMENTO ------------------- */
  openScheduleModal(experienceId = null, prefilledDate = "") {
    const selectEl = document.getElementById("schedule-experience-select");
    const dateInput = document.getElementById("schedule-date-input");
    const timeInput = document.getElementById("schedule-time-input");
    const locationInput = document.getElementById("schedule-location-input");
    const notesInput = document.getElementById("schedule-notes-input");

    if (selectEl) {
      selectEl.innerHTML = "";
      this.experiences.forEach(exp => {
        const isSelected = Number(experienceId) === Number(exp.id) ? "selected" : "";
        selectEl.innerHTML += `<option value="${exp.id}" ${isSelected}>#${exp.id} - ${exp.title}</option>`;
      });
      if (experienceId) selectEl.value = experienceId;
    }

    if (dateInput) dateInput.value = prefilledDate || new Date().toISOString().split("T")[0];
    if (timeInput) timeInput.value = "19:00";
    if (locationInput) locationInput.value = "";
    if (notesInput) notesInput.value = "";

    this.openModal("schedule-modal");
  }

  async saveScheduleModal() {
    const selectEl = document.getElementById("schedule-experience-select");
    const dateInput = document.getElementById("schedule-date-input");
    const timeInput = document.getElementById("schedule-time-input");
    const locationInput = document.getElementById("schedule-location-input");
    const notesInput = document.getElementById("schedule-notes-input");

    const expId = Number(selectEl.value);
    const date = dateInput.value;
    if (!date) {
      alert("Por favor, selecione uma data.");
      return;
    }

    const exp = await window.storyDB.getExperience(expId);
    if (!exp) return;

    exp.status = "planejada";
    exp.scheduledDate = date;
    exp.scheduledTime = timeInput.value || null;
    exp.scheduledLocation = locationInput.value.trim() || "";
    if (notesInput.value.trim()) {
      exp.notes = (exp.notes ? exp.notes + "\n" : "") + notesInput.value.trim();
    }

    await window.storyDB.saveExperience(exp);

    this.closeModal("schedule-modal");
    this.showToast(`Item #${exp.id} agendado para ${this.formatDate(date)}! 📅`, "calendar");
    await this.refreshAll();
  }

  /* ------------------- CONFIRMAÇÃO, MODAIS & TOASTS ------------------- */
  confirmAction(title, message, onConfirmCallback) {
    const modal = document.getElementById("confirm-action-modal");
    const titleEl = document.getElementById("confirm-modal-title");
    const msgEl = document.getElementById("confirm-modal-message");
    const yesBtn = document.getElementById("confirm-modal-yes-btn");

    if (!modal) return;
    titleEl.textContent = title;
    msgEl.textContent = message;

    yesBtn.onclick = async () => {
      this.closeModal("confirm-action-modal");
      if (onConfirmCallback) await onConfirmCallback();
    };

    this.openModal("confirm-action-modal");
  }

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add("active");
      document.body.style.overflow = "hidden";
    }
  }

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove("active");
      document.body.style.overflow = "";
    }
  }

  showToast(message, type = "heart") {
    let container = document.getElementById("app-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "app-toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast";

    let iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
    if (type === "calendar") {
      iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
    } else if (type === "check") {
      iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
    }

    toast.innerHTML = `${iconSvg} <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3600);
  }

  /* ------------------- CONFETES DE CORAÇÃO ------------------- */
  initConfettiCanvas() {
    this.canvas = document.getElementById("confetti-canvas");
    if (!this.canvas) {
      this.canvas = document.createElement("canvas");
      this.canvas.id = "confetti-canvas";
      this.canvas.className = "confetti-canvas";
      document.body.appendChild(this.canvas);
    }
    this.ctx = this.canvas.getContext("2d");
    this.resizeCanvas();
    window.addEventListener("resize", () => this.resizeCanvas());
  }

  resizeCanvas() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  triggerHeartConfetti() {
    if (!this.canvas || !this.ctx) return;
    this.resizeCanvas();

    const particles = [];
    const colors = ["#7A1A2E", "#99223B", "#B52B47", "#E99EAE", "#F4CAD3", "#C5A059", "#FFFFFF"];

    for (let i = 0; i < 48; i++) {
      particles.push({
        x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 300,
        y: window.innerHeight * 0.65 + (Math.random() - 0.5) * 100,
        size: Math.random() * 16 + 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 9,
        vy: -Math.random() * 12 - 5,
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 10,
        alpha: 1
      });
    }

    const drawHeart = (ctx, x, y, size, color, alpha, rotation) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = color;
      ctx.beginPath();
      const topCurveHeight = size * 0.3;
      ctx.moveTo(0, topCurveHeight);
      ctx.bezierCurveTo(-size / 2, -topCurveHeight, -size, topCurveHeight / 2, 0, size);
      ctx.bezierCurveTo(size, topCurveHeight / 2, size / 2, -topCurveHeight, 0, topCurveHeight);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    let animationFrame;
    const animate = () => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      let alive = false;
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.rotation += p.vRot;
        p.alpha -= 0.015;
        if (p.alpha > 0) {
          alive = true;
          drawHeart(this.ctx, p.x, p.y, p.size, p.color, p.alpha, p.rotation);
        }
      });
      if (alive) animationFrame = requestAnimationFrame(animate);
      else {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        cancelAnimationFrame(animationFrame);
      }
    };
    animate();
  }

  /* ------------------- ATUALIZAÇÃO GERAL ------------------- */
  async refreshAll() {
    await this.loadActiveSpaceData();
    this.applySettingsToUI();
    this.updateStatsAndProgress();
    this.renderHomeCategories();
    this.renderHomeHighlights();
    this.renderCategoryFilterBar();
    this.renderExperiencesList();
    await window.coupleCalendar.refresh();
    await window.memoryGallery.refresh();
    await window.storyTimeline.refresh();
    await window.romanticRoulette.refresh();
  }

  formatDate(isoString) {
    if (!isoString) return "";
    const parts = isoString.split("-");
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return isoString;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.app = new StoryApp();
  window.app.init();
});
