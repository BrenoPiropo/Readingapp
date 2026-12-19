export function resolveApiUrl(configured: string | undefined, development: boolean, android: boolean): string {
  const raw = configured?.trim() || (development ? (android ? 'http://10.0.2.2:3000' : 'http://localhost:3000') : '');
  if (!raw) throw new Error('Configure EXPO_PUBLIC_API_URL para esta versão.');
  // Restrict the accepted shape, without depending on React Native's partial URL implementation.
  const match = /^(https?):\/\/(\[[0-9a-f:]+\]|[a-z0-9.-]+)(?::([0-9]{1,5}))?(?:\/api)?\/?$/i.exec(raw);
  if (!match) throw new Error('Use a origem HTTP(S) do servidor ou o caminho /api.');
  const [, protocol, host, port] = match;
  if (port && (Number(port) < 1 || Number(port) > 65535)) throw new Error('Porta da API inválida.');
  if (!development && protocol.toLowerCase() !== 'https') throw new Error('A API de produção exige HTTPS.');
  return protocol.toLowerCase() + '://' + host.toLowerCase() + (port ? ':' + Number(port) : '') + '/api';
}
