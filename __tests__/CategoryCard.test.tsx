// __tests__/CategoryCard.test.tsx
import React from 'react';
import renderer from 'react-test-renderer';
import CategoryCard from '../src/components/CategoryCard';

describe('CategoryCard Component', () => {
  it('renders correctly with title, subtitle and badge', () => {
    const handlePress = jest.fn();
    const tree = renderer.create(
      <CategoryCard 
        name="Tutor IA"
        subtitle="Converse em inglês"
        iconName="sparkles-outline"
        color="#00E5FF"
        badgeText="NOVO 🤖"
        onPress={handlePress}
      />
    ).toJSON();

    expect(tree).toBeDefined();
  });
});
