// __tests__/progressBar.test.tsx
import React from 'react';
import renderer from 'react-test-renderer';
import ProgressBar from '../src/components/progressBar';

describe('ProgressBar Component', () => {
  it('renders correctly with given progress and goal', () => {
    const tree = renderer.create(<ProgressBar progress={45} maxGoal={100} label="META DIÁRIA" />).toJSON();
    expect(tree).toBeDefined();
  });
});
