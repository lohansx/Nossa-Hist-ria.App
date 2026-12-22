/**
 * NOSSA HISTÓRIA ❤️
 * Dados Iniciais, Modelos de Categorias, Temas Visuais e Frases Motivacionais
 */

const INITIAL_EXPERIENCES = [
  {
    id: 1,
    title: "Recriem o primeiro encontro de vocês.",
    category: "Nostalgia",
    icon: "sparkles",
    description: "Voltem ao lugar onde tudo começou ou recriem as roupas, as piadas e a atmosfera daquele primeiro dia tão especial.",
    romanticTip: "Tente lembrar das primeiras impressões que tiveram um do outro e compartilhem como o amor amadureceu desde então."
  },
  {
    id: 2,
    title: "Cada um escolha um lugar surpresa para o outro.",
    category: "Aventura",
    icon: "compass",
    description: "Um date em duas partes: um de vocês escolhe o destino da tarde e o outro comanda a noite, mantendo o suspense até chegarem lá.",
    romanticTip: "Vale um café aconchegante, um mirante da cidade ou aquele cantinho que seu amor sempre quis conhecer."
  },
  {
    id: 3,
    title: "Façam um piquenique ao pôr do sol.",
    category: "Romântico",
    icon: "sunset",
    description: "Toalha estendida na grama ou na praia, petiscos favoritos, suco ou vinho e o céu mudando de cor enquanto vocês conversam.",
    romanticTip: "Levem uma caixinha de som baixinha e aproveitem para registrar a silhueta de vocês contra o pôr do sol."
  },
  {
    id: 4,
    title: "Cozinhem um prato que nunca fizeram.",
    category: "Gastronomia",
    icon: "utensils",
    description: "Escolham uma receita desafiadora, coloquem música na cozinha, dividam as funções e divirtam-se com o processo (mesmo que queime um pouco!).",
    romanticTip: "O segredo não é a perfeição do prato, mas as risadas compartilhadas provando os temperos."
  },
  {
    id: 5,
    title: "Criem uma playlist da história de vocês.",
    category: "Música",
    icon: "music",
    description: "Reúnam as músicas que marcaram desde o início do namoro, viagens, momentos engraçados e canções que fazem um lembrar do outro.",
    romanticTip: "Ouçam juntos no carro ou no escuro da sala, relembrando a memória exata de cada faixa."
  },
  {
    id: 6,
    title: "Façam uma sessão de fotos juntos.",
    category: "Memórias",
    icon: "camera",
    description: "Seja com câmera ou celular no tripé, vistam algo especial ou fofo e tirem fotos espontâneas, abraçados, rindo e se olhando nos olhos.",
    romanticTip: "Fotos sem pose ensaiada costumam se tornar as mais preciosas ao longo dos anos."
  },
  {
    id: 7,
    title: "Troquem cartas sem avisar um ao outro.",
    category: "Romântico",
    icon: "mail",
    description: "Escrevam à mão palavras sinceras sobre o que sentem, agradecimentos e planos para o futuro. Deixem em um lugar surpresa.",
    romanticTip: "Coloque perfume na folha ou dobre de uma maneira especial para guardar para sempre nesta agenda."
  },
  {
    id: 8,
    title: "Façam um date com apenas R$20.",
    category: "Criatividade",
    icon: "coin",
    description: "Um desafio de criatividade e cumplicidade: usem R$20 para todo o encontro (picolé na praça, pipoca, pastel de feira ou bala no parque).",
    romanticTip: "Mostra que a melhor parte de estar junto não tem preço."
  },
  {
    id: 9,
    title: "Escolham um filme pela capa.",
    category: "Divertido",
    icon: "film",
    description: "Vão ao catálogo do streaming ou locadora e escolham um filme totalmente desconhecido apenas pela foto ou sinopse mais curiosa.",
    romanticTip: "Preparem pipoca doce e salgada e comentem as cenas mais inesperadas juntos."
  },
  {
    id: 10,
    title: "Visitem um lugar da cidade onde nunca foram.",
    category: "Aventura",
    icon: "map-pin",
    description: "Aquele museu, parque, bairro histórico, feirinha ou café que sempre comentavam mas nunca tinham tido tempo de visitar.",
    romanticTip: "Descobrir novidades lado a lado renova o olhar sobre a própria cidade e sobre a vida a dois."
  },
  {
    id: 11,
    title: "Façam uma competição de sobremesas.",
    category: "Gastronomia",
    icon: "cake",
    description: "Cada um fica responsável por preparar uma sobremesa ou montar uma taça doce. No final, provem as duas e votem com beijos de nota!",
    romanticTip: "Vale chantilly, morangos, brigadeiro e muita bagunça carinhosa."
  },
  {
    id: 12,
    title: "Criem um jantar temático em casa.",
    category: "Gastronomia",
    icon: "globe",
    description: "Escolham um país (Itália, México, Japão, França) e façam a comida, a trilha sonora e pequenos detalhes de decoração combinando.",
    romanticTip: "Vistam-se combinando com o tema para entrar no clima de viagem sem sair de casa."
  },
  {
    id: 13,
    title: "Passem uma noite sem celular.",
    category: "Conexão",
    icon: "phone-off",
    description: "Notificações silenciadas, telas guardadas na gaveta. Uma noite inteira dedicada apenas a conversar, jogar, rir e se conectar profundamente.",
    romanticTip: "Usem velas para iluminar e descubram o quanto o tempo rende quando a atenção é 100% de vocês."
  },
  {
    id: 14,
    title: "Recriem uma foto antiga de vocês.",
    category: "Nostalgia",
    icon: "image",
    description: "Encontrem uma foto do início do relacionamento e tentem imitar a mesma pose, roupa, expressão facial e enquadramento nos dias de hoje.",
    romanticTip: "Coloquem as duas fotos lado a lado no mural de memórias para celebrar a evolução do amor."
  },
  {
    id: 15,
    title: "Cada um compre uma surpresa de até R$10.",
    category: "Criatividade",
    icon: "gift",
    description: "Vão a uma loja ou mercado com 15 minutos para cada um encontrar algo simbólico, engraçado ou fofo dentro do limite de R$10.",
    romanticTip: "O valor está no significado, na piada interna ou no carinho por trás da escolha."
  },
  {
    id: 16,
    title: "Façam um passeio seguindo apenas moedas: cara = direita, coroa = esquerda.",
    category: "Aventura",
    icon: "shuffle",
    description: "Saiam a pé ou de carro sem destino prévio. Em cada esquina ou bifurcação, joguem uma moeda para decidir a direção.",
    romanticTip: "Parem no primeiro lugar bonito ou café curioso onde a moeda levar vocês."
  },
  {
    id: 17,
    title: "Escolham uma atividade que nenhum dos dois sabe fazer.",
    category: "Aprendizado",
    icon: "award",
    description: "Pintura em aquarela, cerâmica, andar de patins, dança de salão, origami ou escalada. Sejam iniciantes juntos!",
    romanticTip: "Rir dos próprios erros e aprender algo novo em dupla fortalece a cumplicidade."
  },
  {
    id: 18,
    title: "Façam um café da manhã juntos à noite.",
    category: "Divertido",
    icon: "coffee",
    description: "Invertam a rotina: panquecas quentinhas, ovos mexidos, café passado, frutas, waffles ou pão quentinho servidos às 21h em pijamas.",
    romanticTip: "Comam na cama ou no tapete da sala assistindo a uma série aconchegante."
  },
  {
    id: 19,
    title: "Montem uma cápsula do tempo.",
    category: "Memórias",
    icon: "archive",
    description: "Guardem ingressos, fotos, bilhetes, expectativas para daqui a 1, 5 ou 10 anos e uma carta para abrirem em uma data futura escolhida.",
    romanticTip: "Escrevam como imaginam suas vidas no futuro e fechem com carinho e fita."
  },
  {
    id: 20,
    title: "Façam uma lista de 20 coisas que querem viver juntos.",
    category: "Sonhos",
    icon: "list-checks",
    description: "Sentem-se com caneta e papel (ou registrem nas notas desta experiência) e sonhem alto: viagens, conquistas, tradições e aventuras.",
    romanticTip: "Sonhar em conjunto é uma das formas mais bonitas de construir um futuro sólido."
  },
  {
    id: 21,
    title: "Vão a um restaurante escolhido no cara ou coroa.",
    category: "Gastronomia",
    icon: "utensils",
    description: "Cada um sugere um restaurante ou tipo de comida que adora. A moeda decide quem venceu a rodada, sem choro e com muito apetite!",
    romanticTip: "O que perdeu tem direito a escolher a sobremesa!"
  },
  {
    id: 22,
    title: "Cada um escolha uma música para o outro dançar.",
    category: "Música",
    icon: "music",
    description: "Pode ser uma música romântica de rosto colado na sala de estar ou um ritmo super animado para dançar de meia no chão escorregadio.",
    romanticTip: "Deixem a vergonha de lado e aproveitem a sensação gostosa de dançar nos braços um do outro."
  },
  {
    id: 23,
    title: "Façam um date de turistas na própria cidade.",
    category: "Aventura",
    icon: "compass",
    description: "Ajam como se tivessem acabado de pousar na cidade: tirem fotos clichês em pontos turísticos, comprem lembrancinhas e peçam informações.",
    romanticTip: "Muitas vezes esquecemos de apreciar a beleza do lugar onde vivemos e nos apaixonamos."
  },
  {
    id: 24,
    title: "Criem uma tradição que será só de vocês.",
    category: "Conexão",
    icon: "heart-handshake",
    description: "Pode ser pizza toda sexta-feira à noite, assistir ao primeiro pôr do sol de cada mês, um brinde especial ou um abraço de 1 minuto ao acordar.",
    romanticTip: "Pequenos rituais diários e semanais são a cola invisível que mantém casais apaixonados."
  },
  {
    id: 25,
    title: "Perguntem um ao outro: \"Qual momento nosso você viveria de novo?\"",
    category: "Romântico",
    icon: "heart",
    description: "Uma conversa sincera, calma e profunda para revisitar as melhores lembranças da história de vocês e agradecer por cada capítulo.",
    romanticTip: "Preparem um vinho ou chá quentinho, olhem-se nos olhos e escutem com o coração."
  }
];

const VISUAL_THEMES = [
  {
    id: "wine-romantic",
    name: "Vinho Clássico",
    desc: "O visual original elegante em vinho, blush e marfim.",
    swatches: ["#5C1322", "#99223B", "#F4CAD3"]
  },
  {
    id: "lavender-dusk",
    name: "Lavanda & Noite",
    desc: "Ameixa profundo com lavanda suave e toque poético.",
    swatches: ["#3B1D5E", "#6D3B9E", "#E5D9F2"]
  },
  {
    id: "olive-sage",
    name: "Oliva & Areia",
    desc: "Verde sálvia acolhedor com areia e creme natural.",
    swatches: ["#2A4235", "#4D725D", "#E4ECE6"]
  },
  {
    id: "ocean-coral",
    name: "Oceano & Coral",
    desc: "Azul profundo sereno com detalhes em coral vibrante.",
    swatches: ["#143642", "#0F8B8D", "#FAD8D6"]
  },
  {
    id: "minimal-mono",
    name: "Minimalista Grafite",
    desc: "Preto editorial, cinza quente e branco puro.",
    swatches: ["#18181B", "#3F3F46", "#E4E4E7"]
  }
];

const DEFAULT_COUPLE_CATEGORIES = [
  { id: "cat_experiencias", name: "Experiências do Casal", emoji: "❤️", color: "#7A1A2E" },
  { id: "cat_domesticas", name: "Tarefas Domésticas", emoji: "🏠", color: "#5C5564" },
  { id: "cat_planos", name: "Planos e Objetivos", emoji: "🎯", color: "#A7650C" },
  { id: "cat_compras", name: "Lista de Compras", emoji: "🛒", color: "#2563EB" },
  { id: "cat_lugares", name: "Lugares para Conhecer", emoji: "📍", color: "#0F766E" },
  { id: "cat_filmes", name: "Filmes e Séries", emoji: "🎬", color: "#7C3AED" },
  { id: "cat_receitas", name: "Receitas para Experimentar", emoji: "🍝", color: "#D97706" },
  { id: "cat_financas", name: "Organização Financeira", emoji: "💰", color: "#15803D" },
  { id: "cat_projetos", name: "Projetos Pessoais", emoji: "✨", color: "#DB2777" },
  { id: "cat_datas", name: "Datas Especiais", emoji: "🎉", color: "#B91C1C" },
  { id: "cat_metas", name: "Metas Semanais e Mensais", emoji: "📅", color: "#4338CA" }
];

const CATEGORY_TEMPLATES = [
  {
    key: "experiencias",
    name: "25 Experiências do Casal",
    emoji: "❤️",
    color: "#7A1A2E",
    description: "A lista oficial com 25 desafios românticos e criativos para viverem juntos.",
    tasks: INITIAL_EXPERIENCES.map(e => ({
      title: e.title,
      description: e.description,
      romanticTip: e.romanticTip,
      subTag: e.category
    }))
  },
  {
    key: "domesticas",
    name: "Tarefas Domésticas",
    emoji: "🏠",
    color: "#5C5564",
    description: "Organize a rotina da casa de forma leve e compartilhada.",
    tasks: [
      { title: "Organizar o guarda-roupa e separar doações", description: "Colocar uma música animada e destralhar juntos.", romanticTip: "Dividam um café gelado no meio da tarefa." },
      { title: "Planejar o cardápio da semana", description: "Escolher refeições práticas e gostosas para os próximos dias.", romanticTip: "Inclua pelo menos um prato favorito de cada um." },
      { title: "Cuidar das plantas e varanda", description: "Regar, podar folhas secas e renovar o cantinho verde.", romanticTip: "Um ambiente cuidado traz paz para os dois." }
    ]
  },
  {
    key: "planos",
    name: "Planos e Objetivos",
    emoji: "🎯",
    color: "#A7650C",
    description: "Sonhos de médio e longo prazo para tirarem do papel.",
    tasks: [
      { title: "Planejar a próxima viagem de férias", description: "Pesquisar destinos, hospedagens e montar o roteiro dos sonhos.", romanticTip: "Criem uma pastinha de inspirações juntos." },
      { title: "Definir 3 grandes objetivos do ano", description: "Conversar sobre metas de carreira, saúde e vida a dois.", romanticTip: "Celebrem cada passo dado em direção aos sonhos." }
    ]
  },
  {
    key: "compras",
    name: "Lista de Compras",
    emoji: "🛒",
    color: "#2563EB",
    description: "Mercado, casa e pequenos desejos para não esquecer nada.",
    tasks: [
      { title: "Café em grãos ou moído especial", description: "Para os cafés da manhã de fim de semana.", romanticTip: "Nada como o cheiro de café fresco pela casa." },
      { title: "Frutas, verduras e itens frescos da semana", description: "Abastecer a geladeira com opções saudáveis.", romanticTip: "Escolham uma fruta diferente para experimentar." },
      { title: "Velas aromáticas ou item de aconchego", description: "Para deixar a sala com clima gostoso à noite.", romanticTip: "Pequenos detalhes mudam o humor do dia." }
    ]
  },
  {
    key: "lugares",
    name: "Lugares para Conhecer",
    emoji: "📍",
    color: "#0F766E",
    description: "Restaurantes, cafés, parques, museus e cidades na mira.",
    tasks: [
      { title: "Visitar uma cafeteria artesanal nova", description: "Provar um doce diferente e conversar sem pressa.", romanticTip: "Sem olhar o relógio durante o café!" },
      { title: "Fazer um bate-volta em uma cidade vizinha", description: "Explorar um lugar próximo no sábado ou domingo.", romanticTip: "Levem câmera ou celular carregado para os registros." }
    ]
  },
  {
    key: "filmes",
    name: "Filmes e Séries",
    emoji: "🎬",
    color: "#7C3AED",
    description: "O que assistir juntos no sofá com pipoca e cobertor.",
    tasks: [
      { title: "Assistir a um filme clássico indicado pelo outro", description: "Cada um escolhe um título marcante para apresentar ao outro.", romanticTip: "Preparem pipoca doce e salgada." },
      { title: "Começar uma minissérie de mistério ou comédia", description: "Combinado: só assistir quando os dois estiverem juntos!", romanticTip: "Proibido dar spoiler ou assistir escondido!" }
    ]
  },
  {
    key: "receitas",
    name: "Receitas para Experimentar",
    emoji: "🍝",
    color: "#D97706",
    description: "Pratos, drinks e sobremesas para cozinhar a dois.",
    tasks: [
      { title: "Fazer pizza artesanal em casa", description: "Cada um monta a sua metade com os recheios favoritos.", romanticTip: "Usem avental e façam fotos da massa." },
      { title: "Preparar sobremesa gelada de fim de semana", description: "Pavê, mousse ou brownie com sorvete.", romanticTip: "Cozinhar junto já é metade do date." }
    ]
  },
  {
    key: "financas",
    name: "Organização Financeira",
    emoji: "💰",
    color: "#15803D",
    description: "Clareza, tranquilidade e metas financeiras compartilhadas.",
    tasks: [
      { title: "Reunião mensal leve de finanças", description: "Revisar gastos fixos, assinaturas e metas de economia.", romanticTip: "Façam acompanhados de um bom café ou vinho para ficar leve." },
      { title: "Criar meta para reserva de viagem ou casa", description: "Definir um valor mensal automático para o próximo sonho.", romanticTip: "Cada real guardado é um tijolinho do futuro." }
    ]
  },
  {
    key: "projetos",
    name: "Projetos Pessoais",
    emoji: "✨",
    color: "#DB2777",
    description: "Hobbies, leituras, cursos e projetos individuais com apoio mútuo.",
    tasks: [
      { title: "Montar um álbum impresso com as melhores fotos do ano", description: "Selecionar as favoritas e revelar ou fazer fotolivro.", romanticTip: "Memórias impressas ganham vida na estante." },
      { title: "Dedicar 30 min por dia a um hobby criativo", description: "Leitura, desenho, música, idioma ou exercício.", romanticTip: "Apoiar os projetos individuais fortalece o casal." }
    ]
  },
  {
    key: "datas",
    name: "Datas Especiais",
    emoji: "🎉",
    color: "#B91C1C",
    description: "Aniversários, comemorações e marcos importantes.",
    tasks: [
      { title: "Celebrar aniversário de namoro / casamento", description: "Planejar algo especial com antecedência para não passar em branco.", romanticTip: "Escrevam um bilhete à mão para esse dia." },
      { title: "Comemorar pequenas vitórias do mês", description: "Um brinde por uma conquista no trabalho, estudo ou rotina.", romanticTip: "Não esperem datas grandes para celebrar a vida." }
    ]
  },
  {
    key: "metas",
    name: "Metas Semanais e Mensais",
    emoji: "📅",
    color: "#4338CA",
    description: "Hábitos simples para manter a conexão e a leveza na rotina.",
    tasks: [
      { title: "Fazer uma caminhada juntos no fim de semana", description: "30 a 45 minutos ao ar livre para conversar e respirar.", romanticTip: "Ótimo momento para colocar o papo em dia." },
      { title: "Ter uma noite de jantar à mesa sem TV", description: "Só conversa boa e comida gostosa no meio da semana.", romanticTip: "Transforme a terça-feira em um momento especial." }
    ]
  }
];

const SPACE_TEMPLATES = [
  {
    id: "couple-full",
    name: "Casal Completo ❤️",
    desc: "Vem com as 25 Experiências Românticas + Tarefas Domésticas, Lista de Compras e Filmes & Séries.",
    categories: ["experiencias", "domesticas", "compras", "filmes"]
  },
  {
    id: "couple-25",
    name: "Nossa História (25 Experiências)",
    desc: "O clássico original focado exclusivamente nos 25 desafios românticos.",
    categories: ["experiencias"]
  },
  {
    id: "home-routine",
    name: "Casa, Rotina & Planos 🏠",
    desc: "Ideal para organizar tarefas de casa, compras, finanças e metas semanais juntos.",
    categories: ["domesticas", "compras", "financas", "metas"]
  },
  {
    id: "blank",
    name: "Espaço em Branco ✨",
    desc: "Comece do zero e crie suas próprias categorias e tarefas do seu jeito.",
    categories: []
  }
];

const MOTIVATIONAL_PHRASES = [
  "Não queremos apenas passar o tempo juntos. Queremos ter histórias para contar sobre ele.",
  "Pequenos planos juntos viram grandes histórias para lembrar depois.",
  "Até montar a lista de compras fica mais leve quando vocês planejam em dupla.",
  "Transforme a rotina de terça-feira em uma memória de sábado.",
  "Organizar a vida juntos é uma das formas mais bonitas de cuidar do futuro."
];

const DEFAULT_SETTINGS = {
  spaceName: "Nossa História ❤️",
  subtitle: "Colecionando momentos, construindo memórias.",
  coupleNames: "Nós Dois",
  participants: ["Nós Dois"],
  anniversaryDate: "",
  coverPhoto: "",
  theme: "wine-romantic",
  quote: "Não queremos apenas passar o tempo juntos. Queremos ter histórias para contar sobre ele."
};
