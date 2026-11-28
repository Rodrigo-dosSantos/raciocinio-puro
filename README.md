# Raciocínio Puro

Aplicação web simples, mobile-first, com **10 exercícios de lógica de programação** para praticar direto no navegador.

Cada exercício traz um enunciado, exemplos, um editor de código e testes automáticos: você escreve a função, executa e recebe o resultado de cada caso de teste. O progresso e o código ficam salvos no `localStorage` do navegador.

## Acesso

**Site publicado:** <https://rodrigo-dossantos.github.io/raciocinio-puro/>

## Como usar

Não tem build, dependências nem instalação. Basta abrir o `index.html` no navegador.

Para a melhor experiência (execução isolada do código em Web Worker, com proteção contra loops infinitos), sirva a pasta com um servidor local:

```bash
python3 -m http.server 8000
```

Depois acesse <http://localhost:8000>.

## Exercícios

| # | Exercício | Nível |
|---|-----------|-------|
| 1 | Soma simples | Iniciante |
| 2 | Par ou ímpar | Iniciante |
| 3 | Maior de três | Iniciante |
| 4 | Fatorial | Intermediário |
| 5 | Fibonacci | Intermediário |
| 6 | Inverter texto | Intermediário |
| 7 | Contar vogais | Intermediário |
| 8 | Média da lista | Avançado |
| 9 | Número primo | Avançado |
| 10 | FizzBuzz | Avançado |

## Como funciona

- `exercises.js` — enunciados, exemplos, código inicial, testes e soluções.
- `app.js` — navegação, editor, execução dos testes e progresso.
- `styles.css` — visual responsivo (mobile-first).
- O código do usuário roda dentro de um **Web Worker** com timeout de 3 segundos. Se o Worker não estiver disponível (por exemplo, abrindo via `file://` em alguns navegadores), a execução acontece localmente como alternativa.
- O botão **Ver solução** mostra uma solução de referência sem apagar o seu código.
- Atalhos: `Ctrl + Enter` (ou `Cmd + Enter`) executa os testes; `Tab` insere dois espaços no editor.

## Publicação (GitHub Pages)

O deploy é automático: a cada push na branch `main`, o workflow `.github/workflows/pages.yml` publica o site no GitHub Pages.

O Pages pode levar de 1 a 2 minutos para ficar disponível após o primeiro deploy.

Para publicar em outro repositório manualmente: crie um repositório **público**, envie os arquivos e, em **Settings → Pages**, escolha **Deploy from a branch** → `main` → `/ (root)`.

## Estrutura

```
index.html
styles.css
exercises.js
app.js
.github/workflows/pages.yml
```
