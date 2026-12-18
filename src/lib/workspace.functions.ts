import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';

export type {Workspace} from './workspace.server';
import type {Workspace} from './workspace.server';
const climateSchema=z.array(z.enum(['Quente','Frio'])).length(12);
export const profileSchema=z.object({due_date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),birth_month:z.number().int().min(1).max(12),birth_year:z.number().int().min(2020).max(2100),laundry_factor:z.union([z.literal(0.8),z.literal(1),z.literal(1.25)]),budget:z.number().min(0).max(10000000),climate:climateSchema,consent:z.boolean()});
export const itemSchema=z.object({id:z.string().min(1).max(80),category:z.enum(['Roupas','Higiene/Banho','Quarto/Sono','Amamentação','Passeio']),name:z.string().trim().min(1).max(180),quantity:z.number().int().min(0).max(100000),priority:z.enum(['Essencial','Opcional']),phase:z.number().int().min(1).max(2),price:z.number().min(0).max(10000000),note:z.string().max(2000),status:z.enum(['Pendente','Comprado','Ganho em Chá de Bebê']),clothing_phase:z.number().int().min(1).max(2).nullable(),custom:z.boolean()});

// As regras ficam em workspace.server.ts, compartilhadas com as rotas do app de celular.
export const getWorkspace=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context}):Promise<Workspace>=>{
 const {loadWorkspace}=await import('./workspace.server');return loadWorkspace(context.supabase,context.userId,context.claims.email);
});
export const saveProfile=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>profileSchema.parse(input)).handler(async({data,context})=>{
 const {saveProfileFor}=await import('./workspace.server');return saveProfileFor(context.supabase,context.userId,data);
});
export const saveInventory=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>z.object({key:z.string().regex(/^(RN|P|M|G)-[0-5]$/),quantity:z.number().int().min(0).max(100000)}).parse(input)).handler(async({data,context})=>{
 const {saveInventoryFor}=await import('./workspace.server');return saveInventoryFor(context.supabase,context.userId,context.claims.email,data);
});
export const saveItem=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>z.object({item:itemSchema,deleted:z.boolean().default(false)}).parse(input)).handler(async({data,context})=>{
 const {saveItemFor}=await import('./workspace.server');return saveItemFor(context.supabase,context.userId,context.claims.email,data);
});
/**
 * LGPD: exporta todos os dados da conta. Não exige acesso ativo (spec: disponível mesmo com o acesso encerrado).
 * Tabelas do usuário são lidas pelo cliente com RLS; o registro de compra, pelo servidor, filtrado pelo e-mail verificado.
 */
export const exportMyData=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const db=context.supabase;const uid=context.userId;
 const [perfil,roupas,compras,anti,ouvidos]=await Promise.all([
  db.from('profiles').select('due_date,birth_month,birth_year,laundry_factor,budget,climate,consent_at,created_at').eq('id',uid).maybeSingle(),
  db.from('clothing_inventory').select('piece_key,quantity').eq('user_id',uid).limit(1000),
  db.from('shopping_items').select('item_key,item,deleted').eq('user_id',uid).limit(5000),
  db.from('anti_decisoes').select('item_key,decisao,preco').eq('user_id',uid).limit(100),
  db.from('audio_ouvidos').select('audio_id,criado_em').eq('user_id',uid).limit(100),
 ]);
 if(perfil.error||roupas.error||compras.error||anti.error||ouvidos.error)throw new Error('Não foi possível reunir seus dados. Tente novamente.');
 type Compra={email:string;nome:string;status:string;produtos:string[];criado_em:string;acesso_iniciado_em:string|null;acesso_expira_em:string|null};
 let compra:Compra|null=null;const email=context.claims.email;
 if(typeof email==='string'&&email){
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data,error}=await supabaseAdmin.from('compradores').select('email,nome,status,produtos,criado_em,acesso_iniciado_em,acesso_expira_em').eq('email',email.toLowerCase()).maybeSingle();
  if(error)throw new Error('Não foi possível reunir seus dados. Tente novamente.');
  compra=data??null;
 }
 return {exportado_em:new Date().toISOString(),conta:{email:typeof email==='string'?email:null},perfil:perfil.data,compra,roupas_ja_tenho:roupas.data,itens_de_compra:compras.data,anti_enxoval:anti.data,audios_ouvidos:ouvidos.data};
});
export const deleteMyAccount=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>z.object({confirmation:z.literal('EXCLUIR')}).parse(input)).handler(async({context})=>{
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {error}=await supabaseAdmin.auth.admin.deleteUser(context.userId);if(error)throw new Error('Não foi possível excluir sua conta. Tente novamente.');return {ok:true};
});