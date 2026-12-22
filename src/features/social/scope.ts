export const socialEnabled = process.env.EXPO_PUBLIC_SOCIAL_ENABLED === 'true' &&
  (__DEV__ || process.env.EXPO_PUBLIC_CLUBS_MODERATION_READY === 'true');
// Keep community code intact but paused; clubs and reading ranking are separate.
export const communityEnabled = __DEV__ && socialEnabled && process.env.EXPO_PUBLIC_COMMUNITY_ENABLED === 'true';
