import React, { useState } from "react";
import { Share, Text, View } from "react-native";
import {DateField} from '@/components/DateField';
import {ProgressBar} from '@/components/ui';
import {civilToday,displayCivilDate} from '@/src/services/readingRules';
import {usePalette} from '@/src/theme/AppThemeProvider';
import {ReaderAvatar,ReaderLink} from './ClubIdentity';
import api from "@/src/services/api";
import { ClubDetail, goalDeadline, goalUnits, validCivilDate, wholeNumber } from "../clubContracts";
import { ClubAction, ClubCard, ClubError, ClubField, ClubText,ClubSegment } from "./ClubUI";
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
  const [type,setType]=useState<keyof typeof goalUnits>('pages');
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
      start > end
    ) {
      setError("Informe uma quantidade positiva e um período válido.");
      return;
    }
    setError(null);
    if (
      await run(() =>
        api.post("/clubs/" + club.id + "/goals", {
          type,
          amount: n,
          startDate: start,
          endDate: end,
          description: description.trim()||`${n} ${goalUnits[type]}`,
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
            <Text style={{color:palette.text,fontSize:16,fontWeight:'700'}}>{g.description}</Text>{g.goalType&&g.amount!=null&&<ClubText>{g.amount} {goalUnits[g.goalType]}</ClubText>}<ClubText>{g.startDate&&validCivilDate(g.startDate)?`${displayCivilDate(g.startDate)} a `:'Até '}{validCivilDate(g.deadline)?displayCivilDate(g.deadline):g.deadline}</ClubText><ProgressBar label="Participantes que concluíram" value={club.members.length?100*g.completedUserIds.length/club.members.length:0}/><ClubText>{g.completedUserIds.length}/{club.members.length} participantes concluíram</ClubText>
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
      {leader && (
        <>
          <ClubAction variant="secondary" icon={showCreate?'close':'add-circle-outline'} label={showCreate?'Fechar formulário':'Nova meta'} disabled={busy} onPress={()=>{if(!showCreate){const today=civilToday();setStart(today);setEnd(goalDeadline(today,club.readingPeriod));setError(null);}setShowCreate(v=>!v);}}/>
          {showCreate&&<>
          <ClubField
            label="Descrição da meta (opcional)"
            value={description}
            onChangeText={setDescription}
            maxLength={200}
          />
          <ClubSegment label="Tipo de meta" value={type} options={[{value:'pages',label:'Páginas'},{value:'chapters',label:'Capítulos'},{value:'minutes',label:'Minutos'}]} onChange={setType} disabled={busy}/>
          <ClubField
            label={`Quantidade de ${goalUnits[type]}`}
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
  const palette=usePalette(),[removing,setRemoving]=useState<string|null>(null),[promoting,setPromoting]=useState<string|null>(null),[shareError,setShareError]=useState<string|null>(null);
  async function remove(id:string){if(await run(()=>api.delete('/clubs/'+club.id+'/members/'+id)))setRemoving(null);}
  async function promote(id:string){if(await run(()=>api.post('/clubs/'+club.id+'/members/'+id+'/promote')))setPromoting(null);}
  async function shareInvite(){if(!club.inviteCode)return;try{await Share.share({message:`Entre no clube ${club.name} no Lethe! Código de convite: ${club.inviteCode}`});setShareError(null);}catch{setShareError('Não foi possível compartilhar. Selecione o código para copiá-lo.');}}
  return (
    <>
      {leader && <ClubCard title="Chave de convite">
        <ClubText>Compartilhe a chave com quem você quer convidar. Ela vale por 24 horas e pode ser renovada ou revogada.</ClubText>
        <Text selectable style={{fontSize:22,fontWeight:'700',letterSpacing:1.5,color:palette.accent}}>{club.inviteCode??'Nenhuma chave ativa'}</Text>
        {club.inviteCode&&club.inviteExpiresAt&&<ClubText>Expira em {new Date(club.inviteExpiresAt).toLocaleString('pt-BR')}</ClubText>}
        <ClubAction variant="primary" icon="key-outline" label={club.inviteCode?'Gerar nova chave':'Gerar chave de convite'} disabled={busy} onPress={()=>void run(()=>api.post('/clubs/'+club.id+'/invite/rotate'))}/>
        {!!club.inviteCode&&<><ClubAction variant="secondary" icon="share-social-outline" label="Compartilhar chave" disabled={busy} onPress={()=>void shareInvite()}/><ClubAction variant="danger" icon="ban-outline" label="Revogar chave" disabled={busy} onPress={()=>void run(()=>api.delete('/clubs/'+club.id+'/invite'))}/></>}
        <ClubError message={shareError}/>
      </ClubCard>}
      <ClubCard title="Membros">
        {club.members.map((m) => (
          <View key={m.id} style={{ gap: 10,padding:12,borderRadius:12,backgroundColor:palette.background }}>
            <ReaderLink id={m.userId} name={m.user?.name??'Leitor'} style={{flexDirection:'row',alignItems:'center',gap:10}}><ReaderAvatar name={m.user?.name??'Leitor'} url={m.user?.avatarUrl}/><View style={{flex:1,minWidth:0}}><Text style={{fontWeight:'700',color:palette.text}}>{m.user?.name??'Leitor'}{m.userId===userId?' · Você':''}</Text><ClubText>{m.role==='LEADER'?'Líder':'Membro'}</ClubText></View></ReaderLink>
            {leader && m.role === "MEMBER" && (
              removing===m.id?<><Text style={{color:palette.danger,fontWeight:'600'}}>Este membro perderá acesso ao clube.</Text><ClubAction variant="danger" label="Confirmar remoção" disabled={busy} onPress={()=>void remove(m.id)}/><ClubAction variant="ghost" label="Cancelar" disabled={busy} onPress={()=>setRemoving(null)}/></>:promoting===m.id?<><ClubText>Este membro terá os mesmos poderes de administração que você. Você continuará líder.</ClubText><ClubAction variant="primary" label="Confirmar promoção" disabled={busy} onPress={()=>void promote(m.id)}/><ClubAction variant="ghost" label="Cancelar" disabled={busy} onPress={()=>setPromoting(null)}/></>:<><ClubAction variant="secondary" icon="shield-checkmark-outline" label="Promover a líder" disabled={busy} onPress={()=>{setRemoving(null);setPromoting(m.id);}}/><ClubAction
                variant="danger" icon="person-remove-outline" label="Remover membro"
                danger
                disabled={busy}
                onPress={() => {setPromoting(null);setRemoving(m.id);}}
              /></>
            )}
          </View>
        ))}
      </ClubCard>
    </>
  );
}
