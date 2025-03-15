import React, { useState, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Animated } from 'react-native';

interface WordCardProps {
  onCorrect: () => void;
  word: string; // Palavra recebida como prop
  translation: string; // Tradução recebida como prop
}

const WordCard: React.FC<WordCardProps> = ({ onCorrect, word, translation }) => {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<boolean | null>(null); // null: neutro, true: correto, false: errado
  const [disabled, setDisabled] = useState(false);
  const flipAnimation = useRef(new Animated.Value(0)).current; // Valor inicial da animação

  const checkAnswer = () => {
    if (input.trim().toLowerCase() === translation.toLowerCase()) {
      setStatus(true);
      onCorrect(); // Chama a função para aumentar o contador de acertos
    } else {
      setStatus(false);
    }
    setDisabled(true); // Bloqueia o input após resposta
    flipCard(); // Inicia a animação de flip
  };

  // Função para animação de rotação de 360 graus
  const flipCard = () => {
    Animated.timing(flipAnimation, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  };

  // Interpolação para a rotação no eixo Y
  const rotateY = flipAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'], // Rotação completa de 360 graus
  });

  // Estilo animado para o cartão
  const animatedStyle = {
    transform: [{ rotateY }],
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.card,
          animatedStyle,
          status === true && styles.correctCard, // Verde para acerto
          status === false && styles.wrongCard, // Vermelho para erro
        ]}
      >
        <View style={styles.cardContent}>
          {status !== null ? ( // Exibe a resposta correta após resposta
            <Text style={status === true ? styles.correctText : styles.wrongText}>
              {translation}
            </Text>
          ) : (
            // Exibe a palavra em inglês e o input antes de responder
            <>
              <Text style={styles.word}>{word}</Text>
              <TextInput
                style={styles.input}
                placeholder="Digite a tradução"
                value={input}
                onChangeText={setInput}
                editable={!disabled}
              />
              <TouchableOpacity style={styles.button} onPress={checkAnswer} disabled={disabled}>
                <Text style={styles.buttonText}>Verificar</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    alignItems: 'center',
    marginBottom: 15,
    marginHorizontal: 5,
    width: '45%',
    minWidth: 150,
    maxWidth: 180,
    height: 200, // Altura fixa para o cartão
    justifyContent: 'center', // Centraliza o conteúdo verticalmente
  },
  correctCard: {
    backgroundColor: '#A8E6A2', // Verde suave para respostas corretas
  },
  wrongCard: {
    backgroundColor: '#F5A4A4', // Vermelho suave para respostas erradas
  },
  cardContent: {
    alignItems: 'center',
    width: '100%', // Garante que o conteúdo ocupe toda a largura do cartão
  },
  word: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center', // Centraliza o texto
  },
  correctText: {
    fontSize: 18,
    color: '#2E7D32', // Verde escuro para o texto da resposta correta
    fontWeight: 'bold',
    textAlign: 'center',
  },
  wrongText: {
    fontSize: 18,
    color: '#D32F2F', // Vermelho escuro para o texto da resposta correta
    fontWeight: 'bold',
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 8,
    marginTop: 15,
    width: '80%',
    textAlign: 'center',
    backgroundColor: '#fff',
  },
  button: {
    marginTop: 15,
    backgroundColor: '#3498db',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 6,
    elevation: 3,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default WordCard;