/* =====================================================
   XADREZ LAUGO
   Stockfish 19 Lite Single WASM
   Motor de xadrez e exportação de partidas
   ===================================================== */

(() => {
    'use strict';

    // CONFIGURAÇÕES DO MOTOR

    const FILE = 'stockfish-19-lite-single.js';

    const LEVELS = {
        "600": {
            "skill": 0,
            "depth": 2
        },
        "800": {
            "skill": 2,
            "depth": 3
        },
        "1000": {
            "skill": 5,
            "depth": 4
        },
        "1400": {
            "elo": 1400,
            "depth": 16
        },
        "1600": {
            "elo": 1600,
            "depth": 16
        },
        "1800": {
            "elo": 1800,
            "depth": 16
        },
        "2000": {
            "elo": 2000,
            "depth": 16
        },
        "2400": {
            "elo": 2400,
            "depth": 16
        },
        "max": {
            "skill": 20,
            "depth": 14
        }
    };

    let worker = null;
    let job = null;
    let phase = 'idle';
    let retryAfter = 0;
    window.addEventListener('online', () => { retryAfter = 0; });

    window.engineEnabled = true;


    // STATUS DO MOTOR

    function status(message) {
        $('engineStatus').textContent = message;
    }


    // CONVERTER TABULEIRO PARA FEN

    function positionFen(s) {
        const rows = [];

        for (let r = 0; r < 8; r++) {
            let row = '';
            let empty = 0;

            for (let c = 0; c < 8; c++) {
                const piece = s.b[r * 8 + c];

                if (!piece) {
                    empty++;
                    continue;
                }

                if (empty) {
                    row += empty;
                    empty = 0;
                }

                row += piece[0] === 'w'
                    ? piece[1]
                    : piece[1].toLowerCase();
            }

            if (empty) {
                row += empty;
            }

            rows.push(row);
        }

        const rights = ['wK', 'wQ', 'bK', 'bQ']
            .filter(k => s.c[k])
            .map(k =>
                k[0] === 'w'
                    ? k[1]
                    : k[1].toLowerCase()
            )
            .join('') || '-';

        const enPassant = s.ep < 0
            ? '-'
            : SQ(s.ep);

        // O estado original não possui contador
        // de meio-lances.

        return `${rows.join('/')} ${s.t} ${rights} ${enPassant} 0 1`;
    }


    // A revisão usa um worker próprio para não disputar a fila com o adversário.
    window.createReviewEngine = function (signal) {
        const instance = new Worker(FILE);
        let pending = null;

        function settle(error, value) {
            if (!pending) return;
            const { resolve, reject, timer } = pending;
            pending = null;
            clearTimeout(timer);
            if (error) reject(error);
            else resolve(value);
        }

        function close() {
            instance.terminate();
            signal.removeEventListener('abort', close);
            settle(new Error('Análise interrompida.'));
        }

        signal.addEventListener('abort', close, { once: true });
        instance.onerror = () => {
            settle(new Error('Falha ao carregar o Stockfish.'));
            close();
        };

        instance.onmessage = ({ data }) => {
            for (const line of String(data).split(/\r?\n/)) {
                if (!pending) return;
                const fields = line.trim().split(/\s+/);
                if (fields[0] === pending.expected) {
                    settle(null, [...pending.lines.entries()].sort(([a], [b]) => a - b).map(([, line]) => line));
                    continue;
                }
                const scoreAt = fields.indexOf('score');
                const pvAt = fields.indexOf('pv');
                if (fields[0] !== 'info' || scoreAt < 0 || pvAt < 0) continue;
                const kind = fields[scoreAt + 1];
                const value = Number(fields[scoreAt + 2]);
                if (!Number.isFinite(value) || !['cp', 'mate'].includes(kind)) continue;
                const rank = fields.indexOf('multipv');
                pending.lines.set(rank < 0 ? 1 : Number(fields[rank + 1]), {
                    uci: fields[pvAt + 1],
                    continuation: fields.slice(pvAt + 1, pvAt + 5),
                    score: kind === 'cp' ? value : Math.sign(value) * (10000 - Math.abs(value)),
                    mate: kind === 'mate' ? value : null
                });
            }
        };

        function request(expected, commands) {
            return new Promise((resolve, reject) => {
                if (signal.aborted) {
                    reject(new Error('Análise interrompida.'));
                    return;
                }
                const timer = setTimeout(() => {
                    settle(new Error('O Stockfish excedeu o tempo de resposta.'));
                    close();
                }, 20000);
                pending = { expected, resolve, reject, timer, lines: new Map() };
                for (const command of commands) instance.postMessage(command);
            });
        }

        return {
            async ready() {
                await request('uciok', ['uci']);
                await request('readyok', ['isready']);
            },
            async evaluate(position, move = '') {
                const lines = await request('bestmove', [
                    'setoption name MultiPV value ' + (move ? 1 : 3),
                    'position fen ' + positionFen(position),
                    'go depth 10' + (move ? ' searchmoves ' + move : '')
                ]);
                if (!lines.length) throw new Error('Stockfish não retornou uma avaliação.');
                return lines;
            },
            close
        };
    };

    // VERIFICAR SE O CÁLCULO AINDA É VÁLIDO

    function isCurrent(j) {
        return (
            j.token === tok &&
            !human() &&
            !over &&
            !LS &&
            !AN &&
            $('mode').value !== 'online'
        );
    }


    // LIMPAR TAREFA ATUAL

    function clearJob() {
        if (job) {
            clearTimeout(job.timer);
        }

        job = null;
    }


    // ENCERRAR WEB WORKER

    function dispose() {
        clearJob();

        if (worker) {
            worker.terminate();
        }

        worker = null;
        phase = 'idle';
    }


    // MOTOR LOCAL DE EMERGÊNCIA

    function fail(reason) {
        const current = job;

        dispose();

        if (!current || !isCurrent(current)) {
            return;
        }

        retryAfter = Date.now() + 30000;
        console.warn('[Stockfish]', reason);

        status(
            'Motor local em uso (Stockfish indisponível).'
        );

        const move = best();

        if (move) {
            play(move);
        }
    }


    // INICIAR CÁLCULO

    function search() {
        if (!job) {
            return;
        }

        if (!isCurrent(job)) {
            dispose();
            return;
        }

        phase = 'search';
        clearTimeout(job.timer);
        const active = job;
        job.timer = setTimeout(() => {
            if (job === active) fail('Tempo de busca excedido');
        }, 2200);

        worker.postMessage(
            'position fen ' + job.fen
        );

        worker.postMessage(
            'go depth ' + job.level.depth + ' movetime 1200'
        );
    }


    // CONFIGURAR DIFICULDADE

    function configure() {
        if (!job) {
            return;
        }

        phase = 'waiting';

        const { elo, skill } = job.level;
        worker.postMessage('setoption name UCI_LimitStrength value ' + Boolean(elo));
        if (elo) worker.postMessage('setoption name UCI_Elo value ' + elo);
        else worker.postMessage('setoption name Skill Level value ' + skill);

        worker.postMessage('isready');
    }


    // RECEBER RESPOSTAS DO STOCKFISH

    function receive(event) {
        const lines = String(event.data)
            .split(/\r?\n/);

        for (const line of lines) {
            const msg = line.trim();

            // Motor inicializado

            if (msg === 'uciok' && phase === 'boot') {
                configure();
                continue;
            }

            // Motor pronto para calcular

            if (
                msg === 'readyok' &&
                phase === 'waiting'
            ) {
                search();
                continue;
            }

            // Aguardar o melhor movimento

            if (
                !msg.startsWith('bestmove ') ||
                phase !== 'search' ||
                !job
            ) {
                continue;
            }

            const current = job;

            if (!isCurrent(current)) {
                dispose();
                return;
            }

            const uci = msg.split(/\s+/)[1] || '';

            const move = mv(
                S,
                uci.slice(0, 4) +
                uci.slice(4).toUpperCase()
            );

            if (!move) {
                fail('Lance inválido: ' + uci);
                return;
            }

            clearJob();

            phase = 'ready';

            status('Stockfish 19 Lite ativo');

            play(move);
        }
    }


    // FUNÇÃO PRINCIPAL DO MOTOR

    window.engineMove = function (token) {

        if (job) {
            dispose();
        }

        const current = {
            token: token,
            fen: positionFen(S),
            level: LEVELS[$('lvl').value] || LEVELS[1400]
        };

        if (!isCurrent(current)) {
            return;
        }

        job = current;

        if (!worker && Date.now() < retryAfter) {
            clearJob();
            status('Motor local em uso. Nova tentativa automática em breve.');
            const move = best();
            if (move) play(move);
            return;
        }

        // O cálculo recebe um limite próprio depois do readyok.

        current.timer = setTimeout(() => {
            if (job === current) {
                fail(
                    'Tempo limite de cálculo excedido'
                );
            }
        }, navigator.onLine === false ? 900 : 3000);

        status('Stockfish 19 Lite: calculando…');

        try {

            if (!worker) {

                phase = 'boot';

                const instance = new Worker(FILE);

                worker = instance;

                instance.onmessage = event => {
                    if (worker === instance) {
                        receive(event);
                    }
                };

                instance.onerror = event => {
                    if (worker === instance) {
                        fail(
                            event.message ||
                            'Falha no Worker'
                        );
                    }
                };

                instance.postMessage('uci');

            } else {

                configure();

            }

        } catch (error) {
            fail(error);
        }
    };


    // ALTERNAR ENTRE STOCKFISH E MOTOR LOCAL

    $('engineToggle').onclick = () => {

        window.engineEnabled =
            !window.engineEnabled;
        retryAfter = 0;

        $('engineToggle').textContent =
            'Motor: ' +
            (
                window.engineEnabled
                    ? 'Stockfish'
                    : 'Local'
            );

        const current = job;

        dispose();

        status(
            window.engineEnabled
                ? 'Stockfish 19 Lite selecionado.'
                : 'Motor local selecionado.'
        );

        if (current && isCurrent(current)) {

            if (window.engineEnabled) {

                window.engineMove(current.token);

            } else {

                const move = best();

                if (move) {
                    play(move);
                }

            }
        }
    };


    // EXPORTAR HISTÓRICO DA PARTIDA

    $('saveGame').onclick = () => {

        const moves = H
            .slice(1)
            .map(h => h.l)
            .concat(last ? [last] : []);

        const text = moves.map((m, i) => {

            const number = i % 2
                ? ''
                : (i / 2 + 1) + '. ';

            return number + nt(H[i].s, m);

        }).join(' ');

        const blob = new Blob(
            [text],
            { type: 'text/plain' }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');

        link.href = url;
        link.download = 'partida.txt';
        link.click();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);
    };

})();
