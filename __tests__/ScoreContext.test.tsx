// __tests__/ScoreContext.test.tsx
import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { ScoreProvider, useScore } from '../src/context/ScoreContext';
import { Text, Button, View } from 'react-native';

const TestComponent = () => {
  const { totalScore, globalTotalScore, addScore, addGlobalScore, wrongWords, addWrongWord, removeWrongWord, userProfile, setUserProfile, updateUserXp } = useScore();

  return (
    <View>
      <Text testID="score">{totalScore}</Text>
      <Text testID="globalScore">{globalTotalScore}</Text>
      <Text testID="wrongCount">{wrongWords.length}</Text>
      <Text testID="userXp">{userProfile?.xp_total || 0}</Text>
      <Text testID="userLevel">{userProfile?.nivel || 1}</Text>
      <Button title="AddScore" onPress={addScore} />
      <Button title="AddGlobal" onPress={addGlobalScore} />
      <Button title="AddWrong" onPress={() => addWrongWord({ id: 1, key: 'apple', result: 'maçã' })} />
      <Button title="RemoveWrong" onPress={() => removeWrongWord('apple')} />
      <Button title="SetUser" onPress={() => setUserProfile({ nome: 'Breno', xp_total: 80, nivel: 1 })} />
      <Button title="UpdateXp" onPress={() => updateUserXp(30)} />
    </View>
  );
};

describe('ScoreContext Component Test', () => {
  it('renders and updates score and user profile correctly', () => {
    let component: renderer.ReactTestRenderer;
    act(() => {
      component = renderer.create(
        <ScoreProvider>
          <TestComponent />
        </ScoreProvider>
      );
    });

    const root = component!.root;
    expect(root.findByProps({ testID: 'score' }).children[0]).toBe('0');
    expect(root.findByProps({ testID: 'globalScore' }).children[0]).toBe('0');

    act(() => {
      root.findByProps({ title: 'AddScore' }).props.onPress();
      root.findByProps({ title: 'AddGlobal' }).props.onPress();
    });

    expect(root.findByProps({ testID: 'score' }).children[0]).toBe('5');
    expect(root.findByProps({ testID: 'globalScore' }).children[0]).toBe('1');
  });

  it('adds and removes wrong words', () => {
    let component: renderer.ReactTestRenderer;
    act(() => {
      component = renderer.create(
        <ScoreProvider>
          <TestComponent />
        </ScoreProvider>
      );
    });

    const root = component!.root;
    expect(root.findByProps({ testID: 'wrongCount' }).children[0]).toBe('0');

    act(() => {
      root.findByProps({ title: 'AddWrong' }).props.onPress();
    });
    expect(root.findByProps({ testID: 'wrongCount' }).children[0]).toBe('1');

    act(() => {
      root.findByProps({ title: 'RemoveWrong' }).props.onPress();
    });
    expect(root.findByProps({ testID: 'wrongCount' }).children[0]).toBe('0');
  });
});
