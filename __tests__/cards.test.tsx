// __tests__/cards.test.tsx
import React from 'react';
import renderer from 'react-test-renderer';
import WordCard from '../src/components/cards';

describe('WordCard Component', () => {
  it('renders word card correctly', () => {
    const handleCorrect = jest.fn();
    const handleIncorrect = jest.fn();

    const tree = renderer.create(
      <WordCard 
        word="Knowledge"
        translation="Conhecimento"
        example="Knowledge is power."
        onCorrect={handleCorrect}
        onIncorrect={handleIncorrect}
      />
    ).toJSON();

    expect(tree).toBeDefined();
  });
});
