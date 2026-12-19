import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Alert,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StatusBar,
  Animated,
  RefreshControl,
  Dimensions,
  Image,
} from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import api from '../../services/api';
import { LatestRequest } from '../../services/latestRequest';
import { contentError, deletionNotice } from '../../services/contentRules';
import { RequestError } from '../../../components/RequestError';
import { ReadingMetrics, displayCivilDate, sessionPages } from '../../services/readingRules';
import { styles, getCoverGradient, Colors } from './styles';

const { width } = Dimensions.get('window');

// === INTERFACES ===
interface Session {
  id: number;
  startPage: number;
  endPage: number;
  readAt: string;
}

interface Insight {
  id: number;
  content: string;
  createdAt: string;
}

interface Review {
  id: number;
  rating: number;
  content: string;
}

interface BookDetails {
  id: number;
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  readingMetrics: ReadingMetrics;
  status: string;
  coverUrl: string | null;
  sessions: Session[];
  insights: Insight[];
  review: Review | null;
}

type TabType = 'review' | 'insights' | 'sessions';

// === COMPONENTE: CAPA DO LIVRO COM FALLBACK ===
const BookCoverHero = ({ book }: { book: BookDetails }) => {
  const [hasError, setHasError] = useState(false);
  const gradient = getCoverGradient(book.title);

  if (book.coverUrl && !hasError) {
    return (
      <Image
        source={{ uri: book.coverUrl }}
        style={styles.cover3D}
        onError={() => setHasError(true)}
        resizeMode="cover"
      />
    );
  }

  return (
    <View style={[styles.cover3D, { backgroundColor: gradient[1] }]}>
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

// === COMPONENTE: RING PROGRESS HERO ===
const RingProgressHero = ({ percentage }: { percentage: number }) => {
  const size = 90;
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(percentage, 100) / 100) * circumference;

  // Usando View com border para simular o anel (sem react-native-svg)
  return (
    <View style={styles.ringHeroContainer}>
      <View style={[styles.ringHeroOuter, { width: size, height: size, borderRadius: size / 2 }]}>
        <View style={[styles.ringHeroInner, { 
          width: size - 10, 
          height: size - 10, 
          borderRadius: (size - 10) / 2,
          borderWidth: 5,
          borderColor: Colors.trackBg,
        }]} />
      </View>
      <View style={styles.ringHeroText}>
        <Text style={styles.ringHeroPct}>{Math.round(percentage)}%</Text>
        <Text style={styles.ringHeroLabel}>Posição</Text>
      </View>
    </View>
  );
};

// === COMPONENTE: STAR RATING ===
const StarRating = ({ rating }: { rating: number }) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <Text key={i} style={{ fontSize: 18, color: i <= rating ? '#F59E0B' : '#1E293B' }}>
        ★
      </Text>
    );
  }
  return <View style={{ flexDirection: 'row', gap: 2 }}>{stars}</View>;
};

// === COMPONENTE: SKELETON HERO ===
const SkeletonHero = () => (
  <View style={styles.skeletonHero}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
      <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: Colors.trackBg }} />
      <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: Colors.trackBg }} />
    </View>
    <View style={styles.skeletonCover} />
    <View style={styles.skeletonTitle} />
    <View style={styles.skeletonAuthor} />
    <View style={styles.skeletonRing} />
    <View style={styles.skeletonStats}>
      {[1, 2, 3].map(i => <View key={i} style={styles.skeletonStat} />)}
    </View>
  </View>
);

// === COMPONENTE: SKELETON CONTENT ===
const SkeletonContent = () => (
  <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
    <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
      {[1, 2, 3].map(i => <View key={i} style={styles.skeletonPill} />)}
    </View>
    <View style={{ height: 40, borderRadius: 14, backgroundColor: Colors.trackBg, marginBottom: 20 }} />
    {[1, 2, 3].map(i => <View key={i} style={styles.skeletonCard} />)}
  </View>
);

// === COMPONENTE PRINCIPAL ===
export function BookDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [book, setBook] = useState<BookDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const gate = useRef(new LatestRequest<BookDetails>()).current;
  const [refreshing, setRefreshing] = useState(false);
  const deleting = useRef(false);
  const [deletingData, setDeletingData] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('review');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;
  const contentFade = useRef(new Animated.Value(0)).current;

  const fetchDetails = useCallback(() => {
    gate.run(async signal => (await api.get<BookDetails>(`/books/${id}`, { signal })).data, state => {
      if (state.status === 'loading') { setLoading(true); setError(null); return; }
      setLoading(false);
      setRefreshing(false);
      if (state.status === 'error') { setError(state.message); return; }
      setBook(state.data);
      fadeAnim.setValue(1);
      translateY.setValue(0);
      contentFade.setValue(1);
    });
  }, [id, gate, fadeAnim, translateY, contentFade]);

  useFocusEffect(useCallback(() => { fetchDetails(); return () => gate.cancel(); }, [fetchDetails, gate]));

  const onRefresh = () => { setRefreshing(true); fetchDetails(); };

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        <ScrollView showsVerticalScrollIndicator={false}>
          <SkeletonHero />
          <SkeletonContent />
        </ScrollView>
      </View>
    );
  }

  if (error || !book) return <View style={[styles.container, { justifyContent: "center" }]}><RequestError message={error ?? "Livro não encontrado."} retry={fetchDetails} back={() => router.back()} /></View>;

  const deleteWithConfirmation = (path: string, kind: 'book'|'session'|'review', exit=false) => {
    const {title,message}=deletionNotice(kind);
    if (deleting.current) return;
    Alert.alert(title, message, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: async () => {
        if (deleting.current) return;
        deleting.current=true;setDeletingData(true);
        try { await api.delete(path); if(exit)router.back();else fetchDetails(); }
        catch(error){Alert.alert('Erro ao excluir',contentError(error));}
        finally{deleting.current=false;setDeletingData(false);}
      } },
    ]);
  };

  const currentPage = book.readingMetrics?.position ?? Math.min(book.totalPages, book.currentPage ?? 0);
  const metrics = book.readingMetrics;
  const pagesRemaining = Math.max(book.totalPages - currentPage, 0);
  const percentRead =
    book.totalPages > 0
      ? Math.round((currentPage / book.totalPages) * 100)
      : 0;

  const tabs: { key: TabType; label: string }[] = [
    { key: 'review', label: 'Avaliação' },
    { key: 'insights', label: 'Insights' },
    { key: 'sessions', label: 'Sessões' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.accent}
            colors={[Colors.accent]}
          />
        }
      >
        {/* ===== HERO SECTION ===== */}
        <Animated.View
          style={[
            styles.hero,
            { opacity: fadeAnim, transform: [{ translateY }] },
          ]}
        >
          <View style={styles.heroGlow} />

          <View style={styles.navBar}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <Text style={styles.navTitle}>Detalhes do Livro</Text>
            <TouchableOpacity style={styles.menuButton} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Editar livro" onPress={()=>router.push({pathname:"/edit-book",params:{id:String(book.id)}} as any)}>
              <Text style={[styles.menuIcon,{fontSize:12}]}>Editar</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.heroCenter}>
            {/* CAPA REAL COM FALLBACK */}
            <BookCoverHero book={book} />

            <Text style={styles.title} numberOfLines={2}>
              {book.title}
            </Text>
            <Text style={styles.author}>{book.author}</Text>

            <RingProgressHero percentage={percentRead} />

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statBoxValue}>{currentPage}</Text>
                <Text style={styles.statBoxLabel}>Posição</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statBoxValue, { color: Colors.warning }]}>
                  {pagesRemaining}
                </Text>
                <Text style={styles.statBoxLabel}>Até o fim</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statBoxValue}>{book.totalPages}</Text>
                <Text style={styles.statBoxLabel}>Total</Text>
              </View>
            </View>
            <Text style={{ color: Colors.textSecondary, textAlign: "center", marginTop: 12 }}>
              {metrics?.pagesRead ?? 0} páginas lidas · {metrics?.uniquePagesRead ?? 0} únicas · {metrics?.unreadPages ?? book.totalPages} não registradas
            </Text>
          </View>
        </Animated.View>

        {/* ===== CONTENT ===== */}
        <Animated.View style={[styles.content, { opacity: contentFade }]}>
          {/* Actions Grid */}
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={[styles.actionPill, styles.actionPillPrimary]}
              onPress={() =>
                router.push({
                  pathname: '/create-session',
                  params: { bookId: String(book.id), totalPages: String(book.totalPages) },
                } as any)
              }
              activeOpacity={0.8}
            >
              <Text style={[styles.actionIcon, styles.actionIconPrimary]}>⏱️</Text>
              <Text style={[styles.actionLabel, styles.actionLabelPrimary]}>
                Nova Sessão
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionPill}
              onPress={() => {
                router.push({ pathname: '/create-insight', params: { bookId: String(book.id) } } as any);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.actionIcon}>💡</Text>
              <Text style={styles.actionLabel}>Insight</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionPill}
              onPress={() =>
                router.push({
                  pathname: '/create-review',
                  params: { bookId: String(book.id) },
                } as any)
              }
              activeOpacity={0.8}
            >
              <Text style={styles.actionIcon}>⭐</Text>
              <Text style={styles.actionLabel}>
                {book.review ? 'Editar' : 'Avaliar'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Segmented Control */}
          <View style={styles.segmentedControl}>
            {tabs.map((tab) => (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.segmentButton,
                  activeTab === tab.key && styles.segmentButtonActive,
                ]}
                onPress={() => setActiveTab(tab.key)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.segmentText,
                    activeTab === tab.key && styles.segmentTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* ===== TAB: REVIEW ===== */}
          {activeTab === 'review' && (
            <View style={styles.section}>
              {book.review ? (
                <View style={styles.reviewCard}>
                  <View style={styles.reviewHighlight} />
                  <Text style={styles.reviewQuote}>"</Text>
                  <StarRating rating={book.review.rating} />
                  <Text style={styles.reviewComment}>{book.review.content}</Text>
                  <TouchableOpacity accessibilityRole="button" disabled={deletingData} onPress={()=>deleteWithConfirmation('/reviews/'+book.review!.id,'review')}>
                    <Text style={{color:'#FCA5A5',marginTop:12}}>Excluir resenha</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyIcon}>⭐</Text>
                  <Text style={styles.emptyTitle}>
                    Você ainda não avaliou este livro
                  </Text>
                  <Text style={styles.emptySubtitle}>
                    Toque em "Avaliar" para deixar sua opinião
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* ===== TAB: INSIGHTS ===== */}
          {activeTab === 'insights' && (
            <View style={styles.section}>
              {book.insights?.length > 0 ? (
                <>
                  {[...book.insights]
                    .reverse()
                    .slice(0, 3)
                    .map((insight) => (
                      <View key={insight.id} style={styles.insightCard}>
                        <View style={styles.insightIndicator} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.insightContent}>
                            "{insight.content}"
                          </Text>
                          <Text style={styles.insightDate}>
                            {insight.createdAt
                              ? new Date(insight.createdAt).toLocaleDateString(
                                  'pt-BR',
                                  {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                  }
                                )
                              : 'Data desconhecida'}
                          </Text>
                        </View>
                      </View>
                    ))}

                  {book.insights.length > 0 && (
                    <TouchableOpacity
                      style={styles.seeAllButton}
                      onPress={() =>
                        router.push({
                          pathname: '/book-insights',
                          params: { bookId: book.id },
                        } as any)
                      }
                    >
                      <Text style={styles.seeAllText}>
                        Gerenciar {book.insights.length} {book.insights.length === 1 ? "insight" : "insights"} →
                      </Text>
                    </TouchableOpacity>
                  )}
                </>
              ) : (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyIcon}>💡</Text>
                  <Text style={styles.emptyTitle}>
                    Nenhum insight anotado ainda
                  </Text>
                  <Text style={styles.emptySubtitle}>
                    Toque em "Insight" para registrar uma ideia
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* ===== TAB: SESSIONS ===== */}
          {activeTab === 'sessions' && (
            <View style={styles.section}>
              {book.sessions?.length > 0 ? (
                <View style={styles.timeline}>
                  <View style={styles.timelineLine} />
                  <View style={[styles.timelineLineFill, { bottom: 8 }]} />

                  {[...book.sessions].reverse().map((session) => (
                    <View key={session.id} style={styles.timelineItem}>
                      <View style={styles.timelineDot} />
                      <View style={styles.timelineCard}>
                        <View>
                          <Text style={styles.timelineDate}>
                            {displayCivilDate(session.readAt)}
                          </Text>
                          <Text style={styles.timelinePages}>
                            Pág. {Math.max(1, session.startPage)} até {session.endPage}
                          </Text>
                        </View>
                        <View style={{alignItems:"flex-end",gap:6}}>
                        <View style={styles.timelineBadge}>
                          <Text style={styles.timelineBadgeText}>
                            +{sessionPages(session.startPage, session.endPage, book.totalPages)} pág.
                          </Text>
                        </View>
                          <TouchableOpacity accessibilityRole="button" onPress={()=>router.push({pathname:'/create-insight',params:{bookId:String(book.id),sessionId:String(session.id)}} as any)}>
                            <Text style={{color:'#7DD3FC',fontSize:12}}>Anotar</Text>
                          </TouchableOpacity>
                          <TouchableOpacity accessibilityRole="button" disabled={deletingData} onPress={()=>deleteWithConfirmation('/sessions/'+session.id,'session')}>
                            <Text style={{color:'#FCA5A5',fontSize:12}}>Excluir sessão</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              ) : (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyIcon}>⏱️</Text>
                  <Text style={styles.emptyTitle}>
                    Nenhuma sessão registrada
                  </Text>
                  <Text style={styles.emptySubtitle}>
                    Toque em "Nova Sessão" para começar
                  </Text>
                </View>
              )}
            </View>
          )}

          <TouchableOpacity accessibilityRole="button" disabled={deletingData} style={{padding:14,alignItems:'center',marginTop:24,borderWidth:1,borderColor:'#7F1D1D',borderRadius:12}} onPress={()=>deleteWithConfirmation('/books/'+book.id,'book',true)}>
            <Text style={{color:'#FCA5A5',fontWeight:'600'}}>Excluir livro</Text>
          </TouchableOpacity>
          <View style={{ height: 40 }} />
        </Animated.View>
      </ScrollView>
    </View>
  );
}