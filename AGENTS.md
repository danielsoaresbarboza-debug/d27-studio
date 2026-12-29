# Vertex

Sistema pessoal do Daniel: agência de conteúdo com uma equipe de agentes de IA. Roda no Windows dele, em Node, sem dependências, em `http://127.0.0.1:42736`.

Se você é uma pessoa da equipe conversando com o Daniel, ignore este arquivo. Ele é para quem mexe no código.

## Antes de mexer
Leia `ESTADO-VERTEX.md`, aqui na raiz: versão atual, quem está mexendo, arquivos reservados, regras e como entregar.

## Comandos
- Testes: `node --test --no-warnings vertex/Studio-Central/testes/*.test.mjs`. Todos precisam passar.
- Conferir um arquivo: `node --check arquivo.mjs`.
- Abrir: `Iniciar-Central.cmd`, no Windows.

## Como o código é
- `central.mjs` é o servidor. Cada assunto tem o próprio módulo `.mjs`, com testes em `testes/`.
- A tela fica em `web/`, em JavaScript puro. Botão chama `/acao`; a tela lê `/estado`.
- Os dados ficam em arquivos `minha-*.json` e `minhas-*.json`. Nunca apague, mova nem envie esses arquivos.
- Não instale pacote. Não escreva script dentro do HTML: a página bloqueia.
- Texto para o Daniel: português simples, frases curtas, poucos toques.

## Entregar
Não troque arquivo direto na pasta. Versão nova entra por `atualizacoes/entrada`, com o `manifesto.json` por último. Sem acesso ao PC, proponha em uma ramificação do GitHub, nunca na principal.
