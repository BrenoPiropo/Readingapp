import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Animated, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useScore } from '../context/ScoreContext'; // Importando o hook do contexto
import { useNavigation } from '@react-navigation/native'; // Importa o hook de navegação
import Forcelist from '../components/ForceList'; // Importando a lista de palavras

const JogoForca = () => {
  const [palavraOculta, setPalavraOculta] = useState<string[]>([]);
  const [tentativasRestantes, setTentativasRestantes] = useState(6);
  const [letrasErradas, setLetrasErradas] = useState<string[]>([]);
  const [letrasCorretas, setLetrasCorretas] = useState<string[]>([]);
  const [jogoTerminado, setJogoTerminado] = useState(false);
  const [letraDigitada, setLetraDigitada] = useState('');
  const [palavra, setPalavra] = useState('');
  const [dica, setDica] = useState(''); // Adicionando o estado para a dica
  const { addGlobalScore, totalScore, addScore } = useScore(); // Usando o hook do contexto para o score
  const scaleAnim = new Animated.Value(1);  // Animação para feedback
  const navigation = useNavigation<any>(); // Obtém a instância de navegação
  
  const handleGoHome = () => {
    navigation.navigate('Categories'); // Navega para a tela "Home"
  };

  // Função para escolher uma palavra aleatória a partir da lista importada
  const escolherPalavra = () => {
    const palavraAleatoria = Forcelist[Math.floor(Math.random() * Forcelist.length)];
    setPalavra(palavraAleatoria.palavra);
    setDica(palavraAleatoria.dica);  // Definindo a dica correspondente
    setPalavraOculta(new Array(palavraAleatoria.palavra.length).fill('_'));
    setTentativasRestantes(6);
    setLetrasErradas([]);
    setLetrasCorretas([]);
    setJogoTerminado(false);
  };

  // Função que lida com o envio de uma letra pelo jogador
  const tentarLetra = () => {
    if (letraDigitada.length === 1 && !letrasCorretas.includes(letraDigitada) && !letrasErradas.includes(letraDigitada)) {
      if (palavra.includes(letraDigitada)) {
        setLetrasCorretas((prev) => [...prev, letraDigitada]);
        atualizarPalavraOculta(letraDigitada);
      } else {
        setLetrasErradas((prev) => [...prev, letraDigitada]);
        setTentativasRestantes((prev) => prev - 1);
      }
      verificarEstadoJogo();  // Verificar estado do jogo após cada tentativa
      setLetraDigitada('');
      verificarEstadoJogo();  // Verificar estado do jogo após cada tentativa
    } else {
      Alert.alert('❌ Alerta!', 'Digite uma letra válida!');
    }
  };

  // Função para atualizar a palavra oculta com letras corretas
  const atualizarPalavraOculta = (letra: string) => {
    const novaPalavraOculta = [...palavraOculta];
    palavra.split('').forEach((letraPalavra, index) => {
      if (letraPalavra === letra) {
        novaPalavraOculta[index] = letra;
      }
    });
    setPalavraOculta(novaPalavraOculta);
    verificarEstadoJogo();  // Verificar o estado do jogo após atualizar a palavra oculta
  };

  // Função para verificar se o jogo foi vencido ou perdido
  const verificarEstadoJogo = () => {
    if (tentativasRestantes === 0) {
      setJogoTerminado(true);
      Alert.alert('Game Over', `The correct word was: ${palavra}`);
    } else if (!palavraOculta.includes('_')) {
      setJogoTerminado(true);
      Alert.alert('Parabéns!', 'Você venceu!');
    }
  };

  // Função que o usuário vai chamar para confirmar a palavra
  const confirmarPalavra = () => {
    const palavraConfirmada = palavraOculta.join('');
    if (palavraConfirmada === palavra) {
      Alert.alert('Parabéns!', 'Você acertou a palavra!');
      addScore(); // Adiciona 5 pontos ao score
      addGlobalScore(); // Adiciona 5 pontos ao globalTotalScore
    } else {
      Alert.alert('Ops!', 'A palavra está incorreta, tente novamente.');
    }
  };

  useEffect(() => {
    escolherPalavra();  // Inicia o jogo com uma palavra aleatória
  }, []);  // Garantir que o jogo só seja iniciado uma vez

  const handleChange = (text: string) => {
    setLetraDigitada(text.toLowerCase());
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{  
          flex: 1,
          backgroundColor: '#1E1E2E',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
     }}>
        <Text style={styles.title}>🎮 Force Game</Text>
        <Text style={styles.score}>🏆 Hits: {totalScore ?? 0}</Text>

        {/* Exibindo a dica */}
        <Text style={styles.dica}>Tip: {dica}</Text>

        {/* Palavra Oculta */}
        <Text style={styles.word}>
          {palavraOculta.join(' ')}
        </Text>

        {/* Letras Erradas */}
        <Text style={styles.wrongLetters}>
          Wrong letters: {letrasErradas.join(', ')}
        </Text>

        {/* Tentativas Restantes */}
        <Text style={styles.tentativas}>
          Remaining attempts: {tentativasRestantes}
        </Text>

        {/* Entrada de Letra */}
        <TextInput
          style={styles.input}
          placeholder=" "
          maxLength={1}
          value={letraDigitada}
          onChangeText={handleChange}
        />

        {/* Botão para Submeter a Letra */}
        <TouchableOpacity style={styles.button} onPress={tentarLetra}>
          <Text style={styles.buttonText}>Tentar Letra</Text>
        </TouchableOpacity>

        {/* Botão para Confirmar a Palavra */}
        <TouchableOpacity style={styles.button} onPress={confirmarPalavra}>
          <Text style={styles.buttonText}>Confirmar Palavra</Text>
        </TouchableOpacity>

        {/* Botão de Reiniciar Jogo */}
        <TouchableOpacity style={styles.resetButton} onPress={escolherPalavra}>
          <Text style={styles.buttonText}>Reiniciar Jogo    </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.resetButton} onPress={handleGoHome}>
          <Text style={styles.buttonText}>Voltar para o inicio</Text>
        </TouchableOpacity>

        {jogoTerminado && (
          <TouchableOpacity style={styles.startNewGame} onPress={escolherPalavra}>
            <Text style={styles.buttonText}>Start New Game</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({

  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 20,
    textAlign: 'center',
  },
  score: {
    fontSize: 18,
    color: '#D9D9D9',
    marginBottom: 20,
    textAlign: 'center',
  },
  dica: {
    fontSize: 18,
    color: '#FFD700',  // Cor para a dica
    marginBottom: 20,
  },
  word: {
    fontSize: 40,
    color: '#FFF',
    marginBottom: 20,
  },
  wrongLetters: {
    fontSize: 16,
    color: '#FF6347',
    marginBottom: 20,
  },
  tentativas: {
    fontSize: 18,
    color: '#FFD700',
    marginBottom: 20,
  },
  input: {
    width: 60,
    height: 60,
    backgroundColor: '#FFF',
    fontSize: 24,
    textAlign: 'center',
    borderRadius: 10,
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#00A86B',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: 'center',
    marginBottom: 20,
    width: 250,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 18,
  },
  startNewGame: {
    backgroundColor: '#6A5ACD',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 20,
  },
  resetButton: {
    backgroundColor: '#DC143C',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
  },
});

export default JogoForca;
