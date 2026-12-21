# ReadingApp — Design System V2

Referência: [Penpot — Design System 2.0](https://design.penpot.app/?screen=workspace&team-id=569269c4-3cd3-806d-8009-21cebf627e77&file-id=f432ccc7-88a4-805f-8009-21cf20cff8c9&page-id=f432ccc7-88a4-805f-8009-21cf20cff8ca&layout=layers). A Home usa a terceira proposta aprovada. A V1 permanece na branch `version-1` e tag `v1.0.0`; o documento `DESIGN_SYSTEM.md` descreve a identidade anterior.

## Interface

- Home: saudação, leitura atual, ação de registro, meta diária e calendário real de sete dias. O visto verde representa um dia com leitura registrada, e não um dia planejado.
- Estante: filtros e linhas de livros compactos, com capas reais e fallback existente.
- Explorar: resultados de busca, sugestões editoriais e seleção de edição; cadastro manual preservado.
- Clubes e feed: hierarquia de ações, listagem e estados de interação. A política existente de disponibilidade do social não foi alterada.
- Perfil: identidade, configurações e seleção de tema claro, escuro ou do sistema.
- Autenticação: login, cadastro, recuperação e verificação com a nova identidade.
- Rotas auxiliares: componentes compartilhados e tokens novos; sem remoção de regras de negócio.

## Tokens e movimento

`src/theme/tokens.ts`: cores semânticas, Manrope e Inter carregadas localmente. `src/theme/motion.ts`: tempos e parâmetros comuns. `src/theme/MotionView.tsx`: entrada, saída, layout, marcação de estado, feedback tátil e transição de tema. Componentes devem consultar a preferência de movimento reduzido pelo provider existente.

| Interação | Tempo (ms) |
| --- | ---: |
| Pressão/seleção | 120 |
| Abas | 200 |
| Entrada de cards e transição visual do tema | 250 |
| Modal/layout | 250 (componentes nativos podem usar o tempo da plataforma) |
| Visto de leitura | 300 |
| Progresso | 600 |
| Skeleton | 1400 por ciclo |

O feedback de progresso usa o estado real da leitura. Quando o usuário desativa animações, o conteúdo e as ações continuam disponíveis. Não há dependência de serviços remotos para fontes ou animações.

## Lethe — identidade da marca

O nome público do aplicativo é Lethe. O slug Expo, esquema de links e identificador Android permanecem os mesmos por compatibilidade com instalações existentes. A imagem original fornecida pelo responsável está em `assets/brand/lethe-logo.png`. Execute `scripts/generate-brand-assets.ps1` no Windows para regenerar o ícone opaco (iOS), as camadas adaptativas e monocromática (Android), a imagem de abertura, o favicon e a marca de autenticação. O ícone monocromático usa uma simplificação em lua e livro para as máscaras temáticas do sistema.

A splash nativa estática é seguida por `LetheStartup`, que revela o conteúdo com fade/escala em 360 ms; com a preferência de movimento reduzido ativa, a transição é instantânea. Para ver o nome e o ícone no launcher e a splash nativa, é necessário recompilar e instalar o aplicativo nativo; o Expo Go não substitui sua própria identidade no sistema.

## Homologação local

1. Executar `npm ci`, `npm run typecheck`, `npm test` e `npm run android` com o backend local ativo.
2. Conferir Home V3, Estante, Explorar, Clubes (quando habilitado), Perfil e os modos de autenticação em tema claro/escuro e com escala de fonte ampliada.
3. Registrar leitura e conferir atualização real de metas, progresso e calendário; testar falha de rede, estados vazios, modal de opções e navegação de volta.
4. Ativar movimento reduzido no Android e repetir as transições. Verificar que não há atraso artificial nem perda de conteúdo.
5. MD-11: em build de teste com pacote próprio instalado, usar `scripts/run-md11-performance.ps1 -Reset`, navegar repetidamente pelas telas e depois executar o script sem `-Reset` para coletar `gfxinfo`. Examinar os frames perdidos e percentis; verificar também visualmente uma sessão com o Android Studio Profiler.

O desempenho em aparelho real/emulador não é certificado por um export estático do Metro. A homologação visual e a coleta de métricas em dispositivo permanecem necessárias antes de uma distribuição.
