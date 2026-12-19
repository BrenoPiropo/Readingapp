# FS-07 e FS-08 — Mobile

FS-07: usar data civil do dispositivo (sem conversão UTC de instantes), aritmética de calendário sem deslocamento e exibição DD/MM/AAAA. Validação estrita de páginas inteiras entre 1 e o total do livro; uma página é válida. Home e detalhes exibem posição, volume lido e páginas únicas separadamente a partir das métricas do backend; histórico usa intervalo inclusivo. O total é passado da tela de detalhes à criação de sessão e o servidor valida novamente. Requer backend FS-07.

FS-08: Home e detalhes possuem carregamento, sucesso, vazio (estante sem livros) e erro visível com tentar novamente; detalhes permitem voltar; Home permite sair. Busca de livros tem debounce de 350 ms, AbortController, descarte de respostas obsoletas por geração, cancelamento ao limpar/selecionar/sair e reinício ao voltar. Busca vazia válida não é falha. API principal mantém timeout de 15s, Open Library de 10s; erros de timeout, indisponibilidade, conexão e HTTP são traduzidos.

Validação: 14 testes de serviços (4 FS-02 + 3 FS-06 + 7 FS-07/08) passaram, com mocks e fuso América/São_Paulo e Ásia/Tóquio. Sintaxe/transpilação de 10 arquivos TS/TSX modificados sem diagnóstico. Instalação Expo do lockfile, typecheck mobile completo e teste nativo em emulador/dispositivo não executados neste ambiente. Testes simulam HTTP e não dependem da disponibilidade real da Open Library. Sem dependências adicionais.

Pendências fora de escopo: FS-09 (edição/cadastro manual e identidade de edição); FS-16 (reconciliação XP histórico); FS-26 (offline). Nenhum push ou implantação.
