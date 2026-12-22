/**
 * NOSSA HISTÓRIA ❤️
 * Camada de Autenticação, Perfis Locais e Privacidade de Espaços (auth.js)
 * Preparada para uso imediato no navegador e pronta para integração com Supabase/Firebase.
 */

class AuthManager {
  constructor() {
    this.USERS_KEY = "nh_users_v1";
    this.SESSION_KEY = "nh_session_v1";
    this.currentUser = null;
  }

  init() {
    const sessionRaw = localStorage.getItem(this.SESSION_KEY);
    if (sessionRaw) {
      try {
        const session = JSON.parse(sessionRaw);
        const users = this.getUsers();
        const found = users.find(u => u.id === session.userId);
        if (found) {
          this.currentUser = {
            id: found.id,
            name: found.name,
            email: found.email,
            isGuest: false
          };
          return this.currentUser;
        }
      } catch (e) {
        console.warn("Sessão inválida, usando modo local.", e);
      }
    }

    // Modo visitante / uso imediato sem cadastro obrigatório
    this.currentUser = {
      id: "guest_local",
      name: "Visitante",
      email: "",
      isGuest: true
    };
    return this.currentUser;
  }

  getUsers() {
    try {
      return JSON.parse(localStorage.getItem(this.USERS_KEY) || "[]");
    } catch {
      return [];
    }
  }

  saveUsers(users) {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  }

  hashPassword(str) {
    // Hash determinístico simples para isolamento local no navegador
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0;
    }
    return "h_" + Math.abs(hash).toString(36);
  }

  register(name, email, password) {
    const cleanName = (name || "").trim();
    const cleanEmail = (email || "").trim().toLowerCase();
    const cleanPass = (password || "").trim();

    if (!cleanName || !cleanEmail || cleanPass.length < 4) {
      throw new Error("Preencha nome, e-mail válido e senha com pelo menos 4 caracteres.");
    }

    const users = this.getUsers();
    if (users.some(u => u.email === cleanEmail)) {
      throw new Error("Já existe uma conta cadastrada com este e-mail.");
    }

    const newUser = {
      id: "usr_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      name: cleanName,
      email: cleanEmail,
      passwordHash: this.hashPassword(cleanPass),
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    this.saveUsers(users);

    this.setSession(newUser);
    return this.currentUser;
  }

  login(email, password) {
    const cleanEmail = (email || "").trim().toLowerCase();
    const cleanPass = (password || "").trim();
    const users = this.getUsers();

    const user = users.find(u => u.email === cleanEmail && u.passwordHash === this.hashPassword(cleanPass));
    if (!user) {
      throw new Error("E-mail ou senha incorretos.");
    }

    this.setSession(user);
    return this.currentUser;
  }

  setSession(user) {
    this.currentUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      isGuest: false
    };
    localStorage.setItem(this.SESSION_KEY, JSON.stringify({
      userId: user.id,
      loggedInAt: new Date().toISOString()
    }));
  }

  logout() {
    localStorage.removeItem(this.SESSION_KEY);
    this.currentUser = {
      id: "guest_local",
      name: "Visitante",
      email: "",
      isGuest: true
    };
    return this.currentUser;
  }

  getCurrentUser() {
    if (!this.currentUser) this.init();
    return this.currentUser;
  }

  canAccessSpace(space) {
    if (!space) return false;
    const user = this.getCurrentUser();
    // Espaços do visitante são visíveis no modo local; contas logadas veem seus próprios espaços ou espaços compartilhados com elas
    if (user.isGuest) {
      return !space.ownerId || space.ownerId === "guest_local" || (space.sharedWith && space.sharedWith.includes("guest_local"));
    }
    return space.ownerId === user.id ||
      space.ownerId === "guest_local" && !space.privateToGuest ||
      (space.sharedWith && (space.sharedWith.includes(user.id) || space.sharedWith.includes(user.email)));
  }
}

window.authManager = new AuthManager();
