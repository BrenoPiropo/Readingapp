import React, { useState } from "react";
import { Text, View } from "react-native";
import {DateField} from '@/components/DateField';
import {ProgressBar} from '@/components/ui';
import {displayCivilDate} from '@/src/services/readingRules';
import {usePalette} from '@/src/theme/AppThemeProvider';
import {ReaderAvatar} from './ClubIdentity';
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
  const palette=usePalette(),[showCreate,setShowCreate]=useState(false);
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
      setShowCreate(false);
    }
  }
  return (
    <ClubCard title="Metas de leitura">
      {club.goals.length ? (
        club.goals.map((g) => (
          <View key={g.id} style={{ gap: 9,padding:13,borderRadius:12,backgroundColor:palette.background }}>
            <Text style={{color:palette.text,fontSize:16,fontWeight:'700'}}>{g.description}</Text><ClubText>Até {validCivilDate(g.deadline)?displayCivilDate(g.deadline):g.deadline}</ClubText><ProgressBar label="Participantes que concluíram" value={club.members.length?100*g.completedUserIds.length/club.members.length:0}/><ClubText>{g.completedUserIds.length}/{club.members.length} participantes concluíram</ClubText>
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
          <ClubAction variant="secondary" icon={showCreate?'close':'add-circle-outline'} label={showCreate?'Fechar formulário':'Nova meta'} disabled={busy} onPress={()=>setShowCreate(v=>!v)}/>
          {showCreate&&<>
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
          <DateField label="Início" value={start} onChange={setStart} disabled={busy}/>
          <DateField label="Fim" value={end} onChange={setEnd} disabled={busy}/>
          <ClubError message={error} />
          <ClubAction
            variant="primary" icon="flag-outline" label="Criar meta"
            disabled={busy}
            onPress={() => void create()}
          /></>}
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
  const palette=usePalette(),[removing,setRemoving]=useState<string|null>(null);
  async function remove(id:string){if(await run(()=>api.delete('/clubs/'+club.id+'/members/'+id)))setRemoving(null);}
  return (
    <>
      <ClubCard title="Membros">
        {club.members.map((m) => (
          <View key={m.id} style={{ gap: 10,padding:12,borderRadius:12,backgroundColor:palette.background }}>
            <View style={{flexDirection:'row',alignItems:'center',gap:10}}><ReaderAvatar name={m.user?.name??'Leitor'}/><View style={{flex:1,minWidth:0}}><Text style={{fontWeight:'700',color:palette.text}}>{m.user?.name??'Leitor'}{m.userId===userId?' · Você':''}</Text><ClubText>{m.role==='LEADER'?'Líder':'Membro'}</ClubText></View></View>
            {leader && m.role === "MEMBER" && (
              removing===m.id?<><Text style={{color:palette.danger,fontWeight:'600'}}>Este membro perderá acesso ao clube.</Text><ClubAction variant="danger" label="Confirmar remoção" disabled={busy} onPress={()=>void remove(m.id)}/><ClubAction variant="ghost" label="Cancelar" disabled={busy} onPress={()=>setRemoving(null)}/></>:<ClubAction
                variant="danger" icon="person-remove-outline" label="Remover membro"
                danger
                disabled={busy}
                onPress={() => setRemoving(m.id)}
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
            variant="secondary" icon="key-outline" label="Gerar novo código"
            disabled={busy}
            onPress={() =>
              void run(() => api.post("/clubs/" + club.id + "/invite/rotate"))
            }
          />
          <ClubAction
            variant="danger" icon="ban-outline" label="Revogar código"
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
