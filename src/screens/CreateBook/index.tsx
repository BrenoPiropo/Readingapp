import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { searchBooks, SUGGESTED_BOOKS, BookSearchResult } from '../../services/bookSearchApi';
import api from '../../services/api';
import { styles, getCoverGradient, Colors } from './styles';

// === COMPONENTE: CAPA DO LIVRO COM FALLBACK ===
const BookCover = ({ book, size = 'medium' }: { book: BookSearchResult; size?: 'small' | 'medium' | 'large' }) => {
  const [hasError, setHasError] = useState(false);
  const gradient = getCoverGradient(book.title);
  const sizes = { small: 60, medium: 80, large: 120 };
  const dim = sizes[size];

  if (hasError || !book.coverUrl) {
    return (
      <View style={[styles.coverFallback, { width: dim, height: dim * 1.4, backgroundColor: gradient[1] }]}>
        <View style={styles.coverSpine} />
        <Text style={styles.coverEmoji}>📖</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri: book.coverUrl }}
      style={[styles.coverImage, { width: dim, height: dim * 1.4 }]}
      onError={() => setHasError(true)}
      resizeMode="cover"
    />
  );
};

// === COMPONENTE: CARD DE LIVRO NA BUSCA ===
const SearchResultCard = ({ book, onSelect }: { book: BookSearchResult; onSelect: (book: BookSearchResult) => void }) => (
  <TouchableOpacity style={styles.searchCard} onPress={() => onSelect(book)} activeOpacity={0.85}>
    <BookCover book={book} size="medium" />
    <View style={styles.searchCardInfo}>
      <Text style={styles.searchCardTitle} numberOfLines={2}>{book.title}</Text>
      <Text style={styles.searchCardAuthor}>{book.author}</Text>
      {book.totalPages > 0 && (
        <Text style={styles.searchCardPages}>{book.totalPages} páginas</Text>
      )}
    </View>
  </TouchableOpacity>
);

// === COMPONENTE: CARD DE LIVRO SUGERIDO ===
const SuggestedBookCard = ({ book, onSelect }: { book: BookSearchResult; onSelect: (book: BookSearchResult) => void }) => (
  <TouchableOpacity style={styles.suggestedCard} onPress={() => onSelect(book)} activeOpacity={0.85}>
    <BookCover book={book} size="small" />
    <Text style={styles.suggestedTitle} numberOfLines={2}>{book.title}</Text>
    <Text style={styles.suggestedAuthor} numberOfLines={1}>{book.author}</Text>
  </TouchableOpacity>
);

export function CreateBookScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<BookSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedBook, setSelectedBook] = useState<BookSearchResult | null>(null);

  // Debounce na busca
  const handleSearch = useCallback(async (text: string) => {
    setQuery(text);
    if (text.trim().length < 3) {
      setResults([]);
      return;
    }

    setLoading(true);
    const data = await searchBooks(text, 15);
    setResults(data);
    setLoading(false);
  }, []);

  // Selecionar livro da busca ou sugestão
  const handleSelectBook = (book: BookSearchResult) => {
    setSelectedBook(book);
    setQuery(book.title);
    setResults([]);
  };

  // Criar livro no backend
  const handleCreateBook = async () => {
    if (!selectedBook) return;
    if (!Number.isInteger(selectedBook.totalPages) || selectedBook.totalPages <= 0) {
      Alert.alert("Total de páginas indisponível", "Selecione um livro com número de páginas informado.");
      return;
    }

    try {
      // CORREÇÃO: Envia os campos exatamente como o backend espera
      await api.post('/books', {
        title: selectedBook.title,
        author: selectedBook.author,
        totalPages: selectedBook.totalPages,
        ...(selectedBook.coverUrl ? { coverUrl: selectedBook.coverUrl } : {}),
        status: 'to_read',           // Agora o backend aceita "to_read"
      });
      router.back();
    } catch (error: any) {
      console.error('Erro ao criar livro:', error.response?.data || error.message);
      Alert.alert(
        'Erro ao criar livro',
        error.response?.data?.message || 'Verifique se todos os campos estão preenchidos corretamente.'
      );
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Adicionar Livro</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Search Input */}
          <View style={styles.searchContainer}>
            <View style={styles.searchInputWrapper}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Busque por título ou autor..."
                placeholderTextColor={Colors.textSecondary}
                value={query}
                onChangeText={handleSearch}
                autoFocus
                returnKeyType="search"
              />
              {query.length > 0 && (
                <TouchableOpacity onPress={() => { setQuery(''); setResults([]); setSelectedBook(null); }}>
                  <Text style={styles.clearIcon}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Resultados da busca */}
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={Colors.accent} />
              <Text style={styles.loadingText}>Buscando livros...</Text>
            </View>
          ) : results.length > 0 ? (
            <View style={styles.resultsSection}>
              <Text style={styles.sectionLabel}>Resultados da busca</Text>
              <FlatList
                data={results}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <SearchResultCard book={item} onSelect={handleSelectBook} />
                )}
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
              />
            </View>
          ) : query.length >= 3 ? (
            <View style={styles.emptySearch}>
              <Text style={styles.emptyIcon}>📚</Text>
              <Text style={styles.emptyTitle}>Nenhum livro encontrado</Text>
              <Text style={styles.emptySubtitle}>Tente outro título ou autor</Text>
            </View>
          ) : null}

          {/* Livro selecionado preview */}
          {selectedBook && (
            <View style={styles.selectedPreview}>
              <Text style={styles.sectionLabel}>Livro selecionado</Text>
              <View style={styles.previewCard}>
                <BookCover book={selectedBook} size="large" />
                <View style={styles.previewInfo}>
                  <Text style={styles.previewTitle}>{selectedBook.title}</Text>
                  <Text style={styles.previewAuthor}>{selectedBook.author}</Text>
                  {selectedBook.totalPages > 0 && (
                    <Text style={styles.previewPages}>{selectedBook.totalPages} páginas</Text>
                  )}
                  <TouchableOpacity style={styles.confirmButton} onPress={handleCreateBook}>
                    <Text style={styles.confirmButtonText}>Adicionar à Estante</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          {/* Livros sugeridos (só mostra se não estiver buscando) */}
          {query.length < 3 && !selectedBook && (
            <View style={styles.suggestedSection}>
              <Text style={styles.sectionLabel}>Sugestões para você</Text>
              <View style={styles.suggestedGrid}>
                {SUGGESTED_BOOKS.map((book) => (
                  <SuggestedBookCard key={book.id} book={book} onSelect={handleSelectBook} />
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}