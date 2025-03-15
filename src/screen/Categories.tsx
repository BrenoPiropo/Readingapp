import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import ProgressBar from '../components/progressBar';
import { useScore } from '../context/ScoreContext';

type RootStackParamList = {
  Categories: undefined;
  Home: undefined;
  Charade: undefined;
  Ranking: undefined;
  Force: undefined;
};

type NavigationProps = NavigationProp<RootStackParamList>;

const Categories = () => {
  const navigation = useNavigation<NavigationProps>();
  const { totalScore } = useScore();

  const scaleAnim = new Animated.Value(1);

  const handlePressIn = () => {
    Animated.timing(scaleAnim, {
      toValue: 0.95,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.container}>
      <ProgressBar progress={totalScore} />
      <Text style={styles.title}>studying app</Text>
      <Text style={styles.subtitle}>Choose a category to play</Text>
      
      {totalScore > 100 && <Text style={styles.errorText}>Meta diária alcançada</Text>}
      
      <View style={styles.categoriesContainer}>
        {[  
          { name: 'Words', screen: 'Home', color: '#7B68EE' },
          { name: 'Charade', screen: 'Charade', color: '#5D3FD3' },
          { name: 'Ranking', screen: 'Ranking', color: '#483D8B' },
          { name: 'Force', screen: 'Force', color: '#483D8B' }
        ].map((category, index) => (
          <Animated.View key={index} style={[styles.categoryBox, { backgroundColor: category.color, transform: [{ scale: scaleAnim }] }]}>
            <TouchableOpacity
              style={[styles.touchable, totalScore > 100 && category.screen !== 'Ranking' && styles.disabledButton]}
              onPress={() => (totalScore <= 100 || category.screen === 'Ranking') && navigation.navigate(category.screen as keyof RootStackParamList)}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              disabled={totalScore > 100 && category.screen !== 'Ranking'}
            >
              <Text style={styles.categoryText}>{category.name}</Text>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E2E',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#D9D9D9',
    marginBottom: 30,
  },
  errorText: {
    fontSize: 18,
    color: 'red',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  categoriesContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    width: '100%',
  },
  categoryBox: {
    width: 140,
    height: 140,
    borderRadius: 15,
    margin: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  touchable: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
  },
  disabledButton: {
    backgroundColor: '#888',
    opacity: 0.5,
  },
  categoryText: {
    fontSize: 18,
    color: '#FFF',
    fontWeight: 'bold',
  },
});

export default Categories;