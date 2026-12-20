import React, { useState } from "react";
import { Linking, View } from "react-native";
import api from "@/src/services/api";
import { ClubDetail, validCivilDate } from "../clubContracts";
import { ClubAction, ClubCard, ClubField, ClubError, ClubText } from "./ClubUI";
type Run = (action: () => Promise<unknown>) => Promise<boolean>;
function httpsUrl(raw: string) {
  try {
    const url = new URL(raw);
    return (
      url.protocol === "https:" &&
      !!url.hostname &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}
export function ClubMeetingsPanel({
  club,
  leader,
  busy,
  run,
}: {
  club: ClubDetail;
  leader: boolean;
  busy: boolean;
  run: Run;
}) {
  const [title, setTitle] = useState(""),
    [url, setUrl] = useState(""),
    [date, setDate] = useState(""),
    [time, setTime] = useState(""),
    [error, setError] = useState<string | null>(null);
  async function create() {
    if (
      title.trim().length < 3 ||
      !httpsUrl(url.trim()) ||
      !validCivilDate(date) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
    ) {
      setError("Informe título, link HTTPS, data e horário válidos.");
      return;
    }
    setError(null);
    if (
      await run(() =>
        api.post("/clubs/" + club.id + "/meetings", {
          title: title.trim(),
          meetingUrl: url.trim(),
          date,
          time,
          timeZone:
            Intl.DateTimeFormat().resolvedOptions().timeZone ||
            "America/Sao_Paulo",
        }),
      )
    ) {
      setTitle("");
      setUrl("");
      setDate("");
      setTime("");
    }
  }
  return (
    <ClubCard title="Reuniões">
      {club.meetings.length ? (
        club.meetings.map((m) => (
          <View key={m.id} style={{ gap: 6 }}>
            <ClubText>
              {m.title} · {m.scheduledDate} {m.scheduledTime} (
              {m.timeZone ?? "horário do clube"})
            </ClubText>
            {httpsUrl(m.meetingUrl) && (
              <ClubAction
                label="Abrir link da reunião"
                onPress={() =>
                  void Linking.openURL(m.meetingUrl).catch(() =>
                    setError("Não foi possível abrir o link."),
                  )
                }
              />
            )}
          </View>
        ))
      ) : (
        <ClubText>Nenhuma reunião marcada.</ClubText>
      )}
      {leader && (
        <>
          <ClubField
            label="Título da reunião"
            value={title}
            onChangeText={setTitle}
            maxLength={150}
          />
          <ClubField
            label="Link HTTPS"
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            maxLength={255}
          />
          <ClubField
            label="Data (AAAA-MM-DD)"
            value={date}
            onChangeText={setDate}
            maxLength={10}
          />
          <ClubField
            label="Horário (HH:mm)"
            value={time}
            onChangeText={setTime}
            maxLength={5}
          />
          <ClubAction
            label="Marcar reunião"
            disabled={busy}
            onPress={() => void create()}
          />
        </>
      )}
      <ClubError message={error} />
    </ClubCard>
  );
}
