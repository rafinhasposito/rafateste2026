import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { usePricing, type PricingItem } from "@/hooks/usePricing";
import { toast } from "sonner";
import { Package, Zap, CreditCard, Coins } from "lucide-react";

interface PricingCardProps {
  item: PricingItem;
  isPackage: boolean;
  draft: Partial<PricingItem>;
  saving: boolean;
  onChange: (key: string, field: keyof PricingItem, value: any) => void;
  onSave: (item: PricingItem) => void;
}

const PricingCard = ({
  item,
  isPackage,
  draft,
  saving,
  onChange,
  onSave,
}: PricingCardProps) => {
  const has = Object.keys(draft).length > 0;
  const priceValue =
    draft.price_brl !== undefined ? draft.price_brl ?? "" : item.price_brl ?? "";

  return (
    <div className="relative group p-6 rounded-[28px] border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-300 flex flex-col justify-between overflow-hidden">
      <div className="relative z-10 space-y-4">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
            {isPackage ? (
              <Package className="w-5 h-5 text-white/70" />
            ) : (
              <Zap className="w-5 h-5 text-white/70" />
            )}
          </div>
          <input
            value={draft.label ?? item.label}
            onChange={(e) => onChange(item.key, "label", e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-white/10 text-white font-ps-display text-lg font-bold tracking-tight focus:outline-none transition-colors"
            placeholder="Nome"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/40 ml-1">
            Descrição
          </label>
          <textarea
            value={draft.description ?? item.description ?? ""}
            onChange={(e) => onChange(item.key, "description", e.target.value)}
            className="w-full h-20 p-3 rounded-2xl bg-black/40 border border-white/10 text-white/70 text-sm focus:outline-none transition-all resize-none"
            placeholder="Descreva este item..."
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/40 ml-1 flex items-center gap-1">
              <Coins className="w-3 h-3" /> Créditos
            </label>
            <input
              type="number"
              min={0}
              value={draft.credits ?? item.credits}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                onChange(item.key, "credits", Number.isNaN(parsed) ? 0 : Math.max(0, parsed));
              }}
              className="w-full p-3 rounded-2xl bg-black/40 border border-white/10 text-white font-bold text-center focus:outline-none transition-all"
            />
          </div>

          {isPackage ? (
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/40 ml-1 flex items-center gap-1">
                <CreditCard className="w-3 h-3" /> Preço (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={priceValue}
                onChange={(e) => {
                  const raw = e.target.value;
                  if (raw === "") {
                    onChange(item.key, "price_brl", null);
                  } else {
                    const parsed = parseFloat(raw);
                    onChange(item.key, "price_brl", Number.isNaN(parsed) ? null : parsed);
                  }
                }}
                className="w-full p-3 rounded-2xl bg-black/40 border border-white/10 text-white font-bold text-center focus:outline-none transition-all"
              />
            </div>
          ) : (
            <div className="space-y-1.5 opacity-45">
              <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/40 ml-1 flex items-center gap-1">
                <CreditCard className="w-3 h-3" /> Preço (R$)
              </label>
              <div className="w-full p-3 rounded-2xl bg-black/40 border border-white/10 text-white/40 font-bold text-center cursor-not-allowed">
                —
              </div>
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSave(item)}
        disabled={!has || saving}
        className="relative z-10 w-full mt-6 py-3.5 rounded-2xl bg-white text-black font-bold text-xs uppercase tracking-widest disabled:opacity-30 hover:scale-[1.01] active:scale-95 transition-all duration-200"
      >
        {saving ? "Sincronizando..." : "Salvar Alterações"}
      </button>
    </div>
  );
};

const PricingEditor = () => {
  const { items, loading, refresh } = usePricing();
  const [draft, setDraft] = useState<Record<string, Partial<PricingItem>>>({});
  const [saving, setSaving] = useState<string | null>(null);

  const change = (key: string, field: keyof PricingItem, value: any) => {
    setDraft((d) => ({ ...d, [key]: { ...d[key], [field]: value } }));
  };

  const save = async (item: PricingItem) => {
    setSaving(item.key);
    const patch = draft[item.key];
    if (!patch) {
      setSaving(null);
      return;
    }
    const { error } = await supabase
      .from("pricing_config")
      .update(patch)
      .eq("key", item.key);
    setSaving(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${item.label} atualizado`);
    setDraft((d) => {
      const { [item.key]: _, ...rest } = d;
      return rest;
    });
    refresh();
  };

  if (loading) {
    return (
      <div className="animate-pulse text-white/50">
        Carregando arquitetura de preços...
      </div>
    );
  }

  const packages = items.filter((i) => i.category === "package");
  const costs = items.filter((i) => i.category === "cost");

  return (
    <div className="space-y-12">
      <section>
        <div className="mb-6 border-b border-white/10 pb-5">
          <h3 className="font-ps-display text-2xl sm:text-3xl text-white tracking-tight font-bold mb-1.5">
            Pacotes de Compra
          </h3>
          <p className="text-white/50 text-sm font-ps-ui">
            Defina os valores em Reais (R$) que os usuários pagarão no Checkout.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {packages.map((i) => (
            <PricingCard
              key={i.key}
              item={i}
              isPackage={true}
              draft={draft[i.key] || {}}
              saving={saving === i.key}
              onChange={change}
              onSave={save}
            />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-6 border-b border-white/10 pb-5">
          <h3 className="font-ps-display text-2xl sm:text-3xl text-white tracking-tight font-bold mb-1.5">
            Custos por Ação
          </h3>
          <p className="text-white/50 text-sm font-ps-ui">
            Defina quantos Créditos cada ação custa dentro do aplicativo.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {costs.map((i) => (
            <PricingCard
              key={i.key}
              item={i}
              isPackage={false}
              draft={draft[i.key] || {}}
              saving={saving === i.key}
              onChange={change}
              onSave={save}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

export default PricingEditor;
