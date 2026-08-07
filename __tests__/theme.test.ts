// __tests__/theme.test.ts
import { COLORS, SHADOWS } from '../src/styles/theme';

describe('Theme Design System', () => {
  it('should define primary cyberpunk background and accent colors', () => {
    expect(COLORS.background).toBe('#0D0B1E');
    expect(COLORS.primary).toBe('#7F56D9');
    expect(COLORS.secondary).toBe('#00E5FF');
    expect(COLORS.success).toBe('#00FF9D');
    expect(COLORS.warning).toBe('#FFB800');
    expect(COLORS.danger).toBe('#FF385C');
  });

  it('should define shadow styles for glowing elements', () => {
    expect(SHADOWS.glowPrimary).toBeDefined();
    expect(SHADOWS.glowPrimary.shadowColor).toBe('#7F56D9');
    expect(SHADOWS.glowSuccess.shadowColor).toBe('#00FF9D');
  });
});
