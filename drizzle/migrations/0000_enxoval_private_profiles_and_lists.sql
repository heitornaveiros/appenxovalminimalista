CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, due_date date, birth_month integer NOT NULL DEFAULT 7 CHECK (birth_month BETWEEN 1 AND 12), birth_year integer NOT NULL DEFAULT 2027, laundry_factor numeric NOT NULL DEFAULT 1 CHECK (laundry_factor IN (0.8,1,1.25)), budget numeric NOT NULL DEFAULT 5000 CHECK (budget >= 0), climate jsonb NOT NULL DEFAULT '["Quente","Quente","Frio","Frio","Frio","Frio","Frio","Frio","Quente","Quente","Quente","Quente"]', consent_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated; GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_profile ON public.profiles FOR ALL TO authenticated USING (id=(select auth.uid())) WITH CHECK (id=(select auth.uid()));
CREATE TABLE public.access_grants (user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE, purchased_access boolean NOT NULL DEFAULT false);
GRANT SELECT ON public.access_grants TO authenticated; GRANT ALL ON public.access_grants TO service_role;
ALTER TABLE public.access_grants ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_access ON public.access_grants FOR SELECT TO authenticated USING (user_id=(select auth.uid()));
CREATE TABLE public.clothing_inventory (user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, piece_key text NOT NULL, quantity integer NOT NULL DEFAULT 0 CHECK (quantity>=0), PRIMARY KEY(user_id,piece_key));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.clothing_inventory TO authenticated; GRANT ALL ON public.clothing_inventory TO service_role;
ALTER TABLE public.clothing_inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_clothes ON public.clothing_inventory FOR ALL TO authenticated USING (user_id=(select auth.uid())) WITH CHECK (user_id=(select auth.uid()));
CREATE TABLE public.shopping_templates (id text PRIMARY KEY, item jsonb NOT NULL);
GRANT SELECT ON public.shopping_templates TO anon, authenticated; GRANT ALL ON public.shopping_templates TO service_role;
ALTER TABLE public.shopping_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_templates ON public.shopping_templates FOR SELECT TO anon, authenticated USING (true);
CREATE TABLE public.shopping_items (user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, item_key text NOT NULL, item jsonb NOT NULL, deleted boolean NOT NULL DEFAULT false, PRIMARY KEY(user_id,item_key));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shopping_items TO authenticated; GRANT ALL ON public.shopping_items TO service_role;
ALTER TABLE public.shopping_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_shopping ON public.shopping_items FOR ALL TO authenticated USING (user_id=(select auth.uid())) WITH CHECK (user_id=(select auth.uid()));
CREATE FUNCTION public.create_enxoval_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$ BEGIN INSERT INTO public.profiles(id) VALUES(new.id); RETURN new; END; $$;
REVOKE EXECUTE ON FUNCTION public.create_enxoval_profile() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER create_enxoval_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_enxoval_profile();
INSERT INTO public.profiles(id) SELECT id FROM auth.users ON CONFLICT DO NOTHING;
INSERT INTO public.shopping_templates(id,item) VALUES
('base-1','{"id":"base-1","category":"Roupas","name":"Roupas RN + P (peças)","quantity":36,"priority":"Essencial","phase":1,"price":22,"note":"Lave tudo com sabão neutro antes do parto","status":"Pendente","clothing_phase":1,"custom":false}'::jsonb),
('base-2','{"id":"base-2","category":"Roupas","name":"Roupas M + G (peças)","quantity":35,"priority":"Essencial","phase":2,"price":25,"note":"Compre depois ou peça no chá de bebê","status":"Pendente","clothing_phase":2,"custom":false}'::jsonb),
('base-3','{"id":"base-3","category":"Higiene/Banho","name":"Banheira simples","quantity":1,"priority":"Essencial","phase":1,"price":80,"note":"Dispensa suporte e trocador acoplados","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-4','{"id":"base-4","category":"Higiene/Banho","name":"Toalha de banho com capuz","quantity":2,"priority":"Essencial","phase":1,"price":40,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-5','{"id":"base-5","category":"Higiene/Banho","name":"Fraldas RN (pacote)","quantity":2,"priority":"Essencial","phase":1,"price":35,"note":"Compre pouco: o bebê pode nascer grande","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-6','{"id":"base-6","category":"Higiene/Banho","name":"Fraldas P (pacote)","quantity":3,"priority":"Essencial","phase":2,"price":40,"note":"Compre quando souber o peso","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-7','{"id":"base-7","category":"Higiene/Banho","name":"Lenço umedecido sem perfume (pacote)","quantity":3,"priority":"Essencial","phase":1,"price":15,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-8','{"id":"base-8","category":"Higiene/Banho","name":"Sabonete líquido neutro","quantity":1,"priority":"Essencial","phase":1,"price":25,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-9','{"id":"base-9","category":"Higiene/Banho","name":"Pomada para assadura","quantity":1,"priority":"Essencial","phase":1,"price":30,"note":"Peça a indicação do pediatra","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-10','{"id":"base-10","category":"Higiene/Banho","name":"Cortador de unha ou lixa para bebê","quantity":1,"priority":"Essencial","phase":1,"price":20,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-11','{"id":"base-11","category":"Higiene/Banho","name":"Termômetro clínico digital","quantity":1,"priority":"Essencial","phase":1,"price":40,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-12','{"id":"base-12","category":"Higiene/Banho","name":"Panos multiuso (fraldinhas de pano)","quantity":6,"priority":"Essencial","phase":1,"price":12,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-13','{"id":"base-13","category":"Quarto/Sono","name":"Berço com certificação do Inmetro","quantity":1,"priority":"Essencial","phase":1,"price":700,"note":"Liso e sem enfeites","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-14','{"id":"base-14","category":"Quarto/Sono","name":"Colchão firme, do tamanho exato do berço","quantity":1,"priority":"Essencial","phase":1,"price":250,"note":"Sem vão entre o colchão e a grade","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-15','{"id":"base-15","category":"Quarto/Sono","name":"Lençol com elástico","quantity":3,"priority":"Essencial","phase":1,"price":40,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-16','{"id":"base-16","category":"Quarto/Sono","name":"Saco de dormir (sleep sack) para a estação","quantity":2,"priority":"Opcional","phase":1,"price":90,"note":"Alternativa a cobertas soltas no berço","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-17','{"id":"base-17","category":"Quarto/Sono","name":"Cômoda com trocador, ou trocador portátil","quantity":1,"priority":"Opcional","phase":1,"price":400,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-18','{"id":"base-18","category":"Quarto/Sono","name":"Luz noturna de luz baixa","quantity":1,"priority":"Opcional","phase":1,"price":40,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-19','{"id":"base-19","category":"Quarto/Sono","name":"Babá eletrônica simples (só áudio)","quantity":1,"priority":"Opcional","phase":2,"price":200,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-20','{"id":"base-20","category":"Amamentação","name":"Sutiã de amamentação","quantity":3,"priority":"Essencial","phase":1,"price":60,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-21','{"id":"base-21","category":"Amamentação","name":"Camisola ou pijama aberto na frente","quantity":2,"priority":"Essencial","phase":1,"price":70,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-22','{"id":"base-22","category":"Amamentação","name":"Absorvente de seio (caixa)","quantity":1,"priority":"Opcional","phase":1,"price":30,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-23','{"id":"base-23","category":"Amamentação","name":"Almofada de amamentação","quantity":1,"priority":"Opcional","phase":1,"price":120,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-24','{"id":"base-24","category":"Amamentação","name":"Poltrona ou cadeira com apoio para a madrugada","quantity":1,"priority":"Opcional","phase":2,"price":600,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-25','{"id":"base-25","category":"Amamentação","name":"Creme de lanolina para os mamilos","quantity":1,"priority":"Opcional","phase":2,"price":45,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-26','{"id":"base-26","category":"Amamentação","name":"Bomba tira-leite manual","quantity":1,"priority":"Opcional","phase":2,"price":100,"note":"Compre só se precisar","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-27','{"id":"base-27","category":"Amamentação","name":"Potes ou saquinhos para armazenar leite","quantity":1,"priority":"Opcional","phase":2,"price":40,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-28','{"id":"base-28","category":"Amamentação","name":"Mamadeira com bico","quantity":2,"priority":"Opcional","phase":2,"price":40,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-29','{"id":"base-29","category":"Passeio","name":"Bebê-conforto ou cadeirinha de carro (Inmetro)","quantity":1,"priority":"Essencial","phase":1,"price":600,"note":"Obrigatório por lei, inclusive na saída da maternidade","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-30','{"id":"base-30","category":"Passeio","name":"Carrinho leve e dobrável","quantity":1,"priority":"Essencial","phase":2,"price":600,"note":"Muita gente ganha no chá","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-31','{"id":"base-31","category":"Passeio","name":"Sling ou canguru ergonômico","quantity":1,"priority":"Opcional","phase":2,"price":150,"note":"","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb),
('base-32','{"id":"base-32","category":"Passeio","name":"Bolsa de passeio","quantity":1,"priority":"Opcional","phase":1,"price":100,"note":"Uma mochila que você já tem serve","status":"Pendente","clothing_phase":null,"custom":false}'::jsonb);