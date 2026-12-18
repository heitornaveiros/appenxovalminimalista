// Regras de leitura e gravação do enxoval, usadas pelo app web (server functions) e pelo app de celular (/api/public).
import type {SupabaseClient} from '@supabase/supabase-js';
import {z} from 'zod';
import type {Database} from '@/integrations/supabase/types';
import type {Item,Profile} from './enxoval';
import type {MotivoBloqueio} from './access-rules';
import {getAcesso,requireAcesso} from './access.server';

export type Db=SupabaseClient<Database>;
/** Falha esperada de uma regra do app; o status é usado pelas rotas do celular. */
export class RegraError extends Error{
 readonly status:number;
 constructor(message:string,status=400){super(message);this.name='RegraError';this.status=status;}
}
export type Workspace={profile:Profile;items:Item[];inventory:Record<string,number>;locked:boolean;isAdmin:boolean;acessoExpiraEm:string|null;motivoBloqueio:MotivoBloqueio|null};
export type ProfileInput={due_date:string|null;birth_month:number;birth_year:number;laundry_factor:number;budget:number;climate:('Quente'|'Frio')[];consent:boolean};
const climateSchema=z.array(z.enum(['Quente','Frio'])).length(12);

export async function loadWorkspace(db:Db,userId:string,email:unknown):Promise<Workspace>{
 const [p,t,i,c,a]=await Promise.all([
  db.from('profiles').select('id,due_date,birth_month,birth_year,laundry_factor,budget,climate,consent_at').eq('id',userId).single(),
  db.from('shopping_templates').select('id,item').order('id').limit(100),
  db.from('shopping_items').select('item_key,item,deleted').eq('user_id',userId).order('item_key').limit(1000),
  db.from('clothing_inventory').select('piece_key,quantity').eq('user_id',userId).order('piece_key').limit(24),
  getAcesso(email),
 ]);
 if(p.error||t.error||i.error||c.error)throw new Error('Não foi possível carregar seu enxoval. Tente novamente.');
 if(!p.data)throw new RegraError('Perfil não encontrado.',404);
 const profile={...p.data,climate:climateSchema.parse(p.data.climate),purchased_access:a.principal} as Profile;
 const locked=!a.principal;
 const overrides=new Map((i.data??[]).map(row=>[row.item_key,row]));
 const items=(t.data??[]).sort((x,y)=>Number(x.id.replace('base-',''))-Number(y.id.replace('base-',''))).filter(row=>!overrides.get(row.id)?.deleted).map(row=>(overrides.get(row.id)?.item??row.item) as unknown as Item);
 const ids=new Set((t.data??[]).map(r=>r.id));
 for(const row of i.data??[])if(!ids.has(row.item_key)&&!row.deleted)items.push(row.item as unknown as Item);
 return {profile,items:locked?[]:items,inventory:locked?{}:Object.fromEntries((c.data??[]).map(r=>[r.piece_key,r.quantity])),locked,isAdmin:a.isAdmin,acessoExpiraEm:a.expiraEm,motivoBloqueio:a.motivo};
}
export async function saveProfileFor(db:Db,userId:string,data:ProfileInput){
 const old=await db.from('profiles').select('consent_at').eq('id',userId).single();
 if(old.error)throw new Error('Não foi possível carregar seu perfil.');
 if(!old.data.consent_at&&!data.consent)throw new RegraError('Precisamos do seu consentimento para personalizar o enxoval.');
 const {consent:_consent,...fields}=data;
 if(fields.due_date){const due=new Date(`${fields.due_date}T12:00:00`);if(Number.isNaN(due.getTime()))throw new RegraError('Escolha uma data válida.');fields.birth_month=due.getMonth()+1;fields.birth_year=due.getFullYear();}
 const {error}=await db.from('profiles').update({...fields,consent_at:old.data.consent_at??new Date().toISOString()}).eq('id',userId);
 if(error)throw new Error('Não foi possível salvar seu perfil.');return {ok:true as const};
}
async function requirePerfil(db:Db,userId:string){
 const {data:p,error}=await db.from('profiles').select('consent_at').eq('id',userId).single();
 if(error||!p?.consent_at)throw new RegraError('Conclua seu perfil primeiro.',409);
}
export async function saveInventoryFor(db:Db,userId:string,email:unknown,data:{key:string;quantity:number}){
 await requirePerfil(db,userId);
 await requireAcesso(email);
 const {error}=await db.from('clothing_inventory').upsert({user_id:userId,piece_key:data.key,quantity:data.quantity});if(error)throw new Error('Não foi possível salvar o contador.');return {ok:true as const};
}
export async function saveItemFor(db:Db,userId:string,email:unknown,data:{item:Item;deleted:boolean}){
 await requirePerfil(db,userId);
 await requireAcesso(email);
 const template=await db.from('shopping_templates').select('item').eq('id',data.item.id).maybeSingle();if(template.error)throw new Error('Não foi possível conferir o item.');
 let item=data.item;
 if(template.data){const base=template.data.item as unknown as Item;if(data.deleted)throw new RegraError('Só é possível remover itens próprios.');item={...item,custom:false,clothing_phase:base.clothing_phase};if(base.clothing_phase)item={...item,quantity:base.quantity,phase:base.phase};}else{item={...item,custom:true,clothing_phase:null};}
 const {error}=await db.from('shopping_items').upsert({user_id:userId,item_key:item.id,item,deleted:data.deleted});if(error)throw new Error('Não foi possível salvar o item.');return {ok:true as const};
}
