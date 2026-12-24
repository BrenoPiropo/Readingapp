import React, { useState, useRef } from "react";
import { Text, View } from "react-native";
import { BookCover } from '@/components/BookCover';
import {ProgressBar} from '@/components/ui';
import {usePalette} from '@/src/theme/AppThemeProvider';
import {ReaderAvatar,ReaderLink} from './ClubIdentity';
import { ClubDetail, wholeNumber } from "../clubContracts";
import { ClubAction, ClubCard, ClubField, ClubText, ClubError } from "./ClubUI";
import api from "@/src/services/api";
import { commandKey } from "@/src/offline/queue";
import { ClubBookSearch } from './ClubBookSearch';
import { clubBookPayload, clubDraftFromCatalog, emptyClubBookDraft } from '../clubBookDraft';
import type { BookSearchResult } from '@/src/services/bookSearchApi';
type Run = (action: () => Promise<unknown>) => Promise<boolean>;
export function ClubReadingPanel({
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
  const palette=usePalette();
  const [showProgress,setShowProgress]=useState(false),[showBook,setShowBook]=useState(false);
  const [bookMode,setBookMode]=useState<'search'|'manual'|'catalog'>('search');
  const [choice,setChoice]=useState<BookSearchResult|null>(null);
  const [draft,setDraft]=useState(emptyClubBookDraft);
  const [page, setPage] = useState(""),
    [progressError, setProgressError] = useState<string | null>(null),
    [bookError,setBookError] = useState<string | null>(null);
  const keyRef = useRef<{ body: string; key: string } | null>(null);
  const book = club.currentReading,
    rank = club.ranking ?? [];
  const own=rank.find(r=>r.userId===userId),currentPage=own?.currentPage??0,percent=book&&book.totalPages>0?Math.min(100,Math.max(0,100*currentPage/book.totalPages)):0;
  function resetBookForm() {
    setDraft(emptyClubBookDraft()); setChoice(null); setBookMode('search'); setBookError(null);
  }
  function selectCatalogBook(item: BookSearchResult) {
    setDraft(clubDraftFromCatalog(item)); setChoice(item); setBookMode('catalog'); setBookError(null);
  }
  async function progress() {
    const n = wholeNumber(page, 0, book?.totalPages ?? 0);
    if (!book || n === null) {
      setProgressError("Informe uma página válida.");
      return;
    }
    setProgressError(null);
    if (
      await run(() =>
        api.patch("/clubs/" + club.id + "/progress", { currentPage: n }),
      )
    )
      {setPage("");setShowProgress(false);}
  }
  async function addBook() {
    let payload: ReturnType<typeof clubBookPayload>;
    try { payload=clubBookPayload(draft); }
    catch (error) { setBookError(error instanceof Error ? error.message : 'Confira os dados do livro.'); return; }
    setBookError(null);
    const body = JSON.stringify(payload);
    if (keyRef.current?.body !== body)
      keyRef.current = { body, key: commandKey() };
    const key = keyRef.current!.key;
    if (
      await run(() =>
        api.post("/clubs/" + club.id + "/books", payload, {
          headers: { "Idempotency-Key": key },
        }),
      )
    ) {
      keyRef.current = null;
      resetBookForm();
      setShowBook(false);
    }
  }
  return (
    <>
      <ClubCard title="Leitura atual">
        {book ? (
          <>
            <View style={{flexDirection:'row',gap:14,alignItems:'center'}}><BookCover book={{...book,author:book.author??undefined}} style={{width:90,height:130,borderRadius:10}}/><View style={{flex:1,minWidth:0,gap:6}}><Text style={{color:palette.text,fontSize:19,fontWeight:'700'}}>{book.title}</Text><ClubText>{book.author??'Autor não informado'}</ClubText><ClubText>{book.totalPages} páginas</ClubText></View></View>
            <View style={{gap:8,padding:14,borderRadius:12,backgroundColor:palette.background}}><View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:8}}><ClubText>Seu progresso</ClubText><Text style={{color:palette.accent,fontSize:18,fontWeight:'700'}}>{Math.floor(percent)}%</Text></View><ProgressBar value={percent}/><ClubText>{currentPage} de {book.totalPages} páginas</ClubText></View>
            <ClubAction variant={showProgress?'ghost':'primary'} icon={showProgress?'close':'bookmark-outline'} label={showProgress?'Cancelar atualização':'Atualizar progresso'} disabled={busy} onPress={()=>{setPage(String(currentPage));setProgressError(null);setShowProgress(v=>!v);}}/>
            {showProgress&&<>
            <ClubField
              label="Página atual"
              keyboardType="number-pad"
              value={page}
              onChangeText={setPage}
            />
            <ClubAction
              variant="primary" icon="checkmark-circle-outline" label="Salvar progresso"
              disabled={busy}
              onPress={() => void progress()}
            /></>}
            {leader && !club.readingAuthorized && (
              <ClubAction
                variant="secondary" icon="book-outline" label="Autorizar leitura"
                disabled={busy}
                onPress={() =>
                  void run(() =>
                    api.post("/clubs/" + club.id + "/authorize-reading"),
                  )
                }
              />
            )}
          </>
        ) : (
          <ClubText>Nenhuma leitura atual.</ClubText>
        )}
        <ClubError message={progressError} />
      </ClubCard>
      {leader && (
        <ClubCard title="Gerenciar leitura">
          <ClubAction variant="secondary" icon={showBook?'close':'add-circle-outline'} label={showBook?'Fechar formulário':book?'Definir novo livro':'Definir livro'} disabled={busy} onPress={()=>{setBookError(null);setShowBook(v=>!v);}}/>
          {showBook&&<>{book && (
            <ClubText>
              O livro atual será movido para o histórico ao definir outro.
            </ClubText>
          )}
          {bookMode==='search' ? <ClubBookSearch onSelect={selectCatalogBook} onManual={()=>{resetBookForm();setBookMode('manual');}}/> : <>
          {choice && <View style={{flexDirection:'row',gap:12,alignItems:'center',padding:10,borderRadius:12,backgroundColor:palette.background}}>
            <BookCover book={choice} style={{width:65,height:95,borderRadius:6}}/>
            <View style={{flex:1,minWidth:0,gap:4}}><Text style={{color:palette.text,fontWeight:'700',fontSize:16}}>{choice.title}</Text><ClubText>{choice.author}</ClubText>
              {!!(choice.publisher||choice.publishDate)&&<ClubText>{[choice.publisher,choice.publishDate].filter(Boolean).join(' · ')}</ClubText>}
              {!choice.editionKey&&<ClubText>Dados da obra. Confira a quantidade de páginas da sua edição.</ClubText>}
            </View>
          </View>}
          <ClubAction label={choice?'Trocar livro':'Buscar no catálogo'} icon="search-outline" variant="ghost" disabled={busy} onPress={resetBookForm}/>
          <ClubField
            label="Título"
            value={draft.title}
            onChangeText={title=>setDraft(v=>({...v,title}))}
            editable={!busy}
            maxLength={180}
          />
          <ClubField
            label="Autor"
            value={draft.author}
            onChangeText={author=>setDraft(v=>({...v,author}))}
            editable={!busy}
            maxLength={150}
          />
          <ClubField
            label="Total de páginas"
            value={draft.total}
            onChangeText={total=>setDraft(v=>({...v,total}))}
            editable={!busy}
            keyboardType="number-pad"
          />
          <ClubError message={bookError}/>
          <ClubAction
            variant="primary" icon="book-outline" label="Definir leitura"
            disabled={busy}
            onPress={() => void addBook()}
          /></> }</>}
        </ClubCard>
      )}
      <ClubCard title="Ranking da leitura atual">
        {rank.length ? (
          rank.map((r, i) => (
            <View key={r.userId} style={{flexDirection:'row',alignItems:'center',gap:10,padding:10,backgroundColor:palette.background,borderRadius:12}}>
              <Text style={{fontWeight:'700',color:palette.accent,minWidth:18}}>{i+1}</Text><ReaderLink id={r.userId} name={r.name} style={{flexDirection:'row',alignItems:'center',gap:10,flex:1}}><ReaderAvatar name={r.name} url={r.avatarUrl} size={36}/><View style={{flex:1,minWidth:0,gap:4}}><Text style={{fontWeight:'700',color:palette.text}}>{r.name}{r.userId===userId?' · Você':''}</Text><ClubText>{r.currentPage} páginas</ClubText><ProgressBar value={r.percentage}/></View></ReaderLink><Text style={{color:palette.accent,fontWeight:'700'}}>{Math.floor(r.percentage)}%</Text>
            </View>
          ))
        ) : (
          <ClubText>Sem leitura para classificar.</ClubText>
        )}
      </ClubCard>
      {!!club.history.length && (
        <ClubCard title="Histórico de leituras">
          {club.history.map((b) => (
            <View key={b.id} style={{flexDirection:'row',alignItems:'center',gap:12}}><BookCover book={{...b,author:b.author??undefined}} style={{width:42,height:60,borderRadius:6}}/><View style={{flex:1,minWidth:0,gap:3}}><Text style={{fontWeight:'700',color:palette.text}}>{b.title}</Text><ClubText>{b.author??'Autor não informado'}</ClubText></View></View>
          ))}
        </ClubCard>
      )}
    </>
  );
}
