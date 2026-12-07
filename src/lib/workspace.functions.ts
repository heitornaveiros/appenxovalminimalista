import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import type { Item, Profile } from './enxoval';

export type Workspace = {profile:Profile; items:Item[]; inventory:Record<string,number>; locked:boolean; isAdmin:boolean; acessoExpiraEm:string|null; motivoBloqueio:import('./access-rules').MotivoBloqueio|null};
const climateSchema=z.array(z.enum(['Quente','Frio'])).length(12);
export const profileSchema=z.object({due_date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),birth_month:z.number().int().min(1).max(12),birth_year:z.number().int().min(2020).max(2100),laundry_factor:z.union([z.literal(0.8),z.literal(1),z.literal(1.25)]),budget:z.number().min(0).max(10000000),climate:climateSchema,consent:z.boolean()});
export const itemSchema=z.object({id:z.string().min(1).max(80),category:z.enum(['Roupas','Higiene/Banho','Quarto/Sono','Amamentação','Passeio']),name:z.string().trim().min(1).max(180),quantity:z.number().int().min(0).max(100000),priority:z.enum(['Essencial','Opcional']),phase:z.number().int().min(1).max(2),price:z.number().min(0).max(10000000),note:z.string().max(2000),status:z.enum(['Pendente','Comprado','Ganho em Chá de Bebê']),clothing_phase:z.number().int().min(1).max(2).nullable(),custom:z.boolean()});

export const getWorkspace=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context}):Promise<Workspace>=>{
 const [p,t,i,c,a]=await Promise.all([
  context.supabase.from('profiles').select('id,due_date,birth_month,birth_year,laundry_factor,budget,climate,consent_at').eq('id',context.userId).single(),
  context.supabase.from('shopping_templates').select('id,item').order('id').limit(100),
  context.supabase.from('shopping_items').select('item_key,item,deleted').eq('user_id',context.userId).order('item_key').limit(1000),
  context.supabase.from('clothing_inventory').select('piece_key,quantity').eq('user_id',context.userId).order('piece_key').limit(24),
  import('./access.server').then(m=>m.getAcesso(context.claims.email)),
 ]);
 if(p.error||t.error||i.error||c.error)throw new Error('Não foi possível carregar seu enxoval. Tente novamente.');
 if(!p.data)throw new Error('Perfil não encontrado.');
 const profile={...p.data,climate:climateSchema.parse(p.data.climate),purchased_access:a.principal} as Profile;
 const locked=!a.principal;
 const overrides=new Map((i.data??[]).map(row=>[row.item_key,row]));
 const items=(t.data??[]).sort((x,y)=>Number(x.id.replace('base-',''))-Number(y.id.replace('base-',''))).filter(row=>!overrides.get(row.id)?.deleted).map(row=>(overrides.get(row.id)?.item??row.item) as unknown as Item);
 const ids=new Set((t.data??[]).map(r=>r.id));
 for(const row of i.data??[])if(!ids.has(row.item_key)&&!row.deleted)items.push(row.item as unknown as Item);
 return {profile,items:locked?[]:items,inventory:locked?{}:Object.fromEntries((c.data??[]).map(r=>[r.piece_key,r.quantity])),locked,isAdmin:a.isAdmin,acessoExpiraEm:a.expiraEm,motivoBloqueio:a.motivo};
});
export const saveProfile=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>profileSchema.parse(input)).handler(async({data,context})=>{
 const old=await context.supabase.from('profiles').select('consent_at').eq('id',context.userId).single();
 if(old.error)throw new Error('Não foi possível carregar seu perfil.');
 if(!old.data.consent_at&&!data.consent)throw new Error('Precisamos do seu consentimento para personalizar o enxoval.');
 const {consent,...fields}=data;
 if(fields.due_date){const due=new Date(`${fields.due_date}T12:00:00`);if(Number.isNaN(due.getTime()))throw new Error('Escolha uma data válida.');fields.birth_month=due.getMonth()+1;fields.birth_year=due.getFullYear();}
 const {error}=await context.supabase.from('profiles').update({...fields,consent_at:old.data.consent_at??new Date().toISOString()}).eq('id',context.userId);
 if(error)throw new Error('Não foi possível salvar seu perfil.');return {ok:true};
});
export const saveInventory=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>z.object({key:z.string().regex(/^(RN|P|M|G)-[0-5]$/),quantity:z.number().int().min(0).max(100000)}).parse(input)).handler(async({data,context})=>{
 const {data:p,error:pe}=await context.supabase.from('profiles').select('consent_at').eq('id',context.userId).single();if(pe||!p?.consent_at)throw new Error('Conclua seu perfil primeiro.');
 {const {requireAcesso}=await import('./access.server');await requireAcesso(context.claims.email);}
 const {error}=await context.supabase.from('clothing_inventory').upsert({user_id:context.userId,piece_key:data.key,quantity:data.quantity});if(error)throw new Error('Não foi possível salvar o contador.');return {ok:true};
});
export const saveItem=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>z.object({item:itemSchema,deleted:z.boolean().default(false)}).parse(input)).handler(async({data,context})=>{
 const {data:p}=await context.supabase.from('profiles').select('consent_at').eq('id',context.userId).single();if(!p?.consent_at)throw new Error('Conclua seu perfil primeiro.');
 {const {requireAcesso}=await import('./access.server');await requireAcesso(context.claims.email);}
 const template=await context.supabase.from('shopping_templates').select('item').eq('id',data.item.id).maybeSingle();if(template.error)throw new Error('Não foi possível conferir o item.');
 let item=data.item;
 if(template.data){const base=template.data.item as unknown as Item;if(data.deleted)throw new Error('Só é possível remover itens próprios.');item={...item,custom:false,clothing_phase:base.clothing_phase};if(base.clothing_phase)item={...item,quantity:base.quantity,phase:base.phase};}else{item={...item,custom:true,clothing_phase:null};}
 const {error}=await context.supabase.from('shopping_items').upsert({user_id:context.userId,item_key:item.id,item,deleted:data.deleted});if(error)throw new Error('Não foi possível salvar o item.');return {ok:true};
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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const {data,error}=await (supabaseAdmin as any).from('compradores').select('email,nome,status,produtos,criado_em,acesso_iniciado_em,acesso_expira_em').eq('email',email.toLowerCase()).maybeSingle();
  if(error)throw new Error('Não foi possível reunir seus dados. Tente novamente.');
  compra=data??null;
 }
 return {exportado_em:new Date().toISOString(),conta:{email:typeof email==='string'?email:null},perfil:perfil.data,compra,roupas_ja_tenho:roupas.data,itens_de_compra:compras.data,anti_enxoval:anti.data,audios_ouvidos:ouvidos.data};
});
export const deleteMyAccount=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>z.object({confirmation:z.literal('EXCLUIR')}).parse(input)).handler(async({context})=>{
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {error}=await supabaseAdmin.auth.admin.deleteUser(context.userId);if(error)throw new Error('Não foi possível excluir sua conta. Tente novamente.');return {ok:true};
});