import React, { useCallback, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import api from "@/src/services/api";
import { requestError } from "@/src/services/latestRequest";
import {
  ClubAction,
  ClubCard,
  ClubError,
  ClubLoading,
  ClubText,
  useClubStyles,
} from "@/src/features/social/components/ClubUI";
type RankRow = { id: number; name: string; totalXp: number };
export default function Leaderboard() {
  const styles=useClubStyles();

  const router = useRouter(),
    [rows, setRows] = useState<RankRow[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState<string | null>(null);
  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setRows([]);
    setError(null);
    try {
      const r = await api.get<RankRow[]>("/gamification/leaderboard", {
        params: { limit: 100 },
        signal,
      });
      if (!signal?.aborted) setRows(r.data);
    } catch (e) {
      if (!signal?.aborted) setError(requestError(e));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      void load(controller.signal);
      return () => controller.abort();
    }, [load]),
  );
  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={rows}
        keyExtractor={(r) => String(r.id)}
        contentContainerStyle={styles.body}
        refreshing={loading}
        onRefresh={() => void load()}
        ListHeaderComponent={
          <View style={{ gap: 12 }}>
            <ClubAction variant="ghost" icon="chevron-back" compact label="Voltar" onPress={() => router.back()} />
            <Text style={styles.heading}>Ranking de leitores</Text>
            <ClubText>
              Participam apenas perfis que autorizaram a visibilidade pública.
            </ClubText>
            <ClubError message={error} />
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ClubLoading />
          ) : error ? (
            <ClubAction variant="secondary" icon="refresh-outline" label="Tentar novamente" onPress={() => void load()} />
          ) : (
            <ClubText>Nenhum leitor no ranking.</ClubText>
          )
        }
        renderItem={({ item, index }) => (
          <ClubCard title={index + 1 + ". " + item.name}>
            <ClubText>{item.totalXp} XP</ClubText>
          </ClubCard>
        )}
      />
    </SafeAreaView>
  );
}
