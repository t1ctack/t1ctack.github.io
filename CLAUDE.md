# Para quem for atualizar este site

Portfólio 3D do Luis Felipe (t1ctack). HTML, CSS e JavaScript puros, sem compilação. O GitHub Pages publica a `main`.

- Texto do site: `js/conteudo.js`. Currículo: `js/curriculo.js`. Todo texto existe em português e inglês; mude os dois.
- Mudou o currículo? Rode `python3 ferramentas/curriculo.py`. Ele refaz os dois PDFs e a folha da prancheta. Cada PDF precisa caber em 1 página A4.
- Cada linha do currículo tem uma lista de habilidades. Toda habilidade listada precisa ter pelo menos uma linha que a comprove.
- Só entra fato confirmado pelo Luis. Nada de número, cargo ou tecnologia inventada, e nada confidencial da B3. O telefone não vai para o site.
- Mudou um móvel ou objeto? É em `ferramentas/cena.py`; siga `ferramentas/LEIAME.md` (inclui checar colisões) e calcule a luz de novo.
- Estante geek: personagens, mangás e capas são criações próprias, em `ferramentas/estante.py` e `ferramentas/cena.py`. Não entram personagens, logos ou capas de marcas.
- Videogame da TV: só jogos, nunca apps (pedido do Luis). A home fica em `js/console.js`; jogo novo entra em `FUNDO` e em `PROJETOS`. O console do rack é um modelo inventado, sem marca.
- Imagens têm uma versão leve para celular com final `-p`. Trocou uma, troque a outra.
- Para conferir sem animação: abra `/?foto` e rode `__cena.foto(3, 'pc')` no console.
- Teste sempre em 390x844, 844x390 e 1440x810.
- Trilha: `ferramentas/musica.py` gera `assets/trilha.mp3`. Mudou a duração? Atualize `LACO` em `js/som.js`. A música nunca toca antes de um toque na sala e respeita quem silenciou.
