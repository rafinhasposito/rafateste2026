import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { isPaidPurchaseType } from "./MetricsDashboard";

const DEFAULT_RECOVERY_SUBJECT =
  "Seu mapa do Protocolo Solar ficou a 1 clique de abrir ☀️";

const DEFAULT_RECOVERY_BODY = `Oi, {nome}!

Vi que você chegou no checkout do Protocolo Solar ({pacote} — {valor}), mas acabou não finalizando.

Seu mapa solar e o cálculo das cidades do seu próximo aniversário continuam prontos esperando por você. Se teve alguma dúvida no Pix ou no cartão, é só retomar por este link direto:

{link}

Qualquer dúvida, pode responder este e-mail que te ajudo pessoalmente.

Um abraço,
Equipe Protocolo Solar`;

const CLEANUP_SQL_SNIPPET = `-- Auto-limpeza de pedidos pending com +24h + permissão Admin DELETE
DROP POLICY IF EXISTS "Admins delete pending credit orders" ON public.credit_orders;
CREATE POLICY "Admins delete pending credit orders" ON public.credit_orders FOR DELETE
USING (status = 'pending' AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

CREATE OR REPLACE FUNCTION public.cleanup_expired_pending_orders(p_hours INTEGER DEFAULT 24)
RETURNS INTEGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_deleted INTEGER := 0;
BEGIN
  IF auth.uid() IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin') THEN
    RAISE EXCEPTION 'Apenas administradores.';
  END IF;
  DELETE FROM public.credit_orders WHERE status = 'pending' AND created_at < (now() - make_interval(hours => GREATEST(1, COALESCE(p_hours, 24))));
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted;
END; $$;
GRANT EXECUTE ON FUNCTION public.cleanup_expired_pending_orders(INTEGER) TO authenticated, service_role;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname = 'cleanup-pending-credit-orders-24h';
    PERFORM cron.schedule('cleanup-pending-credit-orders-24h', '0 * * * *', $c$SELECT public.cleanup_expired_pending_orders(24);$c$);
  END IF;
END $$;`;

interface Tx {
  id: string;
  user_id: string;
  amount: number;
  type: string;
  description: string | null;
  created_at: string;
  user_email?: string;
  user_name?: string;
  price_brl?: number;
}

interface PendingOrder {
  id: string;
  user_id: string;
  pricing_config_id: string;
  amount: number;
  credits_amount: number;
  status: string;
  created_at: string;
  user_email: string;
  user_name: string;
  package_label: string;
}

interface TransactionsTableProps {
  initialFilter?: string;
  initialSearch?: string;
  onDataSynced?: () => void;
}

// Espelha pricing_config de produção (usado só se a tabela não responder)
const FALLBACK_PRICE_BY_CREDITS: Record<number, number> = {
  1: 19.9,
  3: 49.9,
  7: 99.9,
  12: 99.9,
};

const fmtBrl = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const formatTxTypeBadge = (type: string, amount: number) => {
  if (amount > 0 && isPaidPurchaseType(type)) {
    return {
      label: "Venda Mercado Pago",
      cls: "bg-emerald-500/15 border-emerald-500/35 text-emerald-300",
    };
  }
  if (amount > 0) {
    return {
      label: type === "welcome_bonus" ? "Bônus Boas-vindas" : "Cupom / Admin",
      cls: "bg-[#F5B041]/15 border-[#F5B041]/35 text-[#F5B041]",
    };
  }
  return {
    label: "Uso em Consulta",
    cls: "bg-white/5 border-white/15 text-white/60",
  };
};

const TransactionsTable = ({ initialFilter, initialSearch, onDataSynced }: TransactionsTableProps) => {
  const [txs, setTxs] = useState<Tx[]>([]);
  const [pendingOrders, setPendingOrders] = useState<PendingOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<string>(initialFilter || "all");
  const [searchQuery, setSearchQuery] = useState(initialSearch || "");
  const [mpPaymentIdInput, setMpPaymentIdInput] = useState("");
  const [syncingMp, setSyncingMp] = useState(false);
  const [cleaningPending, setCleaningPending] = useState(false);
  const [cleanupNeedsSql, setCleanupNeedsSql] = useState(false);
  const [autoCleanup24h, setAutoCleanup24h] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("ps_admin_auto_cleanup_24h");
      return saved === null ? true : saved === "1";
    } catch {
      return true;
    }
  });
  const autoCleanRanRef = useRef(false);

  // Campaign / Cart Recovery modal state
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryOnlyRecent, setRecoveryOnlyRecent] = useState(false);
  const [recoverySubject, setRecoverySubject] = useState(DEFAULT_RECOVERY_SUBJECT);
  const [recoveryBody, setRecoveryBody] = useState(DEFAULT_RECOVERY_BODY);
  const [sendingRecovery, setSendingRecovery] = useState(false);

  useEffect(() => {
    if (
      initialFilter &&
      ["all", "pago", "pendentes", "gratis", "gastos"].includes(initialFilter)
    ) {
      setTypeFilter(initialFilter);
    }
  }, [initialFilter]);

  useEffect(() => {
    if (initialSearch !== undefined) {
      setSearchQuery(initialSearch);
    }
  }, [initialSearch]);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    const [txRes, profilesRes, pricingRes, ordersRes] = await Promise.all([
      supabase
        .from("credit_transactions")
        .select("id, user_id, amount, type, description, created_at")
        .order("created_at", { ascending: false })
        .limit(800),
      supabase
        .from("profiles")
        .select("user_id, email, full_name, display_name"),
      supabase
        .from("pricing_config")
        .select("key, label, category, credits, price_brl"),
      supabase
        .from("credit_orders")
        .select("id, user_id, pricing_config_id, amount, credits_amount, status, created_at")
        .order("created_at", { ascending: false })
        .limit(1000),
    ]);

    const allOrders = (ordersRes.data ?? []) as any[];
    const paidOrders = allOrders.filter(
      (o) => o.status === "paid" || o.status === "approved" || o.status === "completed"
    );
    const pendingRawOrders = allOrders.filter((o) => o.status === "pending");
    const usedOrderIds = new Set<string>();

    const profMap = new Map<string, { email: string; name: string }>();
    (profilesRes.data ?? []).forEach((p: any) => {
      profMap.set(p.user_id, {
        email: p.email ?? "—",
        name:
          p.full_name?.trim() ||
          p.display_name?.trim() ||
          (p.email ? p.email.split("@")[0] : "Cliente"),
      });
    });

    const priceByKey = new Map<string, number>();
    const labelByKey = new Map<string, string>();
    const priceByCredits = new Map<number, number>();
    (pricingRes.data ?? [])
      .filter((p: any) => p.category === "package" && p.price_brl != null)
      .forEach((p: any) => {
        const key = String(p.key).trim();
        priceByKey.set(key, Number(p.price_brl));
        labelByKey.set(key, p.label || key);
        priceByCredits.set(Number(p.credits), Number(p.price_brl));
      });

    const enriched: Tx[] = ((txRes.data ?? []) as Tx[]).map((t) => {
      const prof = profMap.get(t.user_id);
      const isPaid = t.amount > 0 && isPaidPurchaseType(t.type);
      let priceBrl = 0;

      if (isPaid) {
        // 1) Prioriza valor histórico real pago em credit_orders
        const txTime = new Date(t.created_at).getTime();
        const matchedOrder = paidOrders.find(
          (o) =>
            !usedOrderIds.has(o.id) &&
            o.user_id === t.user_id &&
            Number(o.credits_amount || 0) === Number(t.amount) &&
            Number(o.amount || 0) > 0 &&
            Math.abs(new Date(o.created_at).getTime() - txTime) < 48 * 3600_000
        );
        if (matchedOrder) {
          usedOrderIds.add(matchedOrder.id);
          priceBrl = Number(matchedOrder.amount);
        } else {
          const desc = t.description || "";
          const pkgMatch = desc.match(/Compra de pacote:\s*([a-zA-Z0-9_-]+)/i);
          const pkgKey = pkgMatch?.[1]?.trim();
          if (pkgKey && priceByKey.has(pkgKey)) {
            priceBrl = priceByKey.get(pkgKey)!;
          } else if (priceByCredits.has(t.amount)) {
            priceBrl = priceByCredits.get(t.amount)!;
          } else {
            priceBrl = FALLBACK_PRICE_BY_CREDITS[t.amount] ?? t.amount * 19.9;
          }
        }
      }

      return {
        ...t,
        user_email: prof?.email ?? "—",
        user_name: prof?.name ?? "Cliente",
        price_brl: priceBrl,
      };
    });

    const enrichedOrders: PendingOrder[] = pendingRawOrders.map(
      (o) => {
        const prof = profMap.get(o.user_id);
        const key = String(o.pricing_config_id || "").trim();
        return {
          id: o.id,
          user_id: o.user_id,
          pricing_config_id: key,
          amount: Number(o.amount || 0),
          credits_amount: Number(o.credits_amount || 0),
          status: o.status,
          created_at: o.created_at,
          user_email: prof?.email ?? "—",
          user_name: prof?.name ?? "Cliente",
          package_label:
            labelByKey.get(key) ||
            `${o.credits_amount || 1} crédito(s) (${key || "pacote"})`,
        };
      }
    );

    setTxs(enriched);
    setPendingOrders(enrichedOrders);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const handleReconcileMp = async (specificId?: string) => {
    setSyncingMp(true);
    try {
      const cleanId = (specificId ?? mpPaymentIdInput).trim();
      const { data, error } = await supabase.functions.invoke(
        "create-mercadopago-checkout",
        {
          body: {
            action: "admin_sync_payment",
            ...(cleanId ? { payment_id: cleanId } : {}),
          },
        }
      );
      if (error) throw error;

      const newly = Number(data?.newlyProcessed || 0);
      const details = Array.isArray(data?.details) ? data.details : [];

      if (cleanId && details.length > 0) {
        const d = details[0];
        toast.success(
          `Transação ${d.paymentId}: ${d.outcome} (R$ ${Number(d.amount || 0).toFixed(2)})`
        );
      } else if (newly > 0) {
        toast.success(
          `${newly} venda(s) aprovada(s) no Mercado Pago foram conciliadas e creditadas!`
        );
      } else {
        toast.info(
          `Verificadas ${data?.checked || 0} transações no Mercado Pago. Todas já estavam conciliadas.`
        );
      }

      setMpPaymentIdInput("");
      await loadTransactions();
      onDataSynced?.();
    } catch (err: any) {
      toast.error(`Falha ao conciliar com Mercado Pago: ${err?.message || "Erro"}`);
    } finally {
      setSyncingMp(false);
    }
  };

  const counts = useMemo(() => {
    return {
      all: txs.length,
      pago: txs.filter((t) => t.amount > 0 && isPaidPurchaseType(t.type)).length,
      pendentes: pendingOrders.length,
      gratis: txs.filter((t) => t.amount > 0 && !isPaidPurchaseType(t.type)).length,
      gastos: txs.filter((t) => t.amount < 0).length,
    };
  }, [txs, pendingOrders]);

  const filtered = useMemo(() => {
    return txs.filter((t) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const match =
          (t.user_email || "").toLowerCase().includes(q) ||
          (t.user_name || "").toLowerCase().includes(q) ||
          (t.description || "").toLowerCase().includes(q) ||
          (t.type || "").toLowerCase().includes(q);
        if (!match) return false;
      }
      if (typeFilter === "all") return true;
      if (typeFilter === "pago") return t.amount > 0 && isPaidPurchaseType(t.type);
      if (typeFilter === "gratis") return t.amount > 0 && !isPaidPurchaseType(t.type);
      if (typeFilter === "gastos") return t.amount < 0;
      return true;
    });
  }, [txs, searchQuery, typeFilter]);

  const filteredPending = useMemo(() => {
    if (!searchQuery.trim()) return pendingOrders;
    const q = searchQuery.toLowerCase();
    return pendingOrders.filter(
      (o) =>
        o.user_email.toLowerCase().includes(q) ||
        o.user_name.toLowerCase().includes(q) ||
        o.package_label.toLowerCase().includes(q) ||
        o.pricing_config_id.toLowerCase().includes(q)
    );
  }, [pendingOrders, searchQuery]);

  const pendingTotalBrl = useMemo(
    () => filteredPending.reduce((acc, o) => acc + o.amount, 0),
    [filteredPending]
  );

  const nowMs = Date.now();
  const expiredPendingOrders = useMemo(
    () =>
      pendingOrders.filter(
        (o) => nowMs - new Date(o.created_at).getTime() >= 24 * 3600_000
      ),
    [pendingOrders, nowMs]
  );

  const uniqueRecoveryLeads = useMemo(() => {
    const source = recoveryOnlyRecent
      ? filteredPending.filter(
          (o) => Date.now() - new Date(o.created_at).getTime() < 24 * 3600_000
        )
      : filteredPending;
    const byEmail = new Map<string, PendingOrder>();
    for (const o of source) {
      const email = (o.user_email || "").trim().toLowerCase();
      if (!email || email === "—" || !email.includes("@")) continue;
      if (!byEmail.has(email)) byEmail.set(email, o);
    }
    return Array.from(byEmail.values());
  }, [filteredPending, recoveryOnlyRecent]);

  const buildCheckoutUrl = (order: PendingOrder) => {
    const pkg =
      order.credits_amount >= 12
        ? "full"
        : order.credits_amount >= 3
          ? "3"
          : "single";
    return `https://protocolosolar.com.br/creditos?pkg=${pkg}&utm_source=email&utm_medium=cart_recovery`;
  };

  const renderPersonalizedCopy = (template: string, order?: PendingOrder) => {
    const firstName = order
      ? (order.user_name || "Cliente").split(" ")[0]
      : "você";
    const pkgLabel = order?.package_label || "seu pacote Protocolo Solar";
    const valor = order ? fmtBrl(order.amount) : "a partir de R$ 19,90";
    const link = order
      ? buildCheckoutUrl(order)
      : "https://protocolosolar.com.br/creditos?utm_source=email&utm_medium=cart_recovery";
    return template
      .replace(/\{nome\}/gi, firstName)
      .replace(/\{pacote\}/gi, pkgLabel)
      .replace(/\{valor\}/gi, valor)
      .replace(/\{link\}/gi, link);
  };

  const handleCleanupExpired24h = useCallback(
    async (silent = false) => {
      setCleaningPending(true);
      try {
        // 1. Tenta RPC segura cleanup_expired_pending_orders(24)
        const rpcRes = await (supabase as any).rpc(
          "cleanup_expired_pending_orders",
          { p_hours: 24 }
        );
        if (!rpcRes.error && typeof rpcRes.data === "number") {
          setCleanupNeedsSql(false);
          if (rpcRes.data > 0) {
            if (!silent) {
              toast.success(
                `${rpcRes.data} checkout(s) pendente(s) com mais de 24h foram removidos.`
              );
            }
            await loadTransactions();
            onDataSynced?.();
          } else if (!silent) {
            toast.info("Nenhum checkout pendente com mais de 24h para remover.");
          }
          return;
        }

        // 2. Fallback: Edge Function send-pending-recovery (action: cleanup_24h)
        const fnRes = await supabase.functions.invoke("send-pending-recovery", {
          body: { action: "cleanup_24h", hours: 24 },
        });
        if (!fnRes.error && fnRes.data?.ok) {
          setCleanupNeedsSql(false);
          const deleted = Number(fnRes.data.deleted || 0);
          if (deleted > 0) {
            if (!silent) {
              toast.success(
                `${deleted} checkout(s) pendente(s) com mais de 24h foram removidos.`
              );
            }
            await loadTransactions();
            onDataSynced?.();
          } else if (!silent) {
            toast.info("Nenhum checkout pendente com mais de 24h para remover.");
          }
          return;
        }

        // 3. Fallback: DELETE direto via policy Admin em credit_orders
        const cutoff = new Date(Date.now() - 24 * 3600_000).toISOString();
        const delRes = await supabase
          .from("credit_orders")
          .delete()
          .eq("status", "pending")
          .lt("created_at", cutoff)
          .select("id");

        if (!delRes.error && Array.isArray(delRes.data)) {
          if (delRes.data.length > 0) {
            setCleanupNeedsSql(false);
            if (!silent) {
              toast.success(
                `${delRes.data.length} checkout(s) pendente(s) com mais de 24h foram removidos.`
              );
            }
            await loadTransactions();
            onDataSynced?.();
            return;
          }
          // Se havia expirados mas RLS bloqueou silenciosamente retornando 0 linhas
          if (expiredPendingOrders.length > 0) {
            setCleanupNeedsSql(true);
            if (!silent) {
              toast.warning(
                "Execute a migration SQL de limpeza 24h no Supabase (botão Copiar SQL abaixo) para habilitar a exclusão automática."
              );
            }
            return;
          }
        }

        setCleanupNeedsSql(true);
        if (!silent) {
          toast.warning(
            "Para ativar a exclusão automática de pendentes +24h no banco, execute a migration SQL no Supabase."
          );
        }
      } catch (err: any) {
        setCleanupNeedsSql(true);
        if (!silent) {
          toast.error(err?.message || "Erro ao limpar pedidos expirados.");
        }
      } finally {
        setCleaningPending(false);
      }
    },
    [expiredPendingOrders.length, loadTransactions, onDataSynced]
  );

  // Auto-limpeza automática ao abrir o Admin quando ativada e houver pendentes > 24h
  useEffect(() => {
    if (
      !loading &&
      autoCleanup24h &&
      !autoCleanRanRef.current &&
      expiredPendingOrders.length > 0
    ) {
      autoCleanRanRef.current = true;
      void handleCleanupExpired24h(true);
    }
  }, [loading, autoCleanup24h, expiredPendingOrders.length, handleCleanupExpired24h]);

  const toggleAutoCleanup = () => {
    const next = !autoCleanup24h;
    setAutoCleanup24h(next);
    try {
      localStorage.setItem("ps_admin_auto_cleanup_24h", next ? "1" : "0");
    } catch {
      /* ignore */
    }
    toast.success(
      next
        ? "Auto-limpeza após 24h ativada ao abrir o Admin."
        : "Auto-limpeza automática pausada."
    );
  };

  const handleOpenSingleEmail = (o: PendingOrder) => {
    if (!o.user_email || o.user_email === "—") return;
    const subj = renderPersonalizedCopy(recoverySubject, o);
    const body = renderPersonalizedCopy(recoveryBody, o);
    navigator.clipboard?.writeText(body).catch(() => {});
    const mailto = `mailto:${encodeURIComponent(o.user_email)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    window.open(mailto, "_blank", "noopener,noreferrer");
    toast.success(`Rascunho aberto para ${o.user_email} (texto copiado!).`);
  };

  const handleSendBulkResend = async () => {
    if (uniqueRecoveryLeads.length === 0) {
      toast.error("Nenhum e-mail válido para envio.");
      return;
    }
    setSendingRecovery(true);
    try {
      const { data, error } = await supabase.functions.invoke(
        "send-pending-recovery",
        {
          body: {
            action: "send_recovery",
            subject: recoverySubject,
            body: recoveryBody,
            recipients: uniqueRecoveryLeads.map((o) => ({
              email: o.user_email,
              name: o.user_name,
              package_label: o.package_label,
              amount_formatted: fmtBrl(o.amount),
              checkout_url: buildCheckoutUrl(o),
            })),
          },
        }
      );

      if (error) {
        toast.info(
          "Função Resend ainda não publicada no Supabase — use 'Abrir no Meu E-mail (BCC)' ou 'Exportar CSV' abaixo para disparar agora mesmo."
        );
        return;
      }

      if (data?.missingSecret) {
        toast.warning(
          `Adicione a secret ${data.missingSecret} no Supabase para envio 1-a-1 automático — ou use o botão BCC / CSV abaixo agora.`
        );
        return;
      }

      if (data?.ok) {
        toast.success(
          `Campanha enviada! ${data.sent} e-mail(s) disparado(s)${data.failed ? ` (${data.failed} falha(s))` : ""}.`
        );
        setRecoveryOpen(false);
      } else {
        toast.error(data?.error || "Não foi possível enviar a campanha.");
      }
    } catch {
      toast.info(
        "Envio automático via Resend ainda não ativo — use 'Abrir no Meu E-mail (BCC)' ou 'Exportar CSV' abaixo."
      );
    } finally {
      setSendingRecovery(false);
    }
  };

  const handleOpenBccEmail = () => {
    const emails = uniqueRecoveryLeads.map((o) => o.user_email).filter(Boolean);
    if (emails.length === 0) {
      toast.error("Nenhum e-mail válido nesta lista.");
      return;
    }
    const subj = renderPersonalizedCopy(recoverySubject);
    const body = renderPersonalizedCopy(recoveryBody);
    navigator.clipboard?.writeText(emails.join(", ")).catch(() => {});
    const mailto = `mailto:?bcc=${encodeURIComponent(emails.join(","))}&subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    window.open(mailto, "_blank", "noopener,noreferrer");
    toast.success(
      `${emails.length} e-mail(s) único(s) abertos em Cópia Oculta (BCC) e copiados!`
    );
  };

  const handleExportRecoveryCsv = () => {
    if (uniqueRecoveryLeads.length === 0) {
      toast.error("Nenhum lead pendente para exportar.");
      return;
    }
    const header = "email,nome,pacote,valor_brl,data_checkout,link_retomada";
    const rows = uniqueRecoveryLeads.map((o) => {
      const esc = (s: string) => `"${String(s || "").replace(/"/g, '""')}"`;
      return [
        esc(o.user_email),
        esc(o.user_name),
        esc(o.package_label),
        o.amount.toFixed(2),
        esc(new Date(o.created_at).toISOString()),
        esc(buildCheckoutUrl(o)),
      ].join(",");
    });
    const csv = "\uFEFF" + [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `checkouts-pendentes-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast.success(
      `CSV exportado com ${uniqueRecoveryLeads.length} e-mail(s) único(s)!`
    );
  };

  if (loading) return <p className="text-white/50 text-sm">Carregando transações…</p>;

  return (
    <div className="space-y-5">
      {/* Barra de Conciliação Direta com Mercado Pago (ex.: ID 190018604873) */}
      <div className="p-4 sm:p-5 rounded-[24px] bg-[#0A0B10]/90 border border-emerald-500/30 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center shrink-0 text-emerald-300">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-ps-display text-sm sm:text-base font-bold text-white">
              Conciliação Direta com Mercado Pago
            </h3>
            <p className="text-white/50 text-xs">
              Cole o nº da transação do Mercado Pago (ex: <code className="text-emerald-300">190018604873</code>) ou sincronize as últimas vendas aprovadas.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            placeholder="Nº da Transação MP (opcional)..."
            value={mpPaymentIdInput}
            onChange={(e) => setMpPaymentIdInput(e.target.value)}
            className="bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-emerald-400/60 min-w-[220px]"
          />
          <button
            type="button"
            onClick={() => handleReconcileMp()}
            disabled={syncingMp}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#10B981] to-[#047857] hover:brightness-110 text-white text-xs font-bold tracking-wide transition-all active:scale-95 disabled:opacity-50 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncingMp ? "animate-spin" : ""}`} />
            <span>
              {syncingMp
                ? "Verificando no MP..."
                : mpPaymentIdInput.trim()
                ? "Validar Transação ID"
                : "Sincronizar Últimas Vendas"}
            </span>
          </button>
        </div>
      </div>

      {/* Filtros + Busca */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div className="flex gap-2.5 flex-wrap">
          {[
            { id: "all", label: `Todas (${counts.all})` },
            { id: "pago", label: `Pagos R$ (${counts.pago})` },
            { id: "pendentes", label: `Checkouts Pendentes (${counts.pendentes})` },
            { id: "gratis", label: `Cupons / Bônus (${counts.gratis})` },
            { id: "gastos", label: `Consultas (${counts.gastos})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTypeFilter(t.id)}
              className={`px-4 py-2.5 rounded-2xl text-[11px] font-bold uppercase tracking-[0.14em] transition-all duration-300 border ${
                typeFilter === t.id
                  ? t.id === "pendentes"
                    ? "bg-[#F5B041] text-[#050507] border-[#F5B041] shadow-[0_0_20px_rgba(245,176,65,0.28)]"
                    : "bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                  : "bg-[#0A0B10]/80 border-white/10 text-white/50 hover:text-white hover:bg-white/5"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-3.5 h-3.5 text-white/35 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar cliente, e-mail ou pacote..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0A0B10]/90 border border-white/10 text-white pl-9 pr-4 py-2.5 rounded-2xl focus:outline-none focus:border-white/30 transition-all text-xs placeholder:text-white/30"
          />
        </div>
      </div>

      {/* Lista de Checkouts Pendentes / Carrinhos Abandonados */}
      {typeFilter === "pendentes" ? (
        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-[#F5B041]/10 border border-[#F5B041]/30 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="text-[#FFF3D1] flex flex-wrap items-center gap-2">
                <span>
                  <strong>{filteredPending.length}</strong> tentativas de compra geradas no checkout ainda com status <code className="text-[#F5B041]">pending</code>.
                </span>
                <span className="font-mono font-bold text-[#F5B041]">
                  Potencial em aberto: {fmtBrl(pendingTotalBrl)}
                </span>
              </div>
              <p className="text-[11px] text-white/55">
                {expiredPendingOrders.length > 0 ? (
                  <>
                    <strong className="text-amber-300">{expiredPendingOrders.length}</strong> com mais de 24h (prontos para limpeza) ·{" "}
                    <strong className="text-emerald-300">{Math.max(0, pendingOrders.length - expiredPendingOrders.length)}</strong> ativos nas últimas 24h.
                  </>
                ) : (
                  "Todos os checkouts pendentes atuais têm menos de 24h."
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRecoveryOpen(true)}
                disabled={filteredPending.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#F5B041] to-[#C9A227] hover:brightness-110 text-[#050507] text-[11px] font-extrabold uppercase tracking-wider transition-all disabled:opacity-45"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Recuperar por E-mail ({uniqueRecoveryLeads.length})</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCleanupExpired24h(false)}
                disabled={cleaningPending}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/35 text-red-200 text-[11px] font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
                title="Remove do banco apenas pedidos pending com mais de 24 horas (preserva 100% dos pedidos pagos)"
              >
                {cleaningPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>Limpar +24h ({expiredPendingOrders.length})</span>
              </button>

              <button
                type="button"
                onClick={toggleAutoCleanup}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-[10.5px] font-bold uppercase tracking-wider transition-colors ${
                  autoCleanup24h
                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                    : "bg-white/5 border-white/15 text-white/55 hover:text-white"
                }`}
                title="Quando ligado, remove automaticamente pendentes com +24h ao abrir o Admin"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Auto 24h: {autoCleanup24h ? "ON" : "OFF"}</span>
              </button>
            </div>
          </div>

          {cleanupNeedsSql && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/35 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-100">
              <span>
                Para ativar a exclusão automática de pendentes +24h no banco (incluindo <code className="text-amber-300">pg_cron</code> a cada 1h), rode a migration SQL no Supabase Dashboard.
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(CLEANUP_SQL_SNIPPET);
                  toast.success("SQL copiado! Cole no SQL Editor do Supabase e clique em Run.");
                }}
                className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/45 text-amber-200 font-bold text-[11px] flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar SQL (24h Auto-Delete)</span>
              </button>
            </div>
          )}

          <div className="space-y-2">
            {filteredPending.map((o) => {
              const isExpired24h =
                Date.now() - new Date(o.created_at).getTime() >= 24 * 3600_000;
              return (
                <div
                  key={o.id}
                  className="border border-white/10 bg-[#0A0B10]/85 rounded-2xl backdrop-blur-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-white/[0.04] transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-28 shrink-0 space-y-1">
                      <span className="block text-white/45 font-mono text-[11px]">
                        {new Date(o.created_at).toLocaleString("pt-BR", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </span>
                      {isExpired24h && (
                        <span className="inline-block px-1.5 py-0.5 rounded bg-red-500/15 border border-red-500/30 text-red-300 font-mono text-[9px] uppercase">
                          +24h expirado
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-white font-bold truncate">{o.user_name}</p>
                      <p className="text-white/45 text-[11px] truncate">{o.user_email}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
                    <span className="text-white/60 text-[11px]">
                      {o.package_label} ({o.credits_amount} cr)
                    </span>

                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#F5B041]/15 border border-[#F5B041]/35 text-[#F5B041] font-mono font-bold">
                      <Clock className="w-3 h-3" />
                      {fmtBrl(o.amount)}
                    </span>

                    {o.user_email && o.user_email !== "—" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenSingleEmail(o)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#F5B041]/15 hover:bg-[#F5B041]/25 border border-[#F5B041]/35 text-[#F5DE98] text-[10px] font-bold transition-colors"
                          title="Enviar e-mail de recuperação personalizado"
                        >
                          <Mail className="w-3 h-3" />
                          E-mail
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(o.user_email);
                            toast.success(`E-mail copiado: ${o.user_email}`);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/15 text-white/75 text-[10px] font-semibold transition-colors"
                        >
                          <Copy className="w-3 h-3" />
                          Copiar
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            {filteredPending.length === 0 && (
              <div className="text-center py-10 rounded-2xl border border-dashed border-white/10 bg-white/[0.01]">
                <p className="text-white/60 text-sm">
                  Nenhum checkout pendente encontrado neste filtro.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Lista de Transações Concluídas */
        <div className="space-y-2">
          {filtered.map((t) => {
            const badge = formatTxTypeBadge(t.type, t.amount);
            const isPaid = t.amount > 0 && isPaidPurchaseType(t.type);

            return (
              <div
                key={t.id}
                className="border border-white/10 bg-[#0A0B10]/85 rounded-2xl backdrop-blur-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="text-white/45 font-mono text-[11px] w-28 shrink-0">
                    {new Date(t.created_at).toLocaleString("pt-BR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </span>

                  <div className="min-w-0">
                    <p className="text-white font-bold truncate">{t.user_name}</p>
                    <p className="text-white/45 text-[11px] truncate">{t.user_email}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
                  <span
                    className="text-white/45 truncate max-w-[240px] hidden lg:inline"
                    title={t.description || ""}
                  >
                    {t.description}
                  </span>

                  <span
                    className={`text-[10px] uppercase tracking-wider font-bold border px-2.5 py-1 rounded-xl ${badge.cls}`}
                  >
                    {badge.label}
                  </span>

                  {isPaid && t.price_brl ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-mono font-bold">
                      <CheckCircle2 className="w-3 h-3" />+{fmtBrl(t.price_brl)}
                    </span>
                  ) : null}

                  <span
                    className={`font-mono font-bold w-14 text-right text-sm ${
                      t.amount > 0 ? "text-[#10b981]" : "text-[#F5B041]"
                    }`}
                  >
                    {t.amount > 0 ? "+" : ""}
                    {t.amount} cr
                  </span>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="text-center py-10 rounded-2xl border border-dashed border-white/10 bg-white/[0.01]">
              <p className="text-white/60 text-sm">
                Nenhuma transação encontrada neste filtro.
              </p>
            </div>
          )}
        </div>
      )}
      {/* Modal de Campanha de Recuperação por E-mail Marketing */}
      {recoveryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl border border-[#C9A227]/45 bg-gradient-to-br from-[#0E1A32] via-[#070E1B] to-[#04070E] p-6 sm:p-8 shadow-[0_25px_90px_rgba(0,0,0,0.9)] my-auto space-y-5">
            <button
              type="button"
              onClick={() => setRecoveryOpen(false)}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white/70 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5B041]/15 border border-[#F5B041]/35 text-[#F5DE98] font-mono text-[10px] uppercase tracking-[0.18em] mb-2">
                <Sparkles className="w-3 h-3" /> Recuperação de Checkouts Pendentes
              </span>
              <h3 className="font-ps-display text-xl sm:text-2xl font-bold text-white">
                Enviar E-mail Marketing ({uniqueRecoveryLeads.length} e-mails únicos)
              </h3>
              <p className="text-white/60 text-xs mt-1">
                Deduplicado por e-mail para não repetir envio ao mesmo cliente. Variáveis suportadas no disparo automático: <code className="text-[#F5B041]">{"{nome}"}</code>, <code className="text-[#F5B041]">{"{pacote}"}</code>, <code className="text-[#F5B041]">{"{valor}"}</code>, <code className="text-[#F5B041]">{"{link}"}</code>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer text-white/80">
                <input
                  type="checkbox"
                  checked={recoveryOnlyRecent}
                  onChange={(e) => setRecoveryOnlyRecent(e.target.checked)}
                />
                <span>Somente últimas 24h (quentes)</span>
              </label>
              <span className="text-white/40">·</span>
              <span className="text-[#F5B041] font-mono font-bold">
                {uniqueRecoveryLeads.length} destinatário(s) ·{" "}
                {fmtBrl(uniqueRecoveryLeads.reduce((s, o) => s + o.amount, 0))}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-white/50 mb-1.5">
                  Assunto do E-mail
                </label>
                <input
                  type="text"
                  value={recoverySubject}
                  onChange={(e) => setRecoverySubject(e.target.value)}
                  className="w-full bg-black/55 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#F5B041]/60"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] text-white/50 mb-1.5">
                  Mensagem
                </label>
                <textarea
                  rows={8}
                  value={recoveryBody}
                  onChange={(e) => setRecoveryBody(e.target.value)}
                  className="w-full bg-black/55 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white/90 leading-relaxed focus:outline-none focus:border-[#F5B041]/60"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={handleExportRecoveryCsv}
                className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-[#F5DE98]" />
                <span>Exportar CSV</span>
              </button>

              <button
                type="button"
                onClick={handleOpenBccEmail}
                className="px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Abrir no Meu E-mail (BCC)</span>
              </button>

              <button
                type="button"
                disabled={sendingRecovery || uniqueRecoveryLeads.length === 0}
                onClick={() => void handleSendBulkResend()}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#F5B041] to-[#C9A227] hover:brightness-110 text-[#050507] text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-50"
              >
                {sendingRecovery ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Disparar Automático (Resend)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionsTable;
