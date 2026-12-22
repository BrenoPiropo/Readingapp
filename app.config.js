// EAS profile is authoritative: never produce a release pointing to localhost or development.
module.exports = ({config}) => {
  const profile = process.env.EAS_BUILD_PROFILE;
  if (profile === 'preview' || profile === 'production') {
    const stage = profile === 'preview' ? 'staging' : 'production';
    if (process.env.EXPO_PUBLIC_APP_ENV !== stage) throw new Error('Perfil e ambiente incompatíveis.');
    const origin = process.env.EXPO_PUBLIC_API_URL || '';
    if (!/^https:\/\/[a-z0-9.-]+(?::[0-9]+)?(?:\/api)?\/?$/i.test(origin) ||
        /https:\/\/(localhost|127\.|10\.|192\.168\.|0\.0\.0\.0)/i.test(origin)) throw new Error('Configure a API HTTPS remota do ambiente.');
    if (process.env.EXPO_PUBLIC_SOCIAL_ENABLED === 'true' && process.env.EXPO_PUBLIC_CLUBS_MODERATION_READY !== 'true') throw new Error('Clubes não homologados.');
    if (process.env.EXPO_PUBLIC_COMMUNITY_ENABLED === 'true') throw new Error('Feed público desativado.');
  }
  return config;
};
