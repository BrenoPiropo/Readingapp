# FS-19 a FS-21 — Experiência de leitura (19/12/2026)

## FS-19 — Progresso e sequência
- ProgressRing compartilhado na estante e nos detalhes: geometria proporcional, estados 0 e 100 explícitos, valor acessível.
- Posição, páginas lidas, únicas, não registradas e restantes derivadas das métricas do servidor; releituras não são confundidas com avanço.
- Sequência baseada em dias persistidos, mensagens de novo recorde, empate e retomada; removidas animações contínuas. Atualização ao foco, retorno do app e mudança de dia; timers e requests cancelados ao perder o foco.

## FS-20 — Histórico
- Ordenação determinística de sessões por data civil e ID; anotações por criação e ID ou página, com páginas ausentes ao final.
- Filtros por data e página; sessões por intervalo, anotações por página exata. Data da sessão vinculada ou criação UTC quando independente.
- Associação exclusivamente por sessionId; cada sessão permite criar e acessar suas anotações. Notas independentes ou de sessão ausente identificadas explicitamente. Excluir sessão mantém a anotação.

## FS-21 — Navegação e acessibilidade
- Drawer substituído por Stack privado e abas Estante, Explorar (catálogo real) e Perfil (conta autenticada e saída confirmada).
- Retorno previsível, fallback para links diretos, atualização ao foco. Safe areas, teclado, tema escuro coerente, controles principais 48 dp, estados acessíveis, layouts flexíveis e labels.
- Não foi alterado o contrato de gravação nem ativado push nativo.

## Evidências e limites
- 37 testes de lógica mobile aprovados (29 anteriores + 8 novos); 55 arquivos TS/TSX transpilados sem diagnóstico sintático. O teste SVG inspeciona elementos e propriedades por meio de mocks, não renderização nativa.
- Backend: 75 testes unitários, 26 HTTP, build, typecheck e lint aprovados. Contrato real em MySQL 8.0.42 aprovado, 15 migrations.
- npm ci offline falhou por falta do pacote expo-secure-store 15.0.8 no cache. Typecheck completo, bundle, inspeção visual, TalkBack e testes com fontes ampliadas/teclado no Android continuam pendentes.
- Aceite manual: testar 0/25/50/75/100%, retomar após mudança de dia, buscar/adicionar livro via Explorar, entrar em detalhes e voltar, criar sessão e insight vinculado, aplicar filtros, apagar sessão, sair e entrar em outra conta. Conferir TalkBack, fonte ampliada e teclado em todos os formulários.
