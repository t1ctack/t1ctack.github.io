// O currículo inteiro mora aqui. Dele saem o painel interativo, a página curriculo.html e os PDFs.
// Cada linha leva as habilidades que ela comprova: é isso que acende quando alguém escolhe uma habilidade.
const alura = p => `https://cursos.alura.com.br/user/luis-souza31/${p}/certificate`;
const gh = r => `https://github.com/t1ctack/${r}`;
export const PDF = { pt: 'curriculo/Luis-Felipe-Rodrigues-de-Souza-Curriculo.pdf', en: 'curriculo/Luis-Felipe-Rodrigues-de-Souza-Resume.pdf' };

export const CV = {
  pt: {
    nome: 'Luis Felipe Rodrigues de Souza', titulo: 'Desenvolvedor de Software | .NET, C#, Angular e SQL',
    contato: [['Embu das Artes, SP'], ['luisfelipetrabalho8@gmail.com', 'mailto:luisfelipetrabalho8@gmail.com'], ['linkedin.com/in/luisfelipe2007', 'https://www.linkedin.com/in/luisfelipe2007'], ['github.com/t1ctack', 'https://github.com/t1ctack'], ['t1ctack.github.io', 'https://t1ctack.github.io']],
    t: { resumo: 'Resumo', exp: 'Experiência profissional', proj: 'Projetos', skills: 'Habilidades técnicas', form: 'Formação', cert: 'Certificações', idiomas: 'Idiomas' },
    resumo: 'Estagiário em Engenharia de Software na B3, na área do Banco B3. Participo da demanda inteira, do levantamento ao deploy em produção, com .NET, C#, Angular e SQL. Tenho produtos próprios no ar, com testes e publicação automáticos. Meu próximo passo é atuar como desenvolvedor júnior.',
    exp: [
      { onde: 'B3, a bolsa do Brasil', cargo: 'Estagiário em Engenharia de Software, Banco B3', quando: 'ago. 2025 – atual', itens: [
        ['Desenvolvo e mantenho sistemas com .NET, C#, Angular, JavaScript e SQL.', ['.NET', 'C#', 'Angular', 'JavaScript', 'SQL']],
        ['Participo do ciclo completo da demanda: levantamento, desenvolvimento, testes e deploy em produção.', ['Testes', 'Métodos ágeis']],
        ['Uso IA para identificar vulnerabilidades em repositórios e sistemas.', ['IA', 'Segurança de código', 'Git e GitHub']],
        ['Estudei BDR e escriturador e documentei os sistemas, reduzindo o tempo de trabalho da equipe.', ['Documentação técnica', 'Mercado financeiro']],
        ['Uso Git, GitHub e Jira no dia a dia, altero dados em SQL e apoio a gestão de máquinas virtuais.', ['Git e GitHub', 'Jira', 'SQL', 'Máquinas virtuais', 'Métodos ágeis']],
        ['SuperEstag B3 por duas vezes, reconhecimento dos mais engajados nas iniciativas de desenvolvimento.', []],
      ] },
      { onde: 'Brasanitas', cargo: 'Jovem Aprendiz, área de contratos', quando: 'mai. 2025 – jul. 2025', itens: [['Analisei contratos e controlei prazos com SAP, SGB e Excel.', ['Excel e SAP']]] },
    ],
    proj: [
      { nome: 'Xeque Brutal', url: 'https://t1ctack.github.io/xadrez-csharp/', mostra: 't1ctack.github.io/xadrez-csharp', itens: [['Xadrez 3D com motor em C#, tela em Angular e TypeScript e API em .NET com PostgreSQL.', ['C#', '.NET', 'Angular', 'TypeScript', 'SQL', 'APIs REST']], ['Testes das regras e da API com banco real, e publicação automática pelo GitHub Actions.', ['Testes', 'CI/CD', 'Git e GitHub']]] },
      { nome: 'Rush Bug', url: 'https://rushbug-game.web.app/', mostra: 'rushbug-game.web.app', itens: [['Jogo 3D em TypeScript e three.js, com login e ranking no Firebase, regras de segurança e testes automáticos.', ['TypeScript', 'Testes', 'CI/CD', 'Firebase', 'Segurança de código']]] },
      { nome: 'Bereanos', url: 'https://appbereanos.web.app/', mostra: 'appbereanos.web.app', itens: [['App de leitura bíblica offline, em JavaScript e Firebase, testado e publicado pelo GitHub Actions a cada envio.', ['JavaScript', 'Firebase', 'HTML e CSS', 'Testes', 'CI/CD', 'Git e GitHub']]] },
      { nome: 'GranInhA', url: 'https://graninha-wheat.vercel.app', mostra: 'graninha-wheat.vercel.app', itens: [['Finanças por conversa, em React, Tailwind e Firestore, com interpretador de português criado do zero.', ['React', 'Tailwind CSS', 'Firebase', 'JavaScript']]] },
      { nome: 'Projetos acadêmicos', url: 'https://github.com/t1ctack?tab=repositories', mostra: 'github.com/t1ctack', itens: [['Quadro Kanban com API REST em Python e Flask, com pytest e integração contínua.', ['Python', 'APIs REST', 'Testes', 'CI/CD', 'Métodos ágeis']], ['API de filmes em Node.js, Express e MySQL, em MVC, e cadastro de veículos em Java com Spring Boot.', ['Node.js', 'Java e Spring Boot', 'APIs REST', 'SQL']]] },
    ],
    skills: [['Back-end', ['C#', '.NET', 'SQL', 'APIs REST', 'Node.js', 'Java e Spring Boot', 'Python']], ['Front-end', ['Angular', 'TypeScript', 'JavaScript', 'React', 'HTML e CSS', 'Tailwind CSS']], ['Qualidade e entrega', ['Testes', 'SOLID', 'Git e GitHub', 'CI/CD', 'Segurança de código', 'Documentação técnica']], ['Ferramentas e negócio', ['Firebase', 'Máquinas virtuais', 'Jira', 'Métodos ágeis', 'Mercado financeiro', 'Excel e SAP']], ['IA no desenvolvimento', ['IA'], 'Cursor, Claude, GitHub Copilot, ChatGPT']],
    form: [{ onde: 'UniFECAF', cargo: 'Análise e Desenvolvimento de Sistemas', quando: 'conclusão em jun. 2027' }],
    certIntro: ['79 cursos concluídos na Alura', 'https://cursos.alura.com.br/app/user/luis-souza31'],
    cert: [
      ['Boas práticas em C#: refatoração, testes, SOLID e padrões de projeto', '34h, 2025', alura('degree-boas-praticas-c-sharp-658444'), ['C#', 'Testes', 'SOLID']],
      ['C# e Orientação a Objetos: coleções, arquivos e bibliotecas .NET', '28h, 2025', alura('degree-avancando-c-sharp-424105'), ['C#', '.NET']],
      ['Angular: aplicações web ágeis, com TypeScript', '85h, 2025', alura('degree-angular-crie-aplicacoes-web-ageis-702263'), ['Angular', 'TypeScript', 'JavaScript', 'HTML e CSS', 'Node.js']],
      ['Praticando SQL: JOINs, subconsultas e CTEs', '40h, 2025', alura('degree-praticando-sql-876365'), ['SQL']],
      ['Fundamentos de Inteligência Artificial e machine learning', '16h, 2026', alura('degree-comecando-mundo-inteligencia-artificial-888840'), ['IA']],
    ],
    idiomas: 'Português nativo e inglês intermediário',
    ui: { dica: 'Escolha uma vaga ou uma habilidade para ver onde ela aparece.', focos: [['Back-end .NET', ['C#', '.NET', 'SQL', 'APIs REST', 'SOLID']], ['Front-end', ['Angular', 'TypeScript', 'JavaScript', 'React', 'HTML e CSS', 'Tailwind CSS']], ['Qualidade', ['Testes', 'SOLID', 'CI/CD', 'Segurança de código']], ['IA', ['IA']]], tudo: 'Currículo completo', baixar: 'Baixar PDF', outro: 'PDF em inglês', conta: (n, s) => `${s}: ${n} ${n === 1 ? 'evidência' : 'evidências'}`, titulo: 'Currículo' },
  },
  en: {
    nome: 'Luis Felipe Rodrigues de Souza', titulo: 'Software Developer | .NET, C#, Angular and SQL',
    contato: [['Embu das Artes, Brazil'], ['luisfelipetrabalho8@gmail.com', 'mailto:luisfelipetrabalho8@gmail.com'], ['linkedin.com/in/luisfelipe2007', 'https://www.linkedin.com/in/luisfelipe2007'], ['github.com/t1ctack', 'https://github.com/t1ctack'], ['t1ctack.github.io', 'https://t1ctack.github.io']],
    t: { resumo: 'Summary', exp: 'Work experience', proj: 'Projects', skills: 'Technical skills', form: 'Education', cert: 'Certifications', idiomas: 'Languages' },
    resumo: 'Software Engineering intern at B3, the Brazilian stock exchange. I take part in each request from requirements to production, using .NET, C#, Angular and SQL. I run my own live products, with automated tests and deployment. My next step is a junior developer role.',
    exp: [
      { onde: 'B3, the Brazilian stock exchange', cargo: 'Software Engineering Intern, Banco B3', quando: 'Aug 2025 – present', itens: [
        ['Build and maintain systems with .NET, C#, Angular, JavaScript and SQL.', ['.NET', 'C#', 'Angular', 'JavaScript', 'SQL']],
        ['Take part in the full cycle of each request: requirements, development, testing and production deployment.', ['Testes', 'Métodos ágeis']],
        ['Use AI to identify vulnerabilities in repositories and systems.', ['IA', 'Segurança de código', 'Git e GitHub']],
        ['Studied BDRs (Brazilian depositary receipts) and bookkeeping; documented the systems, saving team time.', ['Documentação técnica', 'Mercado financeiro']],
        ['Use Git, GitHub and Jira daily, update SQL data and support virtual machine management.', ['Git e GitHub', 'Jira', 'SQL', 'Máquinas virtuais', 'Métodos ágeis']],
        ['Named SuperEstag B3 twice, a recognition for the interns most engaged in development initiatives.', []],
      ] },
      { onde: 'Brasanitas', cargo: 'Apprentice, contracts department', quando: 'May 2025 – Jul 2025', itens: [['Reviewed contracts and tracked deadlines with SAP, SGB and Excel.', ['Excel e SAP']]] },
    ],
    proj: [
      { nome: 'Xeque Brutal', url: 'https://t1ctack.github.io/xadrez-csharp/', mostra: 't1ctack.github.io/xadrez-csharp', itens: [['3D chess with a C# engine, an Angular and TypeScript UI and a .NET API with PostgreSQL.', ['C#', '.NET', 'Angular', 'TypeScript', 'SQL', 'APIs REST']], ['Tests for the rules and the API against a real database, with automatic deploys on GitHub Actions.', ['Testes', 'CI/CD', 'Git e GitHub']]] },
      { nome: 'Rush Bug', url: 'https://rushbug-game.web.app/', mostra: 'rushbug-game.web.app', itens: [['3D game in TypeScript and three.js, with login and leaderboard on Firebase, security rules and automated tests.', ['TypeScript', 'Testes', 'CI/CD', 'Firebase', 'Segurança de código']]] },
      { nome: 'Bereanos', url: 'https://appbereanos.web.app/', mostra: 'appbereanos.web.app', itens: [['Offline Bible reading app in JavaScript and Firebase, tested and deployed by GitHub Actions on every push.', ['JavaScript', 'Firebase', 'HTML e CSS', 'Testes', 'CI/CD', 'Git e GitHub']]] },
      { nome: 'GranInhA', url: 'https://graninha-wheat.vercel.app', mostra: 'graninha-wheat.vercel.app', itens: [['Personal finance by chat, in React, Tailwind and Firestore, with a Portuguese parser written from scratch.', ['React', 'Tailwind CSS', 'Firebase', 'JavaScript']]] },
      { nome: 'Academic projects', url: 'https://github.com/t1ctack?tab=repositories', mostra: 'github.com/t1ctack', itens: [['Kanban board with a REST API in Python and Flask, with pytest and continuous integration.', ['Python', 'APIs REST', 'Testes', 'CI/CD', 'Métodos ágeis']], ['Movie API in Node.js, Express and MySQL, using MVC, and a vehicle registry in Java with Spring Boot.', ['Node.js', 'Java e Spring Boot', 'APIs REST', 'SQL']]] },
    ],
    skills: null, form: [{ onde: 'UniFECAF', cargo: 'Systems Analysis and Development', quando: 'graduating Jun 2027' }],
    certIntro: ['79 courses completed at Alura', 'https://cursos.alura.com.br/app/user/luis-souza31'],
    cert: [
      ['C# best practices: refactoring, testing, SOLID and design patterns', '34h, 2025', alura('degree-boas-praticas-c-sharp-658444'), ['C#', 'Testes', 'SOLID']],
      ['C# and object orientation: collections, files and .NET libraries', '28h, 2025', alura('degree-avancando-c-sharp-424105'), ['C#', '.NET']],
      ['Angular: agile web applications, with TypeScript', '85h, 2025', alura('degree-angular-crie-aplicacoes-web-ageis-702263'), ['Angular', 'TypeScript', 'JavaScript', 'HTML e CSS', 'Node.js']],
      ['SQL practice: JOINs, subqueries and CTEs', '40h, 2025', alura('degree-praticando-sql-876365'), ['SQL']],
      ['Artificial intelligence and machine learning fundamentals', '16h, 2026', alura('degree-comecando-mundo-inteligencia-artificial-888840'), ['IA']],
    ],
    idiomas: 'Native Portuguese and intermediate English',
    ui: { dica: 'Pick a role or a skill to see where it shows up.', focos: null, tudo: 'Full resume', baixar: 'Download PDF', outro: 'PDF in Portuguese', conta: (n, s) => `${s}: ${n} ${n === 1 ? 'match' : 'matches'}`, titulo: 'Resume' },
  },
};
// nomes das habilidades em inglês; as que faltam aqui são iguais nos dois idiomas
const EN = { 'APIs REST': 'REST APIs', 'Java e Spring Boot': 'Java and Spring Boot', 'HTML e CSS': 'HTML and CSS', Testes: 'Testing', 'Git e GitHub': 'Git and GitHub', 'Segurança de código': 'Code security', 'Documentação técnica': 'Technical documentation', 'Máquinas virtuais': 'Virtual machines', 'Métodos ágeis': 'Agile methods', 'Mercado financeiro': 'Financial markets', 'Excel e SAP': 'Excel and SAP', IA: 'AI', 'Qualidade e entrega': 'Quality and delivery', 'Ferramentas e negócio': 'Tools and business', 'IA no desenvolvimento': 'AI in development', 'Back-end .NET': '.NET back-end', Qualidade: 'Quality' };
export const nomeHab = (h, l) => l === 'en' ? EN[h] || h : h;
CV.en.skills = CV.pt.skills; CV.en.ui.focos = CV.pt.ui.focos;

const at = tags => `data-t="${tags.join('|')}"`, fora = 'target="_blank" rel="noopener"';
/** HTML do currículo. vivo = habilidades viram botões (painel); sem vivo, texto puro (página e PDF). */
export function htmlCurriculo(l, vivo = false) {
  const c = CV[l], h = s => nomeHab(s, l), lk = (t, u) => u ? `<a href="${u}" ${fora}>${t}</a>` : `<span>${t}</span>`;
  const linhas = it => `<ul>${it.map(([t, g]) => `<li ${at(g)}>${t}</li>`).join('')}</ul>`;
  return `<article class="cv" lang="${l === 'pt' ? 'pt-BR' : 'en'}"><header><h2 ${vivo ? 'id="painel-titulo"' : ''}>${c.nome}</h2><p class="cv-tit">${c.titulo}</p><p class="cv-ct">${c.contato.map(([t, u]) => lk(t, u)).join('<i> | </i>')}</p></header>
<section><h3>${c.t.resumo}</h3><p>${c.resumo}</p></section>
<section><h3>${c.t.exp}</h3>${c.exp.map(e => `<div class="cv-b"><div class="cv-l"><h4>${e.onde}</h4><span>${e.quando}</span></div><p class="cv-c">${e.cargo}</p>${linhas(e.itens)}</div>`).join('')}</section>
<section><h3>${c.t.proj}</h3>${c.proj.map(p => `<div class="cv-b"><div class="cv-l"><h4>${p.nome}</h4><a href="${p.url}" ${fora}>${p.mostra}</a></div>${linhas(p.itens)}</div>`).join('')}</section>
<section class="cv-hab"><h3>${c.t.skills}</h3>${c.skills.map(([g, it, txt]) => `<p><strong>${h(g)}:</strong> ${vivo ? `<span class="cv-hs">${it.map(s => `<button type="button" data-hab="${s}" aria-pressed="false">${txt || h(s)}</button>`).join('')}</span>` : txt || it.map(h).join(', ')}</p>`).join('')}<p><strong>${c.t.idiomas}:</strong> ${c.idiomas}</p></section>
<section><h3>${c.t.form}</h3>${c.form.map(e => `<div class="cv-l"><h4>${e.cargo}, ${e.onde}</h4><span>${e.quando}</span></div>`).join('')}</section>
<section><h3>${c.t.cert}</h3><p class="cv-c">${lk(...c.certIntro)}</p><ul class="cv-ce">${c.cert.map(([t, q, u, g]) => `<li ${at(g)}><a href="${u}" ${fora}>${t}</a> <span>${q}</span></li>`).join('')}</ul></section></article>`;
}
