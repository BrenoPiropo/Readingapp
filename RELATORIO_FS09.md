# FS-09 — Mobile

- Adicionar livro: busca por obra seguida de seleção de até 50 edições concretas, identificadas por ISBN ou chave OL...M. Não associa ISBN arbitrário à mediana de páginas da obra. Importa páginas apenas da edição escolhida, com confirmação editável; campo vazio quando desconhecido. Cadastro manual está disponível mesmo se o serviço de busca estiver indisponível ou a edição não estiver listada.
- Formulário compartilhado para criar e editar: título, autor, páginas, ISBN, chave de edição e URL da capa. Validação estrita, proteção síncrona contra toques simultâneos, botão desabilitado durante envio e erro visível.
- Detalhes do livro: ação Editar abre tela protegida, carrega detalhes, utiliza PATCH /books/:id. Total não pode ser abaixo do progresso. Backend preserva sessões e garante unicidade.
- Busca de edições reaproveita cancelamento/descarte de respostas da FS-08. A rota usa a documentação oficial Open Library https://openlibrary.org/dev/docs/api/books; testes usam respostas simuladas, não a API ao vivo.
- 19 testes de serviços passaram (4 FS02 + 3 FS06 + 7 FS07/08 + 5 FS09). Sintaxe/transpilação dos 7 arquivos TS/TSX modificados sem diagnósticos. Instalação Expo conforme lockfile, typecheck completo e homologação Android permanecem pendentes. Requer backend FS-09 e 12 migrations.
- Nenhuma dependência adicional. Não houve push nem alteração das pastas originais.
