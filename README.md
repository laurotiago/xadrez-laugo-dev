# Xadrez Clube 2.0

Publique todos os arquivos na raiz do repositório (GitHub Pages: Settings → Pages → Deploy from a branch → main / root). Não precisa de build. Para testar localmente: `python -m http.server 8000` e abra localhost:8000.

## Multiplayer
1. Crie um projeto em https://console.firebase.google.com/ e registre um aplicativo Web.
2. Authentication → Sign-in method → Anonymous: habilite.
3. Realtime Database → Create database; copie a URL do banco.
4. Em Rules, publique o conteúdo de `database.rules.json`.
5. Preencha `firebase-config.js` com os valores do SDK Web, incluindo databaseURL. Não use credenciais administrativas. A configuração Web é pública por design.
6. Publique os arquivos. Abra o site em dois navegadores/perfis distintos. Crie uma sala, copie o convite, entre pelo segundo navegador e teste lances alternados.

As salas usam códigos aleatórios, autenticação anônima e transações. São destinadas a amigos de confiança: as regras controlam participantes e turnos, mas não validam a legalidade dos lances no servidor nem impedem um participante malicioso de alterar o histórico. Não use para torneios. Não há relógio online nem limpeza automática das salas. O modo online requer internet.

## Motor
O motor original continua disponível. O adaptador tenta carregar Stockfish.js 10.0.2 via jsDelivr (GPL-3.0); se falhar, usa o motor local. O carregamento externo não foi validado nesta entrega. A análise de partidas continua usando o motor original, não Stockfish. Código-fonte upstream: https://github.com/nmrugg/stockfish.js ; pacote: https://www.npmjs.com/package/stockfish .

## PWA
Ícones WebP e cache corrigidos. Modos locais funcionam offline após instalação bem-sucedida. Se a versão antiga persistir, limpe os dados do site e recarregue.

## Limites
Versão inicial para teste: sem contas permanentes, ranking, relógios, persistência de progresso ou regras completas de empate. Lições e análise originais preservadas. Exportação de lances em texto, não PGN padrão. Firebase e Stockfish precisam de teste real após publicação.
