# Xadrez Clube · Desenvolvimento

O GitHub Pages publica a raiz do branch `main`. Para testar localmente, rode `python -m http.server 8000` e abra `http://localhost:8000`.

## Arquivos

- `index.html` define a interface e `styles.css` cuida do layout.
- `game.js` reúne as regras do tabuleiro, as partidas locais, a revisão e a Academia.
- `engine.js` integra o Stockfish 19 Lite WASM ao adversário e à análise. O adversário pode recorrer ao motor local.
- `online.js` sincroniza as salas no Firebase.
- `sw.js` mantém os arquivos da interface em cache.

## Multiplayer dev

O aplicativo usa `rooms_dev` no Realtime Database do projeto `xadrez-553f1`. O arquivo `database.rules.json` contém as regras preparadas para o empate por acordo e inclui as regras da versão estável a partir da última cópia fornecida do console. Antes de publicar, compare com as regras vigentes no console. Se houver alterações posteriores, aplique apenas as mudanças em `rooms_dev`.

Depois de publicar as regras, teste com dois perfis de navegador. Proponha, recuse e aceite um empate em salas de teste. Confira se a aceitação encerra a partida, libera a revisão e permite a revanche.

## Análise

A avaliação ao vivo é opcional e está disponível nas partidas contra o computador. As partidas online podem ser analisadas depois do encerramento.
