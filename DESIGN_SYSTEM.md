# ReadingApp — design system e revisão UI/UX

## Direção aprovada
Clássica literária: papel bege, grafite e vinho. O livro e sua capa são o destaque visual; a cor da marca é reservada às ações principais e ao estado selecionado. O tema escuro usa grafite e um destaque rosé compatível com o vinho do tema claro.

## Auditoria inicial (código, não teste visual)
- Média: excesso de botões com o mesmo peso (perfil, catálogo e clubes).
- Média: cabeçalhos e cartões sem hierarquia consistente (estante, catálogo e detalhes).
- Média: busca do catálogo sem rótulo visível e cadastro manual precedendo a busca.
- Baixa: sombras pesadas nos cartões de catálogo e capas de sugestões pequenas.
- Baixa: representação da avaliação mais legível com estrelas preenchidas e vazias.

## Fundação
- Cores semânticas em `src/theme/tokens.ts`, sempre acessadas por `usePalette` ou `useThemedStyles`.
- Tema claro: fundo #F5EFE4, superfície #FFFBF4, tinta #282326, vinho #713A4A.
- Tema escuro: fundo #171619, superfície #211F23, texto #F5F1EF, destaque #D9A6B6.
- Texto comum 16, títulos de tela 32 em fonte serifada do sistema, títulos de seção 19; sem dependências de fontes remotas.
- Espaçamento em múltiplos de 4; controles com alvo de toque de 48; raio de controles 12 e cartões 16.
- Ações primárias preenchidas; secundárias neutras; destrutivas identificadas por texto e cor de erro.
- Capas não recebem cores artificiais; fallback textual continua disponível quando a fonte não carrega.

## Mapa de telas e fluxo
| Tela | Objetivo | Ação principal |
| --- | --- | --- |
| Autenticação | Acessar a conta | Entrar/criar conta |
| Estante | Retomar leitura e encontrar livros | Registrar leitura |
| Explorar | Encontrar título/edição | Adicionar à estante |
| Detalhes | Consultar progresso e registros | Registrar leitura |
| Clubes | Encontrar/participar de um grupo | Criar clube/participar |
| Perfil | Consultar e ajustar a conta | Abrir configuração |
| Formulários | Registrar sessão, anotação, resenha ou livro | Salvar |
| Privacidade, comunidade, XP e sync | Acessar recursos auxiliares | Ação contextual |

Primeiro sucesso: entrar → explorar → buscar título → escolher edição → adicionar à estante → registrar páginas → conferir progresso. Dados, autenticação e rotas permanecem existentes; nenhum novo requisito de monetização ou mudança de backend.

## Critérios de aceitação
- Troca claro/escuro/sistema sem perder a sessão ou o estado do formulário.
- Ação primária distinguível das ações secundárias; campos com rótulo e controle de limpar busca acessível.
- Perfil agrupado; catálogo com cabeçalho/estados iguais aos demais fluxos; clube com ações compactas e adaptáveis.
- Contraste de texto >= 4,5:1 nos pares testados; alvos de toque >= 48.
- Estado vazio, carregamento, erro, atualização e paginação preservados.
- Sem alteração do escopo de produção: social apenas no desenvolvimento.
- Verificar no Android real: telas com fonte 1x, 1,3x e 2x; largura pequena; teclado; alternância de tema; imagens reais e navegação. Testes automatizados não substituem esta homologação.
