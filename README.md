# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

## FS-02 — Autenticação e API

A branch de trabalho usa o backend NestJS com prefixo obrigatório /api. A API exige JWT; o cadastro e o login são públicos.

1. Instale as dependências com Node 22: npm ci --legacy-peer-deps.
2. Para Android emulador, a URL padrão em desenvolvimento é http://10.0.2.2:3000/api. Para aparelho físico, copie .env.example para .env.local e substitua o endereço pelo IP LAN da máquina que executa o backend.
3. Para iOS simulator ou web local, o padrão em desenvolvimento é http://localhost:3000/api.
4. Em release, configure EXPO_PUBLIC_API_URL com a origem HTTPS real; HTTP e URL ausente são recusados. A variável é pública: nunca inclua senhas ou chaves.
5. Execute npm run test:fs02, npm run typecheck e npm start. Use conta e banco descartáveis para homologar cadastro, login, reinício, logout, 401 e inclusão/listagem de livro.
6. Em Android/iOS, o JWT é persistido no SecureStore; na web fica somente em memória (recarregar exige novo login). Não há refresh token nesta tarefa. O logout remove a credencial local, não revoga um JWT no servidor.
7. A ofensiva local agora é separada por origem e usuário. O histórico local anterior sem proprietário não foi migrado automaticamente para evitar atribuição incorreta.
8. Se um livro de busca não informar número de páginas, a inclusão é bloqueada com aviso; cadastro manual, idempotência e identidade da edição são FS-09.
9. Não usar banco de produção na homologação.

A execução dos testes de cliente em Node simula APIs nativas e transporte; não substitui a validação em Android/iOS. O backend possui teste HTTP do contrato e smoke de integração para MySQL descartável em CI.

## Push (FS-17/18)

O fluxo de sessao esta integrado a um adaptador nativo opcional. O adaptador padrao nao registra tokens; isso preserva o build anterior e o lockfile enquanto a dependencia nativa nao esta instalada.

Em uma maquina conectada, execute:

    npm run enable:push

O script executa `npx expo install expo-notifications expo-crypto`, atualiza o plugin no app.json e ativa o adaptador Expo somente apos o sucesso da instalacao. Em caso de falha preserva package.json, package-lock.json e adaptador original. Configure o EAS project ID (`EXPO_PUBLIC_EAS_PROJECT_ID` ou extra.eas.projectId), credenciais FCM/APNs e gere um development build nativo. Nao envie push de teste a dispositivos reais sem intencao expressa.

O segredo aleatorio por instalacao e guardado no SecureStore e separado do JWT; a rotacao de token usa o mesmo segredo. Registro e revogacao sao serializados, com protecao contra resultados tardios apos logout. A revogacao por segredo da instalacao funciona inclusive com JWT expirado. Logout offline limpa o armazenamento local, mas a revogacao remota depende da conexao. Na proxima abertura sem sessao tenta revogar novamente.

A rotina usa o fuso do dispositivo no registro. O servidor aceita a vinculacao de push durante ate 30 dias, independentemente da expiracao de 1 hora do JWT, para permitir lembretes de inatividade; logout online, troca de credenciais e revogacao invalidam o vinculo. A mensagem do push e generica para reduzir exposicao se o provedor entregar um push ja aceito depois de um logout.

Nesta sessao o registro npm ficou inacessivel (ENOTFOUND), logo nao houve instalacao dos modulos Expo, build nativo nem teste real. Testes de logica usam adaptador e transporte simulados.
