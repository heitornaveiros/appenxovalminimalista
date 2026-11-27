import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { ACESSO_LIVRE } from '@/config';
import type { Item, Profile } from './enxoval';

export type Workspace = {profile:Profile; items:Item[]; inventory:Record<string,number>; locked:boolean};
const climateSchema=z.array(z.enum(['Quente','Frio'])).length(12);
export const profileSchema=z.object({due_date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),birth_month:z.number().int().min(1).max(12),birth_year:z.number().int().min(2020).max(2100),laundry_factor:z.union([z.literal(0.8),z.literal(1),z.literal(1.25)]),budget:z.number().min(0).max(10000000),climate:climateSchema,consent:z.boolean()});
export const itemSchema=z.object({id:z.string().min(1).max(80),category:z.enum(['Roupas','Higiene/Banho','Quarto/Sono','Amamentação','Passeio']),name:z.string().trim().min(1).max(180),quantity:z.number().int().min(0).max(100000),priority:z.enum(['Essencial','Opcional']),phase:z.number().int().min(1).max(2),price:z.number().min(0).max(10000000),note:z.string().max(2000),status:z.enum(['Pendente','Comprado','Ganho em Chá de Bebê']),clothing_phase:z.number().int().min(1).max(2).nullable(),custom:z.boolean()});

export const getWorkspace=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context}):Promise<Workspace>=>{
 const [p,t,i,c,a]=await Promise.all([
  context.supabase.from('profiles').select('id,due_date,birth_month,birth_year,laundry_factor,budget,climate,consent_at').eq('id',context.userId).single(),
  context.supabase.from('shopping_templates').select('id,item').order('id').limit(100),
  context.supabase.from('shopping_items').select('item_key,item,deleted').eq('user_id',context.userId).order('item_key').limit(1000),
  context.supabase.from('clothing_inventory').select('piece_key,quantity').eq('user_id',context.userId).order('piece_key').limit(24),
  context.supabase.from('access_grants').select('purchased_access').eq('user_id',context.userId).maybeSingle(),
 ]);
 if(p.error||t.error||i.error||c.error||a.error)throw new Error('Não foi possível carregar seu enxoval. Tente novamente.');
 if(!p.data)throw new Error('Perfil não encontrado.');
 const profile={...p.data,climate:climateSchema.parse(p.data.climate),purchased_access:a.data?.purchased_access??false} as Profile;
 const locked=!ACESSO_LIVRE&&!profile.purchased_access;
 const overrides=new Map((i.data??[]).map(row=>[row.item_key,row]));
 const items=(t.data??[]).sort((x,y)=>Number(x.id.replace('base-',''))-Number(y.id.replace('base-',''))).filter(row=>!overrides.get(row.id)?.deleted).map(row=>(overrides.get(row.id)?.item??row.item) as unknown as Item);
 const ids=new Set((t.data??[]).map(r=>r.id));
 for(const row of i.data??[])if(!ids.has(row.item_key)&&!row.deleted)items.push(row.item as unknown as Item);
 return {profile,items:locked?[]:items,inventory:locked?{}:Object.fromEntries((c.data??[]).map(r=>[r.piece_key,r.quantity])),locked};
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
 if(!ACESSO_LIVRE){const a=await context.supabase.from('access_grants').select('purchased_access').eq('user_id',context.userId).maybeSingle();if(!a.data?.purchased_access)throw new Error('Acesso não liberado.');}
 const {error}=await context.supabase.from('clothing_inventory').upsert({user_id:context.userId,piece_key:data.key,quantity:data.quantity});if(error)throw new Error('Não foi possível salvar o contador.');return {ok:true};
});
export const saveItem=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>z.object({item:itemSchema,deleted:z.boolean().default(false)}).parse(input)).handler(async({data,context})=>{
 const {data:p}=await context.supabase.from('profiles').select('consent_at').eq('id',context.userId).single();if(!p?.consent_at)throw new Error('Conclua seu perfil primeiro.');
 if(!ACESSO_LIVRE){const a=await context.supabase.from('access_grants').select('purchased_access').eq('user_id',context.userId).maybeSingle();if(!a.data?.purchased_access)throw new Error('Acesso não liberado.');}
 const template=await context.supabase.from('shopping_templates').select('item').eq('id',data.item.id).maybeSingle();if(template.error)throw new Error('Não foi possível conferir o item.');
 let item=data.item;
 if(template.data){const base=template.data.item as unknown as Item;if(data.deleted)throw new Error('Só é possível remover itens próprios.');item={...item,custom:false,clothing_phase:base.clothing_phase};if(base.clothing_phase)item={...item,quantity:base.quantity,phase:base.phase};}else{item={...item,custom:true,clothing_phase:null};}
 const {error}=await context.supabase.from('shopping_items').upsert({user_id:context.userId,item_key:item.id,item,deleted:data.deleted});if(error)throw new Error('Não foi possível salvar o item.');return {ok:true};
});
export const deleteMyAccount=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>z.object({confirmation:z.literal('EXCLUIR')}).parse(input)).handler(async({context})=>{
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {error}=await supabaseAdmin.auth.admin.deleteUser(context.userId);if(error)throw new Error('Não foi possível excluir sua conta. Tente novamente.');return {ok:true};
});