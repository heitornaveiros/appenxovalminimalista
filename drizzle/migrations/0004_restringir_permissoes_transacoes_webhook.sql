REVOKE ALL ON public.transacoes_webhook FROM PUBLIC;
REVOKE ALL ON public.transacoes_webhook FROM anon;
REVOKE ALL ON public.transacoes_webhook FROM authenticated;
GRANT ALL ON public.transacoes_webhook TO service_role;