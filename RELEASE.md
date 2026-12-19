# FS-29 — Configuracao Android

Android applicationId provisoriamente definido: com.brenopiropo.readingapp. Confirme antes de publicar na Play Store; nao altere apos distribuir uma versao com esse identificador.

1. `npm ci`; `npm run typecheck`; `npm test`; `npm run export:android`.
2. Configure EXPO_PUBLIC_API_URL (origem HTTPS de homologacao para build release; o cliente acrescenta /api). Em desenvolvimento Android emulador: http://10.0.2.2:3000. Nunca coloque segredos em variaveis EXPO_PUBLIC_*.
3. `npx eas-cli login` e `npx eas-cli init` para associar a conta/projeto Expo. Configure EXPO_PUBLIC_API_URL no ambiente preview e production do EAS. O ID EAS nao foi inventado.
4. `npx eas-cli build --platform android --profile preview` gera APK interno; use homologacao, nao producao.
5. `npx eas-cli build --platform android --profile production` prepara AAB. Nao publicar sem aprovar release, credenciais, privacidade, teste de dispositivo e politicas.
6. Maestro: instale o APK de preview, use API de homologacao, crie previamente uma conta descartavel e rode `maestro test -e EMAIL=conta-teste -e PASSWORD=senha-teste .maestro/auth-profile.yaml` (somente valores de teste, nao armazenar credenciais reais em comandos compartilhados).
7. Validar aparelho: login, estante, leitura, insight, resenha, feed, XP, fila offline, reconexao, logout, acessibilidade e erros. Push nativo continua condicionado a FS-18, projeto EAS e credenciais.

O Docker daemon local nao respondeu e o npm ci offline do mobile falhou por pacote ausente (expo-secure-store 15.0.8); APK, AAB, bundle, typecheck completo, Maestro e CI remota nao executados aqui. Nenhuma publicacao externa realizada.
