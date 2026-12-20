import React, { useState } from "react";
import { Alert, View } from "react-native";
import api from "@/src/services/api";
import { ClubDetail, validCivilDate, wholeNumber } from "../clubContracts";
import { ClubAction, ClubCard, ClubError, ClubField, ClubText } from "./ClubUI";
type Run = (action: () => Promise<unknown>) => Promise<boolean>;
export function ClubGoalsPanel({
  club,
  leader,
  busy,
  run,
  userId,
}: {
  club: ClubDetail;
  leader: boolean;
  busy: boolean;
  run: Run;
  userId: number;
}) {
  const [description, setDescription] = useState(""),
    [amount, setAmount] = useState(""),
    [start, setStart] = useState(""),
    [end, setEnd] = useState(""),
    [error, setError] = useState<string | null>(null);
  async function create() {
    const n = wholeNumber(amount, 1, 2147483647);
    if (
      n === null ||
      !validCivilDate(start) ||
      !validCivilDate(end) ||
      start > end ||
      !description.trim()
    ) {
      setError("Informe descrição, páginas e datas válidas (AAAA-MM-DD).");
      return;
    }
    setError(null);
    if (
      await run(() =>
        api.post("/clubs/" + club.id + "/goals", {
          type: "pages",
          amount: n,
          startDate: start,
          endDate: end,
          description: description.trim(),
        }),
      )
    ) {
      setDescription("");
      setAmount("");
    }
  }
  return (
    <ClubCard title="Metas de leitura">
      {club.goals.length ? (
        club.goals.map((g) => (
          <View key={g.id} style={{ gap: 8 }}>
            <ClubText>
              {g.description} · até {g.deadline} · {g.completedUserIds.length}/
              {club.members.length} concluíram
            </ClubText>
            <ClubAction
              label={
                g.completedUserIds.includes(userId)
                  ? "Concluída"
                  : "Marcar como concluída"
              }
              disabled={busy || g.completedUserIds.includes(userId)}
              onPress={() =>
                void run(() =>
                  api.post(
                    "/clubs/" + club.id + "/goals/" + g.id + "/complete",
                  ),
                )
              }
            />
          </View>
        ))
      ) : (
        <ClubText>Nenhuma meta definida.</ClubText>
      )}
      {leader && club.currentReading && (
        <>
          <ClubField
            label="Descrição da meta"
            value={description}
            onChangeText={setDescription}
            maxLength={200}
          />
          <ClubField
            label="Quantidade de páginas"
            value={amount}
            onChangeText={setAmount}
            keyboardType="number-pad"
          />
          <ClubField
            label="Início (AAAA-MM-DD)"
            value={start}
            onChangeText={setStart}
            maxLength={10}
          />
          <ClubField
            label="Fim (AAAA-MM-DD)"
            value={end}
            onChangeText={setEnd}
            maxLength={10}
          />
          <ClubError message={error} />
          <ClubAction
            label="Criar meta"
            disabled={busy}
            onPress={() => void create()}
          />
        </>
      )}
    </ClubCard>
  );
}
export function ClubManagementPanel({
  club,
  leader,
  busy,
  run,
  userId,
}: {
  club: ClubDetail;
  leader: boolean;
  busy: boolean;
  run: Run;
  userId: number;
}) {
  function remove(id: string, name: string) {
    Alert.alert("Remover membro?", name + " perderá acesso ao clube.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: () =>
          void run(() => api.delete("/clubs/" + club.id + "/members/" + id)),
      },
    ]);
  }
  return (
    <>
      <ClubCard title="Membros">
        {club.members.map((m) => (
          <View key={m.id} style={{ gap: 8 }}>
            <ClubText>
              {m.user?.name ?? "Leitor"} ·{" "}
              {m.role === "LEADER" ? "Líder" : "Membro"}
              {m.userId === userId ? " · Você" : ""}
            </ClubText>
            {leader && m.role === "MEMBER" && (
              <ClubAction
                label="Remover membro"
                danger
                disabled={busy}
                onPress={() => remove(m.id, m.user?.name ?? "Este membro")}
              />
            )}
          </View>
        ))}
      </ClubCard>
      {leader && club.visibility === "PRIVATE" && (
        <ClubCard title="Convite privado">
          <ClubText>{club.inviteCode ?? "Nenhum código ativo."}</ClubText>
          {club.inviteExpiresAt && (
            <ClubText>
              Expira em {new Date(club.inviteExpiresAt).toLocaleString("pt-BR")}
            </ClubText>
          )}
          <ClubAction
            label="Gerar novo código"
            disabled={busy}
            onPress={() =>
              void run(() => api.post("/clubs/" + club.id + "/invite/rotate"))
            }
          />
          <ClubAction
            label="Revogar código"
            danger
            disabled={busy || !club.inviteCode}
            onPress={() =>
              void run(() => api.delete("/clubs/" + club.id + "/invite"))
            }
          />
        </ClubCard>
      )}
    </>
  );
}
