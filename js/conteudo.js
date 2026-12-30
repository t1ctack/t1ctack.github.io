// Todo o texto do site mora aqui. Para atualizar o portfólio, edite só este arquivo.
// Cada texto tem a versão em português (pt) e em inglês (en).
export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/luisfelipe2007',
  github: 'https://github.com/t1ctack',
  email: 'luisfelipetrabalho8@gmail.com',
  bereanos: 'https://appbereanos.web.app/',
  graninha: 'https://graninha-wheat.vercel.app',
};
const repo = n => `https://github.com/t1ctack/${n}`;

export const UI = {
  pt: {
    cargo: 'Estagiário em Engenharia de Software na B3',
    dica: 'Arraste para girar. Clique nos objetos.', dicaToque: 'Arraste para girar. Toque nos objetos.',
    carregando: 'Acendendo as luzes', portfolio: 'Portfólio', ia: 'IA', eu: 'Sobre mim', curriculo: 'Currículo', contato: 'Contato', voltar: 'Voltar', fechar: 'Fechar', jogos: 'Jogos', outroJogo: 'Início', abreXadrez: 'Abrir o Xeque Brutal', xadrezFora: 'Nesta prévia, o jogo abre em outra aba. No site ele roda aqui dentro.', site: 'Abrir em outra aba',
    rapido: 'Versão rápida', led: 'Cor do LED', luz: 'Luminária', som: 'Música', ligaSom: 'Ligar a música', tiraSom: 'Silenciar a música', idioma: 'English',
    sem3d: 'Seu navegador não abriu a cena 3D, então aqui está o portfólio direto.',
    rotulos: { eu: 'Sobre mim', pc: 'Portfólio', notebook: 'Contato', quadro_curriculo: 'Currículo', tv: 'Jogos', porco: 'GranInhA', ovelha: 'Bereanos', robo: 'Como uso IA', gato: 'Gato', lampada: 'Luminária', som: 'Música', quadro_cruz: 'Jesus is King', quadro_rede: 'Redes neurais', quadro_agentes: 'Agentes', quadro_prompt: 'Da ideia ao deploy', quadro_estante: 'Estante geek' },
    gato: ['Miau.', 'Ele revisa os commits.', 'Dormindo em produção.', 'Aprovado sem comentários.'],
    legenda: { quadro_cruz: 'Jesus is King. O que vem antes de qualquer projeto.', quadro_rede: 'Redes neurais: entrada, peso, saída.', quadro_agentes: 'O ciclo de um agente: pensar, agir, observar e repetir.', quadro_prompt: 'O caminho que faço todo dia no trabalho.', quadro_estante: 'Código, mangá e miniaturas. O pato ajuda a achar bug.' },
    codigo: 'Ver código', abrir: 'Abrir o app', jogar: 'Jogar', detalhes: 'Ver detalhes', copiar: 'Copiar e-mail', copiado: 'E-mail copiado',
  },
  en: {
    cargo: 'Software Engineering Intern at B3',
    dica: 'Drag to look around. Click the objects.', dicaToque: 'Drag to look around. Tap the objects.',
    carregando: 'Turning on the lights', portfolio: 'Portfolio', ia: 'AI', eu: 'About me', curriculo: 'Resume', contato: 'Contact', voltar: 'Back', fechar: 'Close', jogos: 'Games', outroJogo: 'Home', abreXadrez: 'Open Xeque Brutal', xadrezFora: 'In this preview the game opens in a new tab. On the website it runs right here.', site: 'Open in a new tab',
    rapido: 'Quick version', led: 'LED color', luz: 'Lamp', som: 'Music', ligaSom: 'Turn music on', tiraSom: 'Mute music', idioma: 'Português',
    sem3d: "Your browser couldn't open the 3D scene, so here is the portfolio itself.",
    rotulos: { eu: 'About me', pc: 'Portfolio', notebook: 'Contact', quadro_curriculo: 'Resume', tv: 'Games', porco: 'GranInhA', ovelha: 'Bereanos', robo: 'How I use AI', gato: 'Cat', lampada: 'Lamp', som: 'Music', quadro_cruz: 'Jesus is King', quadro_rede: 'Neural networks', quadro_agentes: 'Agents', quadro_prompt: 'From idea to deploy', quadro_estante: 'Geek shelf' },
    gato: ['Meow.', 'He reviews the commits.', 'Sleeping in production.', 'Approved, no comments.'],
    legenda: { quadro_cruz: 'Jesus is King. What comes before any project.', quadro_rede: 'Neural networks: input, weight, output.', quadro_agentes: 'The agent loop: think, act, observe, repeat.', quadro_prompt: '“From idea to deploy”: the path I walk every day at work.', quadro_estante: 'Code, manga and figures. The duck helps me find bugs.' },
    codigo: 'View code', abrir: 'Open the app', jogar: 'Play', detalhes: 'See details', copiar: 'Copy email', copiado: 'Email copied',
  },
};

export const PORTFOLIO = {
  pt: {
    secoes: { sobre: 'Sobre', experiencia: 'Experiência', projetos: 'Projetos', stack: 'Stack', contato: 'Contato' },
    sobre: {
      titulo: 'Da ideia ao deploy.',
      texto: [
        'Sou o Luis Felipe, estagiário em Engenharia de Software na B3, a bolsa do Brasil. Trabalho na área do Banco B3 e acompanho a demanda inteira, do pedido ao deploy em produção, com .NET, C#, Angular e SQL.',
        'Fora do trabalho, crio produtos meus. Um app de leitura bíblica e um de finanças, os dois no ar, um xadrez 3D com motor em C# e o Rush Bug, uma corrida 3D com contas e ranking.',
      ],
      fatos: [['Hoje', 'Engenharia de Software, B3'], ['Formação', 'Análise e Desenvolvimento de Sistemas, UniFECAF, até jun. 2027'], ['Onde', 'Embu das Artes, SP'], ['Foco', 'IA e agentes autônomos']],
    },
    experiencia: {
      titulo: 'B3', cargo: 'Estagiário em Engenharia de Software', area: 'Banco B3, desde agosto de 2025', atual: 'Atual',
      intro: 'Participo do ciclo completo de cada demanda.',
      etapas: [
        ['Demanda', 'Entendo o pedido desde o início, com quem precisa dele.'],
        ['Desenvolvimento', 'Escrevo a solução em .NET, C#, Angular e SQL, com IA no fluxo.'],
        ['Testes', 'Valido o que foi feito antes de seguir adiante.'],
        ['Deploy', 'Acompanho a entrega até ela rodar em produção.'],
      ],
      extras: [['IA para segurança', 'Uso IA para identificar vulnerabilidades em repositórios e sistemas.'], ['Documentação que poupa tempo', 'Documentei os sistemas de BDR e escriturador, e a equipe passou a gastar menos tempo com eles.']],
      negocio: 'O que aprendi do negócio',
      negocioTexto: 'Trabalhar no Banco B3 me ensinou mercado financeiro na prática. Hoje entendo os produtos por trás do código, e isso muda a conversa com a área de negócios.',
      temas: ['BDRs', 'ETFs', 'Produtos financeiros', 'Vendas'],
    },
    projetos: { titulo: 'Projetos', mais: 'Também no GitHub' },
    stack: { titulo: 'Stack', intro: 'Cada tecnologia com o lugar onde a usei.' },
    contato: { titulo: 'Vamos conversar.', texto: 'Se você está montando um time, tem uma vaga ou quer falar sobre um dos projetos, me escreva.' },
  },
  en: {
    secoes: { sobre: 'About', experiencia: 'Experience', projetos: 'Projects', stack: 'Stack', contato: 'Contact' },
    sobre: {
      titulo: 'From idea to deploy.',
      texto: [
        "I'm Luis Felipe, a Software Engineering intern at B3, the Brazilian stock exchange. I work in the Banco B3 area and follow each request from the first conversation to production, using .NET, C#, Angular and SQL.",
        'Outside work I build my own products. A Bible reading app and a finance app, both live, a 3D chess game with a C# engine, and Rush Bug, a 3D runner with accounts and a leaderboard.',
      ],
      fatos: [['Now', 'Software Engineering, B3'], ['Degree', 'Systems Analysis and Development, UniFECAF, until Jun 2027'], ['Based in', 'Embu das Artes, São Paulo, Brazil'], ['Focus', 'AI and autonomous agents']],
    },
    experiencia: {
      titulo: 'B3', cargo: 'Software Engineering Intern', area: 'Banco B3, since August 2025', atual: 'Current',
      intro: 'I take part in the full cycle of each request.',
      etapas: [
        ['Request', 'I understand the need from day one, with the people who have it.'],
        ['Development', 'I write the solution in .NET, C#, Angular and SQL, with AI in the flow.'],
        ['Testing', 'I validate the work before it moves forward.'],
        ['Deploy', 'I follow the delivery until it runs in production.'],
      ],
      extras: [['AI for security', 'I use AI to identify vulnerabilities in repositories and systems.'], ['Documentation that saves time', 'I documented the BDR and bookkeeping systems, and the team now spends less time on them.']],
      negocio: 'What I learned about the business',
      negocioTexto: 'Working at Banco B3 taught me financial markets hands-on. I understand the products behind the code, and that changes the conversation with the business side.',
      temas: ['BDRs', 'ETFs', 'Financial products', 'Sales'],
    },
    projetos: { titulo: 'Projects', mais: 'Also on GitHub' },
    stack: { titulo: 'Stack', intro: 'Each technology with the place I used it.' },
    contato: { titulo: "Let's talk.", texto: 'If you are building a team, have an opening or want to talk about one of the projects, write to me.' },
  },
};

export const PROJETOS = [
  {
    // O repositório ainda é privado: quando ficar público, acrescente codigo: repo('rush-bug').
    id: 'rushbug', nome: 'Rush Bug', painel: 'rushbug', link: 'https://rushbug-game.web.app/',
    fotos: ['assets/rush-bug.webp'], tec: ['TypeScript', 'three.js', 'Blender', 'Firebase', 'GitHub Actions', 'PWA'],
    pt: { resumo: 'Corrida 3D com tiro, chefe e ranking, em uma cidade que se desfaz atrás de você. Vira app no celular.', status: 'Jogável aqui' },
    en: { resumo: '3D runner with shooting, a boss and a leaderboard, in a city falling apart behind you. In Portuguese.', status: 'Playable here' },
  },
  {
    id: 'bereanos', nome: 'Bereanos', painel: 'bereanos', codigo: repo('bereanos'), link: LINKS.bereanos,
    fotos: ['assets/bereanos-trilha.webp', 'assets/bereanos-hoje.webp', 'assets/bereanos-biblia.webp'], retrato: true,
    tec: ['JavaScript', 'HTML e CSS', 'Firebase', 'GitHub Actions', 'PWA'],
    pt: {
      resumo: 'App gratuito para ler a Bíblia um capítulo por dia, com trilha, desafios, missões e ranking semanal.',
      status: 'No ar',
      pontos: [
        ['Funciona sem internet', 'Depois da primeira leitura, a Bíblia inteira fica disponível offline, em duas traduções livres.'],
        ['Desafio de cada capítulo', 'Três perguntas são montadas a partir do próprio texto que a pessoa acabou de ler.'],
        ['Progresso em vários aparelhos', 'Uma função junta o progresso de dois aparelhos sem que um apague o outro.'],
        ['Publica sozinho', 'Cada envio para a main roda os testes e, se tudo passar, vai para o ar. Sem chave guardada no GitHub.'],
      ],
      nota: 'JavaScript puro, sem framework e sem etapa de compilação. A ovelha se chama Cem.',
    },
    en: {
      resumo: 'A free app to read the Bible one chapter a day, with a reading path, quizzes, missions and a weekly ranking.',
      status: 'Live',
      pontos: [
        ['Works offline', 'After the first read the whole Bible is available with no connection, in two open translations.'],
        ['A quiz per chapter', 'Three questions are generated from the very text the person has just read.'],
        ['Progress across devices', 'A merge function combines the progress of two devices without either erasing the other.'],
        ['Ships itself', 'Every push to main runs the tests and, if they pass, goes live. No key stored on GitHub.'],
      ],
      nota: "Plain JavaScript, no framework and no build step. The sheep is called Cem, Portuguese for “one hundred”.",
    },
  },
  {
    id: 'graninha', nome: 'GranInhA', painel: 'graninha', codigo: repo('GranInhA'), link: LINKS.graninha,
    fotos: ['assets/graninha-inicio.webp'], tec: ['React', 'Vite', 'Tailwind CSS', 'Firebase', 'PWA'],
    pt: {
      resumo: 'Organização financeira por conversa. Você escreve “gastei 30 no mercado” e o app entende, confirma e registra.',
      status: 'No ar',
      pontos: [
        ['Entende português sem IA paga', 'O interpretador foi escrito do zero e aceita erro de digitação usando distância de Levenshtein.'],
        ['Acha a conta certa', 'A busca tem quatro etapas: nome exato, trecho, palavra e aproximação.'],
        ['Saldo sempre correto', 'Cada lançamento lê o saldo, atualiza e grava como uma operação só, com transações do Firestore.'],
      ],
      nota: 'Os valores são simbólicos: o app não se conecta a nenhum banco. Tela com dados de exemplo.',
    },
    en: {
      resumo: 'Personal finance by chat. You type “gastei 30 no mercado” (I spent 30 on groceries) and the app understands, confirms and records it.',
      status: 'Live',
      pontos: [
        ['Understands Portuguese with no paid AI', 'The parser was written from scratch and tolerates typos using Levenshtein distance.'],
        ['Finds the right account', 'The lookup has four stages: exact name, substring, word and fuzzy match.'],
        ['Balance always right', 'Each entry reads the balance, updates it and saves as a single operation, with Firestore transactions.'],
      ],
      nota: 'Amounts are symbolic: the app connects to no bank. Screen shown with sample data.',
    },
  },
  {
    id: 'xeque', nome: 'Xeque Brutal', painel: 'xadrez', codigo: repo('xadrez-csharp'),
    fotos: ['assets/xeque-brutal.webp'], tec: ['C#', '.NET', 'WebAssembly', 'Angular', 'PostgreSQL', 'three.js'],
    pt: { resumo: 'Xadrez 3D com todas as regras, em que cada peça tem o próprio jeito de matar. Contra o robô ou em dupla.', status: 'Jogável aqui' },
    en: { resumo: '3D chess with every rule, where each piece has its own way to kill. Against the bot or with a friend.', status: 'Playable here' },
  },
  {
    id: 'bensgame', nome: "Ben's Game", painel: 'jogo', codigo: repo('bens-game'),
    fotos: ['assets/bens-game.webp'], tec: ['GameMaker', 'GML', 'Pixel art'],
    pt: {
      resumo: 'Jogo de sobrevivência em ondas, com inimigos que atiram, poderes e um chefe a cada cinco ondas.',
      status: 'Jogável aqui',
      pontos: [
        ['Dificuldade que cresce', 'Cada onda traz mais inimigos, e eles ficam mais rápidos a cada cinco.'],
        ['Chefe em duas fases', 'Com metade da vida, ele acelera e passa a atirar em mais direções.'],
        ['Inimigos com comportamento', 'O atirador mantém distância e mira. O soldado parte para cima.'],
      ],
      nota: 'O original foi feito no GameMaker. A versão da TV é uma adaptação para o navegador, com as mesmas regras e os mesmos desenhos.',
    },
    en: {
      resumo: 'A wave survival game with shooting enemies, power-ups and a boss every five waves.',
      status: 'Playable here',
      pontos: [
        ['Growing difficulty', 'Each wave brings more enemies, and they get faster every five.'],
        ['Two-phase boss', 'At half health he speeds up and starts shooting in more directions.'],
        ['Enemies with behavior', 'The shooter keeps its distance and aims. The soldier charges.'],
      ],
      nota: 'The original was made in GameMaker. The TV version is a browser adaptation with the same rules and artwork.',
    },
  },
];

export const OUTROS = [
  { nome: 'Gerenciador de Tarefas', url: repo('gerenciadorTarefasTechflow'), tec: 'Python, Flask, pytest', pt: 'Quadro Kanban com API REST e testes rodando no GitHub Actions.', en: 'Kanban board with a REST API and tests running on GitHub Actions.' },
  { nome: 'UniFECAF Flix API', url: repo('unifecaf-flix'), tec: 'Node.js, Express, MySQL', pt: 'API REST de filmes organizada em MVC.', en: 'REST API for movies, organized as MVC.' },
  { nome: 'MegaStore Search', url: repo('megastore-search'), tec: 'Rust', pt: 'Busca em catálogo de produtos com índice em HashMap.', en: 'Product catalog search with a HashMap index.' },
  { nome: 'Sistema Automotivo', tec: 'Java, Spring Boot, MySQL', pt: 'Cadastro de marcas, modelos e veículos. Código privado.', en: 'Registry of brands, models and vehicles. Private code.' },
];

export const STACK = [
  { pt: 'Linguagens', en: 'Languages', itens: [['C#', 'B3, Xeque Brutal'], ['SQL', 'B3, Xeque Brutal, UniFECAF Flix'], ['TypeScript', 'Xeque Brutal, Rush Bug'], ['JavaScript', 'B3, Bereanos, GranInhA'], ['Python', 'Gerenciador de Tarefas, Rush Bug'], ['Java', 'Sistema Automotivo'], ['Rust', 'MegaStore Search'], ['GML', "Ben's Game"]] },
  { pt: 'Web e APIs', en: 'Web and APIs', itens: [['.NET', 'B3, Xeque Brutal'], ['Angular', 'B3, Xeque Brutal'], ['WebAssembly', 'Xeque Brutal'], ['three.js', { pt: 'Rush Bug, este site', en: 'Rush Bug, this website' }], ['React e Tailwind', 'GranInhA'], ['Node.js e Express', 'UniFECAF Flix'], ['Flask', 'Gerenciador de Tarefas'], ['Spring Boot', 'Sistema Automotivo'], ['PWA', 'Bereanos, GranInhA, Rush Bug']] },
  { pt: 'Dados e nuvem', en: 'Data and cloud', itens: [['MySQL', 'UniFECAF Flix'], ['PostgreSQL', 'Xeque Brutal'], ['Firestore', 'Bereanos, GranInhA, Rush Bug'], ['Firebase Hosting', 'Bereanos, Rush Bug'], ['GitHub Actions', 'Bereanos, Xeque Brutal, Rush Bug, Tarefas']] },
  { pt: 'IA no dia a dia', en: 'Everyday AI', itens: [['Cursor', { pt: 'no trabalho', en: 'at work' }], ['GitHub Copilot', { pt: 'código', en: 'code' }], ['Claude', { pt: 'projetos pessoais', en: 'personal projects' }], ['ChatGPT', { pt: 'dúvidas e imagens', en: 'questions and images' }]] },
];

// A idade se atualiza sozinha. Só o mês e o ano ficam aqui, porque este arquivo é público:
// ela vira quando o mês do aniversário termina.
const NASCIMENTO = { ano: 2007, mes: 2 };
export const idade = (hoje = new Date()) => hoje.getFullYear() - NASCIMENTO.ano - (hoje.getMonth() + 1 <= NASCIMENTO.mes ? 1 : 0);

export const EU = {
  pt: {
    titulo: 'Oi, eu sou o Luis.', intro: 'Você me pegou no cochilo. Já que está aqui, deixa eu me apresentar.',
    fatos: () => [['Nome', 'Luis Felipe Rodrigues de Souza'], ['Idade', `${idade()} anos`], ['Onde moro', 'Embu das Artes, SP'], ['Fé', 'Cristão']],
    itens: [['Jogar', 'Jogos online competitivos, de preferência valendo ranking.'], ['Criar', 'Vídeos, jogos e sites. Este loft é um deles.'], ['Uma curiosidade', 'Eu faço lives.']],
    jogo: 'Ver os jogos', app: 'Conhecer o Bereanos',
  },
  en: {
    titulo: "Hi, I'm Luis.", intro: 'You caught me napping. Since you are here, let me introduce myself.',
    fatos: () => [['Name', 'Luis Felipe Rodrigues de Souza'], ['Age', `${idade()}`], ['Home', 'Embu das Artes, Brazil'], ['Faith', 'Christian']],
    itens: [['Playing', 'Competitive online games, ideally ranked.'], ['Making', 'Videos, games and websites. This loft is one of them.'], ['Fun fact', 'I livestream.']],
    jogo: 'See the games', app: 'See Bereanos',
  },
};

export const IA = {
  pt: {
    titulo: 'Como uso IA', intro: 'IA faz parte do meu dia. Uso cada ferramenta para o que ela faz melhor e confiro o resultado antes de entregar.',
    itens: [
      ['Cursor', 'No trabalho', 'É a IDE em que desenvolvo na B3. Ganho velocidade sem abrir mão da qualidade da entrega.'],
      ['Claude', 'No dia a dia', 'Meu parceiro nos projetos pessoais e nos hobbies, da ideia até o código.'],
      ['ChatGPT', 'Dúvidas e imagens', 'Para tirar dúvidas rápidas e criar imagens.'],
    ],
    extraTitulo: 'E sei quando não usar', extra: 'O chat do GranInhA parece IA, mas é um interpretador que escrevi do zero. Não custa nada por mensagem e responde na hora.', extraBotao: 'Testar o interpretador',
    fim: "O robô é uma pelúcia. Já no Ben's Game, os soldados inimigos usam boné escrito “IA”.",
  },
  en: {
    titulo: 'How I use AI', intro: 'AI is part of my day. I use each tool for what it does best and check the result before I deliver.',
    itens: [
      ['Cursor', 'At work', 'The IDE I develop in at B3. I gain speed without giving up quality.'],
      ['Claude', 'Every day', 'My partner on personal projects and hobbies, from idea to code.'],
      ['ChatGPT', 'Questions and images', 'For quick questions and creating images.'],
    ],
    extraTitulo: 'And I know when not to', extra: 'The GranInhA chat feels like AI, but it is a parser I wrote from scratch. It costs nothing per message and answers instantly.', extraBotao: 'Try the parser',
    fim: "The robot is a plush. In Ben's Game, though, the enemy soldiers wear caps that say “IA”, Portuguese for AI.",
  },
};

export const CHAT = {
  pt: {
    titulo: 'Teste ao vivo', intro: 'Este é o interpretador real do app, rodando no seu navegador. Escreva errado de propósito.',
    oi: 'Oi! Escreva um gasto ou uma entrada, do seu jeito.', campo: 'Escreva aqui', enviar: 'Enviar', contas: 'Contas de exemplo', entendi: 'O que o interpretador entendeu',
    exemplos: ['gastei 50 da carteira no mercado', 'adicone 200 no porquinho', 'quanto tenho no total?'],
    confirma: (v, t, c, cat) => `${t === 'deduct' ? 'Tirar' : 'Adicionar'} ${v} ${t === 'deduct' ? 'de' : 'em'} ${c}? Categoria: ${cat}.`, sim: 'Confirmar', nao: 'Cancelar',
    feito: (c, v) => `Feito. ${c} agora tem ${v}.`, cancelado: 'Certo, não registrei nada.', total: v => `Você tem ${v} no total.`, saldo: (c, v) => `${c} tem ${v}.`,
    qual: 'De qual conta? Diga o nome dela na frase, como “da carteira”.', varias: n => `Encontrei mais de uma: ${n}. Qual delas?`, naoentendi: 'Não entendi. Tente “gastei 50 da carteira” ou “quanto tenho no total?”.', desfeito: 'Desfeito.', nadadesfazer: 'Não há nada para desfazer.', categorias: 'Categorias: ',
  },
  en: {
    titulo: 'Live test', intro: 'This is the real parser from the app, running in your browser. It reads Portuguese, typos included.',
    oi: 'Hi! Type an expense or income in Portuguese, or pick an example.', campo: 'Type in Portuguese', enviar: 'Send', contas: 'Sample accounts', entendi: 'What the parser understood',
    exemplos: ['gastei 50 da carteira no mercado', 'adicone 200 no porquinho', 'quanto tenho no total?'],
    confirma: (v, t, c, cat) => `${t === 'deduct' ? 'Take' : 'Add'} ${v} ${t === 'deduct' ? 'from' : 'to'} ${c}? Category: ${cat}.`, sim: 'Confirm', nao: 'Cancel',
    feito: (c, v) => `Done. ${c} now has ${v}.`, cancelado: 'Alright, nothing recorded.', total: v => `You have ${v} in total.`, saldo: (c, v) => `${c} has ${v}.`,
    qual: 'Which account? Name it in the sentence, like “da carteira”.', varias: n => `I found more than one: ${n}. Which one?`, naoentendi: 'I did not get that. Try “gastei 50 da carteira” or “quanto tenho no total?”.', desfeito: 'Undone.', nadadesfazer: 'Nothing to undo.', categorias: 'Categories: ',
  },
};

// a home do videogame da TV
export const CONSOLE = {
  pt: { conta: '3 jogos', jogar: 'Jogar', dica: 'Setas escolhem, Enter joga, Esc sai. Um controle também funciona.' },
  en: { conta: '3 games', jogar: 'Play', dica: 'Arrows to pick, Enter to play, Esc to leave. A controller works too.' },
};
export const JOGO = {
  pt: { jogar: 'Jogar', sobre: 'Sobre o jogo', onda: 'Onda', fim: 'Fim de jogo', chegou: n => `Você chegou na onda ${n}`, denovo: 'Jogar de novo', pausa: 'Pausado', continuar: 'Continuar', recorde: 'Recorde: onda', teclas: 'WASD move, clique atira, E usa a energia, Esc pausa', toque: 'Arraste à esquerda para andar. Segure à direita para atirar.', gira: 'Deite o celular para ver maior', energia: 'Energia', chefe: 'Chefe' },
  en: { jogar: 'Play', sobre: 'About the game', onda: 'Wave', fim: 'Game over', chegou: n => `You reached wave ${n}`, denovo: 'Play again', pausa: 'Paused', continuar: 'Resume', recorde: 'Best: wave', teclas: 'WASD to move, click to shoot, E to use energy, Esc to pause', toque: 'Drag on the left to move. Hold on the right to shoot.', gira: 'Turn your phone sideways for a bigger view', energia: 'Energy', chefe: 'Boss' },
};
