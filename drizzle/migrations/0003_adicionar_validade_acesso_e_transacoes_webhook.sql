ALTER TABLE public.compradores
  ADD COLUMN acesso_iniciado_em timestamptz,
  ADD COLUMN acesso_expira_em timestamptz;

UPDATE public.compradores
SET
  acesso_iniciado_em = criado_em,
  acesso_expira_em = criado_em + interval '365 days'
WHERE status = 'ativo'
  AND 'principal' = ANY(produtos);

CREATE TABLE public.transacoes_webhook (
  transacao_id text PRIMARY KEY,
  email text NOT NULL,
  evento text NOT NULL,
  recebido_em timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.transacoes_webhook TO service_role;

ALTER TABLE public.transacoes_webhook ENABLE ROW LEVEL SECURITY;

CREATE INDEX compradores_acesso_expira_em_idx
  ON public.compradores (acesso_expira_em);