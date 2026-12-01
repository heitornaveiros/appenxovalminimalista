CREATE TABLE public.compradores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  nome text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo','reembolsado','bloqueado')),
  produtos text[] NOT NULL DEFAULT '{}',
  criado_em timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.compradores TO service_role;
ALTER TABLE public.compradores ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.audios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  ouvir_quando text NOT NULL DEFAULT '',
  duracao text NOT NULL DEFAULT '3:00',
  audio_url text,
  ordem integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.audios TO authenticated;
GRANT ALL ON public.audios TO service_role;
ALTER TABLE public.audios ENABLE ROW LEVEL SECURITY;
CREATE POLICY audios_read ON public.audios FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);

CREATE TABLE public.audio_ouvidos (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  audio_id uuid NOT NULL REFERENCES public.audios(id) ON DELETE CASCADE,
  criado_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, audio_id)
);
CREATE INDEX audio_ouvidos_audio_idx ON public.audio_ouvidos(audio_id);
GRANT SELECT, INSERT, DELETE ON public.audio_ouvidos TO authenticated;
GRANT ALL ON public.audio_ouvidos TO service_role;
ALTER TABLE public.audio_ouvidos ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_ouvidos_select ON public.audio_ouvidos FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY own_ouvidos_insert ON public.audio_ouvidos FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY own_ouvidos_delete ON public.audio_ouvidos FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.complementos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo text NOT NULL UNIQUE,
  titulo text NOT NULL,
  descricao text NOT NULL DEFAULT '',
  pdf_path text,
  link_compra text NOT NULL DEFAULT '',
  ordem integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.complementos TO authenticated;
GRANT ALL ON public.complementos TO service_role;
ALTER TABLE public.complementos ENABLE ROW LEVEL SECURITY;
CREATE POLICY complementos_read ON public.complementos FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);

CREATE TABLE public.anti_decisoes (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_key integer NOT NULL CHECK (item_key BETWEEN 1 AND 15),
  decisao text NOT NULL DEFAULT 'decidindo' CHECK (decisao IN ('evitar','tenho','decidindo')),
  preco numeric CHECK (preco IS NULL OR preco >= 0),
  PRIMARY KEY (user_id, item_key)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.anti_decisoes TO authenticated;
GRANT ALL ON public.anti_decisoes TO service_role;
ALTER TABLE public.anti_decisoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_anti_select ON public.anti_decisoes FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY own_anti_insert ON public.anti_decisoes FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY own_anti_update ON public.anti_decisoes FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY own_anti_delete ON public.anti_decisoes FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

INSERT INTO public.audios (titulo, ouvir_quando, ordem) VALUES
('O enxoval em 3 regras e como usar este app','Hoje à noite, antes de abrir o app',1),
('Roupas: o que você vai agradecer às 3 da manhã','No trânsito ou na hora do café',2),
('Anti-Enxoval: os ralos de dinheiro que ninguém te conta','Antes de ir às compras',3),
('Sono seguro na prática: o berço mais simples é o mais seguro','Em um momento calmo, com o parceiro ou acompanhante',4),
('Chá de bebê, pós-parto e a Fase 2 sem culpa','Na reta final da gestação',5);
INSERT INTO public.complementos (codigo, titulo, descricao, ordem) VALUES
('mala','A Mala da Maternidade Sem Excesso','O que levar para a maternidade, sem peso extra.',1),
('farmacinha','Farmacinha do Recém-Nascido Blindada','O básico para os primeiros meses, com orientação de uso.',2);