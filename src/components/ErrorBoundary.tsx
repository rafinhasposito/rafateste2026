import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("Uncaught error:", error, errorInfo);
    }
    const msg = error?.message || "";
    const isChunk =
      /ChunkLoadError|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
        msg
      );
    const retryKey = "ps_eb_retry_ts";
    const last = typeof sessionStorage !== "undefined" ? Number(sessionStorage.getItem(retryKey) || 0) : 0;
    if (isChunk && Date.now() - last > 8000 && typeof window !== "undefined") {
      sessionStorage.setItem(retryKey, String(Date.now()));
      window.location.reload();
      return;
    }
    this.setState({ errorInfo });
  }

  public render() {
    if (this.state.hasError) {
      const isDev = import.meta.env.DEV;

      return (
        <div
          className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-6 font-sans"
          style={{ background: "#F4EAE0", color: "#101622" }}
        >
          <div
            className="max-w-md w-full text-center space-y-5 rounded-[28px] p-8"
            style={{
              background: "rgba(255,255,255,0.94)",
              border: "1px solid rgba(16,22,34,0.1)",
              boxShadow: "0 24px 60px -24px rgba(16,22,34,0.18)",
            }}
          >
            <div
              className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.16em]"
              style={{ background: "rgba(201,162,39,0.14)", color: "#8D6914" }}
            >
              ✦ Atualização do Sistema
            </div>
            <h2
              className="text-2xl font-normal"
              style={{ fontFamily: '"Marcellus", Georgia, serif', color: "#101622" }}
            >
              Página desatualizada
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: "#384357" }}>
              Uma nova versão do Protocolo Solar entrou no ar ou a conexão oscilou. Recarregue para abrir a tela mais recente.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full h-12 rounded-full text-sm font-bold tracking-wide transition-transform active:scale-[0.98]"
              style={{
                background: "linear-gradient(135deg, #0D1422 0%, #1C2942 52%, #0D1422 100%)",
                color: "#FFF8E6",
              }}
            >
              Recarregar agora
            </button>

            {isDev && (
              <div className="mt-6 text-left bg-red-50 p-4 rounded-xl text-xs text-red-900 overflow-auto border border-red-200 max-h-64">
                <p className="font-bold mb-2">Diagnóstico de Desenvolvimento:</p>
                <pre className="whitespace-pre-wrap">{this.state.error?.toString()}</pre>
                <details className="mt-2">
                  <summary className="cursor-pointer font-bold opacity-80 hover:opacity-100">Stack trace</summary>
                  <pre className="mt-2 opacity-70">{this.state.errorInfo?.componentStack}</pre>
                </details>
              </div>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
export default ErrorBoundary;
