# FS-16 a FS-18 — integracao mobile
- Fluxo login/restauracao/logout integrado ao lifecycle push. Serializa registro/revogacao, impede resultado tardio de token apos logout, renova durante AppState ativo/rotacao e usa segredo aleatorio protegido via SecureStore quando o adaptador Expo for habilitado.
- O adaptador padrao permanece sem push: registry npm indisponivel (ENOTFOUND). scripts/enable-push.cjs instala expo-notifications e expo-crypto via Expo, configura plugin e copia template somente apos sucesso; o lockfile anterior permanece consistente. Executar npm run enable:push com rede, definir EAS project ID e configurar FCM/APNs, gerar build de desenvolvimento e testar em aparelho.
- Testes de logica: 29 aprovados, inclusive revogacao, troca de conta e resposta tardia. Nenhum push real enviado; sem build/teste nativo.
- Branch fix/fs-16-fs-18-gamification-push. Sem push Git/deploy.
