# Portfólio 3D do Luis Felipe

Um loft em São Paulo, à noite, em que cada objeto abre uma parte do portfólio.
HTML, CSS e JavaScript puros, com three.js. Não há etapa de compilação.

## Ver no computador

```bash
python3 -m http.server 8000   # abra http://localhost:8000
```

Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia módulos fora de um servidor.

## Publicar no GitHub Pages

O GitHub Pages publica sozinho o que está na `main`: envie um commit e, em um ou dois minutos, `https://t1ctack.github.io/` está atualizado.

## Mudar o conteúdo

| O que | Onde |
|---|---|
| Textos, projetos, stack e links, em português e inglês | `js/conteudo.js` |
| Currículo, em português e inglês | `js/curriculo.js`, depois rode `python3 ferramentas/curriculo.py` para refazer os PDFs |
| Cores e fontes da interface | começo de `estilo.css` |
| Quadros, fotos dos projetos e vista da janela | troque a imagem em `assets/`, com o mesmo nome |
| Música | `ferramentas/musica.py`, que gera `assets/trilha.mp3` |
| Cores do LED | `LEDS`, em `js/cena.js` |
| Enquadramento de cada objeto | `FOCOS`, em `js/cena.js` |

## Como está organizado

| Arquivo | O que faz |
|---|---|
| `js/app.js` | Interface: painéis, idioma, teclado e chat do GranInhA |
| `js/cena.js` | Cena 3D, câmera, luzes e cliques |
| `js/curriculo.js` | Dados do currículo e o HTML usado no painel, na página e no PDF |
| `curriculo.html` | Currículo em página simples (`?l=en` para inglês) |
| `js/som.js` | Trilha ambiente: liga, silencia e abaixa quando um painel abre |
| `js/telas.js` | O que aparece nos monitores, no notebook e na TV |
| `js/console.js` | Videogame da TV, com o Rush Bug, o Xeque Brutal e o Ben's Game |
| `js/jogo.js` | Ben's Game adaptado do projeto original em GameMaker |
| `js/graninha-parser.js` | Interpretador de frases do GranInhA, sem alterações na lógica |
| `ferramentas/` | Scripts do Blender que modelam o loft e calculam a luz |

A luz é calculada no Blender em quatro grupos (cidade, luminárias, LED e telas) e gravada em textura.
O navegador só soma os grupos, por isso a cena é leve e dá para trocar a cor do LED na hora.

## Links diretos

`#portfolio`, `#experiencia`, `#projetos`, `#stack`, `#contato`, `#curriculo`, `#bereanos`, `#graninha`, `#ia`, `#jogos`, `#rushbug`, `#xadrez` e `#jogo`.

## Créditos

- Poltrona: SheenChair, de Eric Chadwick para a Wayfair, [glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets), CC0 1.0. Forma simplificada e tecido refeito.
- Trilha: original, composta por código para este site.
- [three.js](https://threejs.org), licença MIT.
- Fontes Archivo, JetBrains Mono e Pacifico (letreiro), SIL Open Font License 1.1.
- Todo o resto do cenário foi modelado por código para este site.
