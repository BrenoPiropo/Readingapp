export type RequestState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

export function requestError(error: unknown): string {
  const e = error as { code?: string; response?: { status?: number } } | null;
  const status = e?.response?.status;
  if (e?.code === 'ECONNABORTED' || e?.code === 'ETIMEDOUT') return 'O tempo de resposta acabou. Tente novamente.';
  if (status === 404) return 'O conteúdo não foi encontrado.';
  if (status === 401) return 'Sua sessão expirou. Entre novamente.';
  if (status === 429) return 'Muitas requisições. Aguarde um momento e tente novamente.';
  if (status && status >= 500) return 'Serviço temporariamente indisponível. Tente novamente.';
  if (status) return 'Não foi possível completar a solicitação. Tente novamente.';
  return 'Não foi possível conectar. Verifique sua internet e tente novamente.';
}

/** Cancel on new input/blur and guard against adapters that ignore AbortSignal. */
export class LatestRequest<T> {
  private generation = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private controller: AbortController | undefined;

  cancel() {
    this.generation++;
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    this.controller?.abort();
    this.controller = undefined;
  }

  run(load: (signal: AbortSignal) => Promise<T>, publish: (state: RequestState<T>) => void, waitMs = 0, describeError=requestError) {
    this.cancel();
    const generation = this.generation;
    const controller = new AbortController();
    this.controller = controller;
    publish({ status: 'loading' });
    const execute = async () => {
      this.timer = undefined;
      try {
        const data = await load(controller.signal);
        if (generation === this.generation && !controller.signal.aborted) publish({ status: 'success', data });
      } catch (error) {
        if (generation === this.generation && !controller.signal.aborted) publish({ status: 'error', message: describeError(error) });
      }
    };
    if (waitMs > 0) this.timer = setTimeout(() => void execute(), waitMs);
    else void execute();
  }
}
