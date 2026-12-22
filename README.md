# Nossa História ❤️
### *Plataforma de Checklist Compartilhado, Planos & Álbum de Memórias*

> *"Não queremos apenas passar o tempo juntos. Queremos ter histórias para contar sobre ele."*

---

## 🌟 Sobre a Plataforma

O **Nossa História** nasceu como uma agenda particular para um casal organizar experiências, rotina e lembranças — e evoluiu para uma **plataforma pública, interativa e 100% personalizável**, pronta para qualquer pessoa ou casal criar seu próprio espaço, montar suas listas, acompanhar metas e transformar pequenas ideias em histórias para contar.

Funciona diretamente no navegador (sem exigir instalação ou servidor pago), salva tudo automaticamente e pode ser instalado como aplicativo no celular (**PWA**) ou publicado gratuitamente na internet.

---

## ✨ Principais Recursos

### 1. 🗂️ Tudo Editável & Categorias Livres
- **Crie, edite e exclua tarefas** com título, descrição, dica, prazo, responsável e observações.
- **Crie categorias e seções personalizadas** com nome, emoji, cor e ordenação livre.
- **Catálogo de Ideias Prontas (1 clique):**
  - 25 Experiências do Casal ❤️
  - Tarefas Domésticas 🏠
  - Planos e Objetivos 🎯
  - Lista de Compras 🛒
  - Lugares para Conhecer 📍
  - Filmes e Séries 🎬
  - Receitas para Experimentar 🍝
  - Organização Financeira 💰
  - Projetos Pessoais ✨
  - Datas Especiais 🎉
  - Metas Semanais e Mensais 📅
- **Dois modos de visualização:** Cards elegantes (ideal para experiências e planos) ou Lista Compacta (ideal para compras e rotina rápida).

### 2. 🎨 Personalização & 5 Temas Visuais
Cada espaço pode ter seu próprio nome, subtítulo, lista de participantes, data especial de início e **tema visual**:
- **Vinho Clássico** (original)
- **Lavanda & Noite**
- **Oliva & Areia**
- **Oceano & Coral**
- **Minimalista Grafite**

### 3. 🏠 Espaços Individuais, Compartilhamento por Link & Privacidade
- **Múltiplos Espaços:** Crie quantos espaços quiser (ex: *"Nossa História ❤️"*, *"Casa & Rotina"*, *"Viagem 2027"*) usando modelos prontos ou começando em branco.
- **Compartilhamento por Link (`#join=...`):** Gere um link de convite para enviar pelo WhatsApp. Quem abrir o link importa o espaço automaticamente para o próprio navegador. Também é possível enviar o arquivo completo `.json` com fotos.
- **Contas Locais & Privacidade:** Sistema de cadastro e login integrado (`scripts/auth.js`) que isola os espaços privados por usuário neste navegador, já estruturado para futura conexão com banco em nuvem (Supabase ou Firebase).

### 4. 📅 Calendário, 📸 Mural de Memórias, 🎲 Surpresa do Dia & ⏳ Linha do Tempo
- **Calendário Compartilhado:** Visualize compromissos planejados e concluídos, agende datas e exporte eventos `.ics`.
- **Mural de Memórias:** Álbum Polaroid com compressão automática de fotos, relatos e visualizador em tela cheia.
- **Surpresa do Dia:** Sorteia aleatoriamente uma atividade ainda não concluída (de todas as categorias ou de uma categoria específica).
- **Linha do Tempo:** Histórico cronológico de tudo o que foi vivido e concluído.

---

## 📂 Estrutura de Arquivos

```text
nossa-historia/
├── assets/               # Ícones SVG e PNG (192x192 e 512x512) para PWA
├── scripts/
│   ├── app.js            # Controlador principal, SPA router, espaços, categorias e temas
│   ├── auth.js           # Cadastro, login local e isolamento de privacidade por usuário
│   ├── calendar.js       # Calendário mensal interativo e exportador .ics
│   ├── data.js           # 25 experiências, 11 modelos de categorias, temas e frases
│   ├── db.js             # Persistência multi-espaços (IndexedDB + LocalStorage) e links
│   ├── gallery.js        # Mural de memórias, compressão de imagens e lightbox
│   ├── roulette.js       # Sorteador por categoria "Escolha nosso próximo momento"
│   └── timeline.js       # Linha do tempo cronológica
├── styles/
│   ├── components.css    # Cards, checklist compacto, calendário, mural, temas e modais
│   └── main.css          # Variáveis dos 5 temas, tipografia e navegação responsiva
├── index.html            # Aplicação SPA completa
├── manifest.json         # Manifesto PWA
├── sw.js                 # Service Worker offline
└── README.md             # Documentação do projeto
```

---

## 🌐 Como Publicar Gratuitamente e Divulgar

### Opção 1: Netlify Drop (Mais rápida)
1. Acesse [app.netlify.com/drop](https://app.netlify.com/drop).
2. Arraste a pasta `nossa-historia` inteira para a tela.
3. Em segundos você terá um link público (`https://...netlify.app`) pronto para divulgar nas redes sociais!

### Opção 2: Vercel ou GitHub Pages
1. Suba os arquivos desta pasta para um repositório no GitHub.
2. Ative o **GitHub Pages** em *Settings > Pages* (branch `main`, pasta `/`) ou conecte o repositório na **Vercel**.

### Próximo Passo Opcional (Sincronização em Nuvem em Tempo Real)
Toda a camada de autenticação (`scripts/auth.js`) e banco (`scripts/db.js`) está desacoplada da interface. Caso deseje sincronização em tempo real entre dois celulares diferentes sem precisar enviar link/backup, basta conectar o `auth.js` e o `db.js` ao **Supabase** (plano gratuito) ou **Firebase Firestore**.
