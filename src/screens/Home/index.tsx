import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Image,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
  Animated,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import api from '../../services/api';
import { LatestRequest } from '../../services/latestRequest';
import { RequestError } from '../../../components/RequestError';
import { useSession } from '../../auth/SessionProvider';
import { ReadingMetrics } from '../../services/readingRules';
import { calculateStreak, StreakData } from '../../services/streakService';
import { StreakWidget } from '../../../components/StreakWidget';
import { styles, getCoverGradient, Colors } from './styles';

interface Session {
  id: number;
  startPage: number;
  endPage: number;
  readAt: string;
}

interface Book {
  id: number;
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  readingMetrics: ReadingMetrics;
  status: string;
  coverUrl: string | null;
  sessions: Session[];
}

const BookCover = ({ book }: { book: Book }) => {
  const [hasError, setHasError] = useState(false);
  const gradient = getCoverGradient(book.title);

  if (book.coverUrl && !hasError) {
    return (
      <Image
        source={{ uri: book.coverUrl }}
        style={styles.bookCoverImage}
        onError={() => setHasError(true)}
        resizeMode="cover"
      />
    );
  }

  return (
    <View style={[styles.bookCoverPlaceholder, { backgroundColor: gradient[1] }]}>
      <View style={styles.coverSpine} />
      <Text style={styles.coverEmoji}>{getEmoji(book.title)}</Text>
    </View>
  );
};

const getEmoji = (title: string): string => {
  const emojis = ['📖', '🧠', '🚀', '⚡', '🔥', '💡', '🌟', '📚', '🎯', '🌊'];
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  return emojis[Math.abs(hash) % emojis.length];
};

const RingProgress = ({ percentage }: { percentage: number }) => {
  const pct = Math.min(percentage, 100);
  const rotation = -90 + (pct * 3.6);

  return (
    <View style={styles.ringContainer}>
      <View style={styles.ringTrack} />
      <View style={[styles.ringProgress, { transform: [{ rotate: `${rotation}deg` }] }]} />
      <View style={styles.ringCenter}>
        <Text style={styles.ringText}>
          {pct >= 100 ? '✓' : `${Math.round(pct)}%`}
        </Text>
      </View>
    </View>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  const s = status?.toLowerCase() || '';
  if (s === 'finished' || s === 'finalizado') {
    return (
      <View style={[styles.badgeBase, styles.badgeGreen]}>
        <Text style={styles.badgeGreenText}>Finalizado</Text>
      </View>
    );
  }
  if (s === 'reading' || s === 'lendo') {
    return (
      <View style={[styles.badgeBase, styles.badgeCyan]}>
        <Text style={styles.badgeCyanText}>Lendo</Text>
      </View>
    );
  }
  return (
    <View style={[styles.badgeBase, styles.badgeGray]}>
      <Text style={styles.badgeGrayText}>Na fila</Text>
    </View>
  );
};

const StatsRow = ({ books, streak }: { books: Book[]; streak: number }) => {
  const totalBooks = books.length;
  const reading = books.filter(b =>
    b.status?.toLowerCase() === 'reading' || b.status?.toLowerCase() === 'lendo'
  ).length;
  const totalPages = books.reduce((acc, book) => {
    return acc + (book.readingMetrics?.pagesRead ?? 0);
  }, 0);

  const uniquePages = books.reduce((sum, b) => sum + (b.readingMetrics?.uniquePagesRead ?? 0), 0);
  const stats = [
    { value: totalBooks, label: 'Livros' },
    { value: reading, label: 'Lendo' },
    { value: totalPages, label: 'Páginas lidas' },
    { value: streak, label: 'Ofensiva', highlight: streak > 0 },
  ];

  return (
    <View>
    <View style={styles.statsRow}>
      {stats.map((stat, i) => (
        <View key={i} style={[styles.statCard, stat.highlight && styles.statCardHot]}>
          <Text style={[styles.statValue, stat.highlight && styles.statValueHot]}>
            {stat.value}
          </Text>
          <Text style={styles.statLabel}>{stat.label}</Text>
        </View>
      ))}
    </View>
    <Text style={{ color: Colors.textSecondary, marginBottom: 12 }}>{uniquePages} páginas únicas registradas</Text>
    </View>
  );
};

export function HomeScreen() {
  const { user, signOut } = useSession();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const gate = useRef(new LatestRequest<Book[]>()).current;
  const [refreshing, setRefreshing] = useState(false);
  const [streakData, setStreakData] = useState<StreakData | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  const fetchBooks = useCallback(() => {
    gate.run(async signal => (await api.get<Book[]>('/books', { signal })).data, state => {
      if (state.status === 'loading') { setLoading(true); setError(null); return; }
      setLoading(false);
      setRefreshing(false);
      if (state.status === 'error') { setError(state.message); return; }
      setBooks(state.data);
      setStreakData(calculateStreak(state.data.flatMap(book => (book.sessions ?? []).map(session => session.readAt))));
      fadeAnim.setValue(1);
      translateY.setValue(0);
    });
  }, [gate, fadeAnim, translateY]);

  useFocusEffect(useCallback(() => { fetchBooks(); return () => gate.cancel(); }, [fetchBooks, gate]));

  const onRefresh = () => { setRefreshing(true); fetchBooks(); };

  const getProgress = (currentPage: number, total: number) => {
    if (!total || total <= 0) return { factor: 0, percentage: 0 };
    const factor = Math.max(0, Math.min(currentPage / total, 1));
    return { factor, percentage: factor * 100 };
  };

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  if (error) return <View style={styles.loadingScreen}><RequestError message={error} retry={fetchBooks} back={() => void signOut()} backLabel="Sair da conta" /></View>;

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY }] }}>
        <FlatList
          data={books}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} colors={[Colors.accent]} />
          }
          ListHeaderComponent={
            <View>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <Text style={{ color: Colors.textPrimary, fontSize: 16, flex: 1 }} numberOfLines={1}>{user?.name}</Text>
                <TouchableOpacity accessibilityRole="button" accessibilityLabel="Sair da conta" onPress={() => void signOut()}><Text style={{ color: Colors.accent, padding: 10 }}>Sair</Text></TouchableOpacity>
              </View>
              <StreakWidget streakData={streakData} />
              <StatsRow books={books} streak={streakData?.currentStreak || 0} />
              <Text style={styles.sectionTitle}>Sua Estante</Text>
            </View>
          }
          renderItem={({ item }) => {
            const { factor, percentage } = getProgress(item.readingMetrics?.position ?? item.currentPage ?? 0, item.totalPages);
            return (
              <TouchableOpacity
                style={styles.card}
                activeOpacity={0.9}
                onPress={() => router.push(`/book/${item.id}` as any)}
              >
                <View style={styles.cardHighlight} />
                <BookCover book={item} />

                <View style={styles.bookInfo}>
                  <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
                  <Text style={styles.bookAuthor}>{item.author}</Text>

                  <View style={styles.progressBarContainer}>
                    <View style={[styles.progressBar, { width: `${factor * 100}%` }]} />
                  </View>

                  <View style={styles.progressMeta}>
                    <Text style={styles.progressText}>{Math.round(percentage)}% da posição</Text>
                    <StatusBadge status={item.status} />
                  </View>
                </View>

                <RingProgress percentage={percentage} />
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📚</Text>
              <Text style={styles.emptyTitle}>Sua estante está vazia</Text>
              <Text style={styles.emptySubtitle}>Adicione seu primeiro livro e comece sua jornada!</Text>
            </View>
          }
        />
      </Animated.View>

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/create-book')} activeOpacity={0.8}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
}