-- ============================================================================
-- Auto-limpeza de credit_orders pendentes após 24h + permissão Admin DELETE
-- Preserva 100% dos pedidos pagos/aprovados/concluídos.
-- ============================================================================

-- 1. Permite que administradores apaguem exclusivamente pedidos com status = 'pending'
DROP POLICY IF EXISTS "Admins delete pending credit orders" ON public.credit_orders;
CREATE POLICY "Admins delete pending credit orders"
ON public.credit_orders
FOR DELETE
USING (
  status = 'pending'
  AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- 2. RPC segura para limpar pedidos pending expirados (padrão 24 horas)
CREATE OR REPLACE FUNCTION public.cleanup_expired_pending_orders(p_hours INTEGER DEFAULT 24)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted INTEGER := 0;
  v_is_admin BOOLEAN := FALSE;
BEGIN
  -- Quando chamada por usuário autenticado via app, exige papel admin
  IF auth.uid() IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    ) INTO v_is_admin;

    IF NOT v_is_admin THEN
      RAISE EXCEPTION 'Apenas administradores podem limpar pedidos pendentes.';
    END IF;
  END IF;

  DELETE FROM public.credit_orders
  WHERE status = 'pending'
    AND created_at < (now() - make_interval(hours => GREATEST(1, COALESCE(p_hours, 24))));

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted;
END;
$$;

REVOKE ALL ON FUNCTION public.cleanup_expired_pending_orders(INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cleanup_expired_pending_orders(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_expired_pending_orders(INTEGER) TO service_role;

-- 3. Agendamento automático via pg_cron (a cada 1 hora) quando a extensão estiver habilitada
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.unschedule(jobid)
    FROM cron.job
    WHERE jobname = 'cleanup-pending-credit-orders-24h';

    PERFORM cron.schedule(
      'cleanup-pending-credit-orders-24h',
      '0 * * * *',
      $cron$SELECT public.cleanup_expired_pending_orders(24);$cron$
    );
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'pg_cron não habilitado neste projeto; limpeza segue ativa via RPC/Admin.';
END;
$$;
