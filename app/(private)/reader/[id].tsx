import React,{useCallback,useState} from 'react';
import {View,Text,FlatList,Alert} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {Header,Card,Button,Notice,Skeleton,ProgressBar,useUI,useBody} from '@/components/ui';
import {BookCover} from '@/components/BookCover';
import {ReaderAvatar} from '@/src/features/social/components/ClubIdentity';
import {ClubSegment} from '@/src/features/social/components/ClubUI';
import {ReaderProfile,ReaderBook,ShelfFilter,shelfFilters,goalLabels} from '@/src/features/social/readerProfile';
import {useFocusedReading} from '@/src/services/useFocusedReading';
import {useCursorPage} from '@/src/services/useCursorPage';
import {backOrReplace} from '@/src/services/navigation';
import {useSession} from '@/src/auth/SessionProvider';
import api from '@/src/services/api';
import {requestError} from '@/src/services/latestRequest';
import {reportReader} from '@/src/features/social/reportReader';

function Reader({id}:{id:number}){
 const router=useRouter(),ui=useUI(),body=useBody(),{user}=useSession();
 const load=useCallback(async(signal:AbortSignal)=>(await api.get<ReaderProfile>(`/users/${id}/profile`,{signal})).data,[id]);
 const result=useFocusedReading(load,0),profile=result.error?undefined:result.data;
 const [filter,setFilter]=useState<ShelfFilter>('finished');
 const [busy,setBusy]=useState(false);
 const shared=!!profile&&(profile.publicProfile||user?.id===id);
 const shelf=useCursorPage<ReaderBook>(`/users/${id}/profile/books?status=${filter}`,shared);
 function block(){Alert.alert('Bloquear leitor?','O perfil, ranking e mensagens desse leitor deixarão de aparecer para você. Você pode desfazer nas configurações.',[{text:'Cancelar',style:'cancel'},{text:'Bloquear',style:'destructive',onPress:async()=>{setBusy(true);try{await api.post(`/users/${id}/block`);backOrReplace(router,'/leaderboard');}catch(e){Alert.alert('Não foi possível bloquear',requestError(e));}finally{setBusy(false);}}}]);}
 return <SafeAreaView style={ui.screen}><FlatList data={shared&&!shelf.error?shelf.items:[]} keyExtractor={b=>String(b.id)} contentContainerStyle={body} refreshing={result.loading&&!!profile} onRefresh={()=>{result.refresh();if(shared)shelf.refresh();}}
 ListHeaderComponent={<View style={{gap:14}}><Header title="Perfil do leitor" onBack={()=>backOrReplace(router,'/leaderboard')}/>
 {result.error?<><Notice error text={result.error}/><Button label="Tentar novamente" onPress={result.refresh}/></>:!profile?<Skeleton rows={3}/>:<>
 <Card><View style={{alignItems:'center',gap:10}}><ReaderAvatar name={profile.name} url={profile.avatarUrl} size={88}/><Text style={[ui.text,{fontWeight:'700',fontSize:22,textAlign:'center'}]}>{profile.name}</Text>{!!profile.bio&&<Text style={[ui.text,{textAlign:'center'}]}>{profile.bio}</Text>}</View></Card>
 {user?.id!==id&&<Card><Button label="Denunciar perfil" variant="secondary" onPress={()=>reportReader(id)}/><Button label="Bloquear leitor" variant="ghost" disabled={busy} onPress={block}/></Card>}
 {shared?<><Card><Text style={[ui.text,{fontWeight:'700',fontSize:18}]}>Metas de leitura</Text>{profile.goals?.filter(g=>g.target!==null).map(g=><View key={g.period} style={{gap:6}}><Text style={ui.text}>{goalLabels[g.period]} · {g.pagesRead}/{g.target} páginas</Text><ProgressBar value={g.target?100*g.pagesRead/g.target:0} label={goalLabels[g.period]}/></View>)}{profile.totalXp!==null&&<Text style={ui.muted}>{profile.totalXp.toLocaleString('pt-BR')} XP · {profile.currentStreak??0} dias de sequência · Recorde: {profile.longestStreak??0}</Text>}</Card><Text style={[ui.text,{fontWeight:'700',fontSize:19}]}>Estante</Text><ClubSegment label="Status da leitura" value={filter} options={shelfFilters} onChange={setFilter}/>{shelf.error&&<><Notice error text={shelf.error}/><Button label="Tentar novamente" onPress={shelf.refresh}/></>}</>:<Card><Text style={[ui.text,{fontWeight:'700'}]}>Leituras privadas</Text><Text style={ui.muted}>Este leitor não compartilha a estante, metas ou XP.</Text></Card>}
 </>}</View>}
 ListEmptyComponent={shared?(shelf.loading?<Skeleton rows={2}/>:!shelf.error?<Card><Text style={ui.muted}>Nenhum livro nesta categoria.</Text></Card>:null):null}
 renderItem={({item})=><Card><View style={{flexDirection:'row',alignItems:'center',gap:12}}><BookCover book={item} size="S" style={{width:48,height:70,borderRadius:6}}/><View style={{flex:1,gap:4}}><Text style={[ui.text,{fontWeight:'700'}]}>{item.title}</Text><Text style={ui.muted}>{item.author}</Text>{item.status==='paused'&&<Text style={ui.muted}>Pausado</Text>}</View></View></Card>}
 ListFooterComponent={shared&&shelf.cursor?<Button label="Carregar mais" variant="secondary" busy={shelf.loading} onPress={shelf.more}/>:null}/></SafeAreaView>;
}
export default function ReaderScreen(){const {id}=useLocalSearchParams<{id:string}>(),router=useRouter(),ui=useUI();const n=Number(id);return Number.isSafeInteger(n)&&n>0?<Reader key={n} id={n}/>:<SafeAreaView style={ui.screen}><Header title="Leitor não encontrado" onBack={()=>backOrReplace(router,'/leaderboard')}/></SafeAreaView>;}
