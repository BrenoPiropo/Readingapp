import React, { useState, useRef } from "react";
import { FlatList, Text, View, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, Href } from "expo-router";
import { useCursorPage } from "@/src/services/useCursorPage";
import api from "@/src/services/api";
import { requestError } from "@/src/services/latestRequest";
import {
  ClubDraft,
  ClubSummary,
  validInvite,
  validateClubDraft,
} from "@/src/features/social/clubContracts";
import {
  ClubAction,
  ClubCard,
  ClubField,
  ClubText,
  ClubError,
  ClubLoading,
  styles,
} from "@/src/features/social/components/ClubUI";
const initial: ClubDraft = {
  name: "",
  genre: "",
  description: "",
  visibility: "PUBLIC",
  readingPeriod: "MONTHLY",
};
export default function Clubs() {
  const router = useRouter(),
    [mine, setMine] = useState(false),
    [form, setForm] = useState(false),
    [draft, setDraft] = useState(initial),
    [code, setCode] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null);
  const lock = useRef(false),
    page = useCursorPage<ClubSummary>(
      mine ? "/clubs/mine/page" : "/clubs/page",
    );
  const open = (id: string) =>
    router.push(("/club/" + encodeURIComponent(id)) as Href);
  async function action(run: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      await run();
      page.refresh();
    } catch (e) {
      setError(requestError(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function create() {
    if (!validateClubDraft(draft)) {
      setError("Confira nome (3+), gênero (2+) e descrição (10+ caracteres).");
      return;
    }
    void action(async () => {
      const { data } = await api.post<ClubSummary>("/clubs", {
        ...draft,
        name: draft.name.trim(),
        genre: draft.genre.trim(),
        description: draft.description.trim(),
      });
      setForm(false);
      setDraft(initial);
      setMine(true);
      open(data.id);
    });
  }
  function joinPrivate() {
    if (!validInvite(code)) {
      setError("Informe o código de 12 caracteres.");
      return;
    }
    void action(async () => {
      const { data } = await api.post<{ clubId: string }>(
        "/clubs/join-private",
        { inviteCode: code.trim().toUpperCase() },
      );
      setCode("");
      setMine(true);
      open(data.clubId);
    });
  }
  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={page.items}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        refreshing={page.loading}
        onRefresh={page.refresh}
        ListHeaderComponent={
          <View style={{ gap: 14 }}>
            <ClubAction label="Voltar" onPress={() => router.back()} />
            <Text style={styles.heading}>Clubes de leitura</Text>
            <View style={styles.row}>
              <ClubAction
                label={mine ? "Explorar" : "✓ Explorar"}
                onPress={() => {
                  setMine(false);
                  setError(null);
                }}
              />
              <ClubAction
                label={mine ? "✓ Meus clubes" : "Meus clubes"}
                onPress={() => {
                  setMine(true);
                  setError(null);
                }}
              />
            </View>
            <ClubAction
              label={form ? "Fechar cadastro" : "Criar clube"}
              onPress={() => setForm(!form)}
            />
            {form && (
              <ClubCard title="Novo clube">
                <ClubField
                  label="Nome"
                  value={draft.name}
                  maxLength={150}
                  onChangeText={(name) => setDraft((d) => ({ ...d, name }))}
                />
                <ClubField
                  label="Gênero"
                  value={draft.genre}
                  maxLength={80}
                  onChangeText={(genre) => setDraft((d) => ({ ...d, genre }))}
                />
                <ClubField
                  label="Descrição"
                  multiline
                  value={draft.description}
                  maxLength={5000}
                  onChangeText={(description) =>
                    setDraft((d) => ({ ...d, description }))
                  }
                />
                <ClubAction
                  label={
                    "Visibilidade: " +
                    (draft.visibility === "PUBLIC" ? "Público" : "Privado")
                  }
                  onPress={() =>
                    setDraft((d) => ({
                      ...d,
                      visibility:
                        d.visibility === "PUBLIC" ? "PRIVATE" : "PUBLIC",
                    }))
                  }
                />
                <ClubAction
                  label={
                    "Período: " +
                    (draft.readingPeriod === "MONTHLY" ? "Mensal" : "Semanal")
                  }
                  onPress={() =>
                    setDraft((d) => ({
                      ...d,
                      readingPeriod:
                        d.readingPeriod === "MONTHLY" ? "WEEKLY" : "MONTHLY",
                    }))
                  }
                />
                <ClubAction
                  label="Salvar clube"
                  onPress={create}
                  disabled={busy}
                />
              </ClubCard>
            )}
            <ClubCard title="Entrar com convite">
              <ClubField
                label="Código do clube privado"
                value={code}
                onChangeText={setCode}
                autoCapitalize="characters"
                maxLength={12}
              />
              <ClubAction
                label="Entrar"
                onPress={joinPrivate}
                disabled={busy}
              />
            </ClubCard>
            <ClubError message={error ?? page.error} />
          </View>
        }
        ListEmptyComponent={
          page.loading ? (
            <ClubLoading />
          ) : (
            <ClubText>
              {mine
                ? "Você ainda não participa de clubes."
                : "Nenhum clube público encontrado."}
            </ClubText>
          )
        }
        renderItem={({ item }) => (
          <ClubCard title={item.name}>
            <ClubText>
              {item.genre} · {item.memberCount} membros ·{" "}
              {item.visibility === "PRIVATE" ? "Privado" : "Público"}
            </ClubText>
            {item.description && <ClubText>{item.description}</ClubText>}
            {mine ? (
              <ClubAction label="Abrir clube" onPress={() => open(item.id)} />
            ) : (
              <>
                <ClubAction
                  label="Participar"
                  disabled={busy}
                  onPress={() =>
                    void action(async () => {
                      await api.post("/clubs/" + item.id + "/join");
                      setMine(true);
                      open(item.id);
                    })
                  }
                />
                <ClubAction
                  label="Já participo — abrir"
                  onPress={() => open(item.id)}
                />
              </>
            )}
          </ClubCard>
        )}
        ListFooterComponent={
          page.cursor ? (
            <ClubAction
              label="Carregar mais"
              disabled={page.loading}
              onPress={page.more}
            />
          ) : null
        }
      />
    </SafeAreaView>
  );
}
