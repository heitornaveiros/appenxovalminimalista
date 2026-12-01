DROP POLICY IF EXISTS public_templates ON public.shopping_templates;
REVOKE SELECT ON public.shopping_templates FROM anon;
CREATE POLICY signed_in_templates ON public.shopping_templates FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);