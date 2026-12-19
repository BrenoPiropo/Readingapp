# Relatorio FS-12 a FS-15 - Mobile

- Logout remove credenciais locais (memoria/SecureStore) e tenta POST /auth/logout com o token capturado, sem depender de conexao para limpar armazenamento.
- Revogacao remota confirma fim de todas as sessoes da conta; falha offline nao impede logout local. Expiracao/401 leva ao login, sem refresh token.
- Cadastro valida o mesmo limite UTF-8 da API: 8 caracteres de minimo, 72 bytes de maximo, maiuscula, minuscula, numero ou simbolo. Nome e email tem limites.
- 26 testes Node de logica mobile aprovados. Nenhum build Expo/Android ou teste em dispositivo executado. UI de clubes/gerenciamento de credenciais permanece fora do escopo; backend fornece rotas.
- Branch fix/fs-12-fs-15-security; sem push/deploy.
