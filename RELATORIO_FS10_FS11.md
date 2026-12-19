# FS-10 e FS-11 — Mobile

- Validação compartilhada: insights de 3 a 10.000 caracteres; página opcional entre 1 e total do livro, com rejeição de valores inválidos e possibilidade de limpeza. Resenhas de 10 a 10.000 caracteres, nota inteira 1–5.
- Ao abrir resenha, consulta GET /books/:id e carrega texto, nota e ID; PATCH se existente, POST se nova. Resenha salva privada, conforme FS-04. Bloqueio síncrono de múltiplos envios.
- BookDetails oferece Gerenciar insights mesmo com apenas um; BookInsights abre nota, pré-preenche campos, edita texto/página, exclui após confirmação e apresenta erro/retry. Insigh geral não fica ligado automaticamente a uma sessão; ação Anotar na sessão é explícita.
- Exclusões com alerta: sessão (progresso recalculado, anotações preservadas), livro (sessões, anotações e resenha removidas), anotações e resenhas (permanentes). Atualização da tela após sucesso.
- 24 testes de serviços com mocks passaram (5 novos); sintaxe/transpilação de 5 arquivos TS/TSX aprovada. Testes visuais/interações no emulador e typecheck completo do Expo ainda não executados. Requer backend FS-10/11 e migration 13. Nenhuma dependência adicional, push ou implantação.
