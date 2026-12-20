import React, { useState, useRef } from "react";
import { Text, View } from "react-native";
import { ClubDetail, wholeNumber } from "../clubContracts";
import { ClubAction, ClubCard, ClubField, ClubText, ClubError } from "./ClubUI";
import api from "@/src/services/api";
import { commandKey } from "@/src/offline/queue";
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
  const [page, setPage] = useState(""),
    [title, setTitle] = useState(""),
    [author, setAuthor] = useState(""),
    [total, setTotal] = useState(""),
    [error, setError] = useState<string | null>(null);
  const keyRef = useRef<{ body: string; key: string } | null>(null);
  const book = club.currentReading,
    rank = club.ranking ?? [];
  async function progress() {
    const n = wholeNumber(page, 0, book?.totalPages ?? 0);
    if (!book || n === null) {
      setError("Informe uma página válida.");
      return;
    }
    setError(null);
    if (
      await run(() =>
        api.patch("/clubs/" + club.id + "/progress", { currentPage: n }),
      )
    )
      setPage("");
  }
  async function addBook() {
    const pages = wholeNumber(total, 1, 2147483647);
    if (!title.trim() || pages === null) {
      setError("Informe título e total de páginas válido.");
      return;
    }
    setError(null);
    const payload = {
      title: title.trim(),
      author: author.trim() || undefined,
      totalPages: pages,
    };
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
      setTitle("");
      setAuthor("");
      setTotal("");
    }
  }
  return (
    <>
      <ClubCard title="Leitura atual">
        {book ? (
          <>
            <ClubText>
              {book.title} · {book.author ?? "Autor não informado"}
            </ClubText>
            <ClubText>{book.totalPages} páginas</ClubText>
            <ClubText>
              Seu progresso:{" "}
              {rank.find((r) => r.userId === userId)?.currentPage ?? 0} páginas
            </ClubText>
            <ClubField
              label="Página atual"
              keyboardType="number-pad"
              value={page}
              onChangeText={setPage}
            />
            <ClubAction
              label="Atualizar progresso"
              disabled={busy}
              onPress={() => void progress()}
            />
            {leader && !club.readingAuthorized && (
              <ClubAction
                label="Autorizar leitura"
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
        <ClubError message={error} />
      </ClubCard>
      {leader && (
        <ClubCard title="Definir livro">
          {book && (
            <ClubText>
              O livro atual será movido para o histórico ao definir outro.
            </ClubText>
          )}
          <ClubField
            label="Título"
            value={title}
            onChangeText={setTitle}
            maxLength={180}
          />
          <ClubField
            label="Autor"
            value={author}
            onChangeText={setAuthor}
            maxLength={150}
          />
          <ClubField
            label="Total de páginas"
            value={total}
            onChangeText={setTotal}
            keyboardType="number-pad"
          />
          <ClubAction
            label="Definir leitura"
            disabled={busy}
            onPress={() => void addBook()}
          />
        </ClubCard>
      )}
      <ClubCard title="Ranking da leitura atual">
        {rank.length ? (
          rank.map((r, i) => (
            <View key={r.userId}>
              <ClubText>
                {i + 1}. {r.name} · {r.currentPage} páginas ({r.percentage}%)
              </ClubText>
            </View>
          ))
        ) : (
          <ClubText>Sem leitura para classificar.</ClubText>
        )}
      </ClubCard>
      {!!club.history.length && (
        <ClubCard title="Histórico de leituras">
          {club.history.map((b) => (
            <ClubText key={b.id}>
              {b.title} · {b.author ?? "Autor não informado"}
            </ClubText>
          ))}
        </ClubCard>
      )}
    </>
  );
}
