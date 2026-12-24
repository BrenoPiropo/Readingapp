# FS-44 a FS-48 — mobile

- Perfil / Comunidade > Clubes de leitura: catálogo público paginado e meus clubes, cadastro de clube, entrada por convite e detalhes.
- Área do clube: leitura atual/histórico, páginas e progresso, ranking por livro, metas de páginas, mensagens paginadas, reuniões e membros. Ações de líder respeitam o backend; falha de acesso oculta as conversas.
- Comunidade > Ranking de leitores: somente contas com visibilidade pública opt-in.
- Componentes reutilizáveis e contratos TypeScript separados em src/features/social; testes de validação de formulários e preservação dos testes anteriores.
- Typecheck e export Android aprovados; 58 testes mobile aprovados. O APK não foi instalado nem os fluxos visuais homologados no dispositivo nesta etapa.
- Backlog: FS-62 ainda bloqueia publicação de conteúdo social fora de homologação; integração depende da API atualizada (migration 17 das tarefas anteriores) e do ambiente de testes.
- Especificação OpenAPI e benchmark no backend em docs/openapi.json e docs/FS45-local-measurement.json.
