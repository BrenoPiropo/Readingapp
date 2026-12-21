import React, { useState } from "react";
import { Linking, Text, View } from "react-native";
import {DateField} from '@/components/DateField';
import {usePalette} from '@/src/theme/AppThemeProvider';
import {displayCivilDate} from '@/src/services/readingRules';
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
  const palette=usePalette(),[showCreate,setShowCreate]=useState(false);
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
      setShowCreate(false);
    }
  }
  return (
    <ClubCard title="Reuniões">
      {club.meetings.length ? (
        club.meetings.map((m) => (
          <View key={m.id} style={{ gap: 9,padding:12,borderRadius:12,backgroundColor:palette.background }}>
            <Text style={{color:palette.text,fontSize:16,fontWeight:'700'}}>{m.title}</Text><ClubText>{validCivilDate(m.scheduledDate)?displayCivilDate(m.scheduledDate):m.scheduledDate} · {m.scheduledTime}</ClubText><ClubText>{m.timeZone??'Horário do clube'}</ClubText>
            {httpsUrl(m.meetingUrl) && (
              <ClubAction
                variant="secondary" icon="open-outline" label="Abrir link da reunião"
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
          <ClubAction variant="secondary" icon={showCreate?'close':'add-circle-outline'} label={showCreate?'Fechar formulário':'Novo encontro'} disabled={busy} onPress={()=>setShowCreate(v=>!v)}/>
          {showCreate&&<>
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
          <DateField label="Data do encontro" value={date} onChange={setDate} disabled={busy}/>
          <ClubField
            label="Horário (HH:mm)"
            value={time}
            onChangeText={setTime}
            maxLength={5}
          /></>}
          <ClubAction
            variant="primary" icon="calendar-outline" label="Marcar reunião"
            disabled={busy}
            onPress={() => void create()}
          />
        </>
      )}
      <ClubError message={error} />
    </ClubCard>
  );
}
