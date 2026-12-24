# Guia de teste e release — FS-33, FS-49, FS-50, FS-54, FS-55, FS-60, FS-61
## Pré-requisitos
APK preview instalado e API HTTPS staging com banco descartável. Conta Expo/EAS vinculada, ID com.brenopiropo.readingapp confirmado, assinatura fora do Git. Credenciais sintéticas únicas por execução, nunca conta real. Maestro CLI e ADB disponíveis. Sem dispositivo conectado, nenhum roteiro pode ser considerado executado.
- npm ci; npm run typecheck; npm test; npm run export:android (export não é APK).
- Configurar EXPO_PUBLIC_API_URL em cada ambiente EAS (staging/production distintos); EXPO_PUBLIC_SUPPORT_EMAIL após aprovação. EAS preview gera APK, production gera AAB. npx eas-cli build --platform android --profile preview; depois de validar, production.
- Rodar maestro test -e EMAIL=<fixture> -e PASSWORD=<fixture> .maestro/auth-profile.yaml; .maestro/reading-core.yaml com RUN_ID único; .maestro/account-isolation.yaml com EMAIL_B/PASSWORD_B. Não armazenar valores nos logs públicos. Os seletores são preparados, ainda precisam ser conferidos no APK.
- Rodar manualmente catálogo Hobbit/1984, ausência de capa, modo avião: criar sessão e insight, matar app, reabrir offline, confirmar fila pendente, recuperar rede, verificar exatamente uma sessão/insight e atualização automática da estante/XP/detalhes. Verificar troca de conta, logout, API lenta/sem resposta e rejeição permanente. Não liberar conteúdo social público, guard bloqueia também via API.

## Matriz de QA
| Caso | Critério | Evidência local |
|---|---|---|
| Login/logout + troca de conta | nenhum dado de outra conta | roteiro Maestro, execução pendente |
| Criação/edição/exclusão de livro | estante consistente | roteiro Maestro, execução pendente |
| Sessão e insight + offline | reenvio único e telas atualizadas | regressão unitária + roteiro manual |
| Resenha privada | sem publicação pública | roteiro Maestro + contrato API |
| Catálogo e capas | resultado corresponde à obra; fallback | testes simulados; catálogo real pendente |
| Datas | UTC/SP; virada dia/mês, edição/exclusão | contrato MySQL + teste visual pendente |
| TalkBack | foco lógico, nome e ação inteligíveis | revisão estática; execução pendente |
| Fontes 100/130/200% | sem cortes de ações; rolagem e teclado | configurações compactas, teste pendente |
| Contraste | texto normal >=4,5:1; componentes >=3:1 | teste de tokens; inspeção real pendente |
| Tela pequena/grande | 360dp e maior, orientação portrait declarada | teste pendente |
| Retomada/kill/restart | sem perda de registros; cache isolado | roteiro/validação manual pendente |
| Estabilidade 30 min | zero crash/ANR; logcat e meminfo | pendente |
| Abertura fria | p95 <=3s em aparelho de referência (proposta) | pendente |

Usar dois perfis Android, incluindo aparelho físico. Registrar modelo, versão Android, build/versionCode, commit, rede, fonte, TalkBack, evidências por caso e defeitos. Testar teclado em formulários; verifique modal, splash e retornos sem flash branco. Não confundir Expo Go/bundle com binário assinado. Execute 20 aberturas frias com adb shell am start -W, registre TotalTime e p95; capture logcat sem informações pessoais, dumpsys meminfo e ANR. Não aceitar falha crítica ou perda de dados.

## Play Console
Subir AAB na trilha fechada aplicável só após QA, confirmar ficha, classificação, privacidade, formulário Data Safety e exclusão da conta, permissões e suporte. Testadores autorizados, feedback e lista de regressão. Aprovação de release pelo responsável, não assumir aceite da loja.
