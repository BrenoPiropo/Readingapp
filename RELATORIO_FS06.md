# FS-06 — Mobile

- A tela Nova Sessão envia Idempotency-Key, reutiliza a chave e o payload em uma tentativa com os mesmos dados enquanto aberta, bloqueia envios simultâneos e só confirma/navega após sucesso HTTP.
- A ofensiva é calculada exclusivamente de sessões persistidas (datas distintas, sequência atual e maior sequência). Removido o incremento local anterior ao POST.
- Home, widget, total de páginas e detalhes usam indicadores consistentes com o backend. O widget compartilha o snapshot da Home.
- Executar npm run test:fs06 após npm ci. Os três testes de contrato FS-06 e quatro FS-02 passaram em Node com mocks. Expo/typecheck completo/emulador ainda precisam ser validados.
- Requer backend FS-06 (11 migrações). A comparação de datas usa UTC até a FS-07. Uma nova tela/reinício não restaura a chave de uma solicitação pendente (FS-26).
