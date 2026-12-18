import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
export type {AudioView,ComplementoView} from './content.server';
import type {AudioView,ComplementoView} from './content.server';

// As regras ficam em content.server.ts, compartilhadas com as rotas do app de celular.
export const getAnti=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {loadAnti}=await import('./content.server');return loadAnti(context.supabase,context.userId,context.claims.email);
});
export const saveAnti=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(i=>z.object({item:z.number().int().min(1).max(15),decisao:z.enum(['evitar','tenho','decidindo']),preco:z.number().min(0).max(1000000).nullable()}).parse(i)).handler(async({data,context})=>{
 const {saveAntiFor}=await import('./content.server');return saveAntiFor(context.supabase,context.userId,context.claims.email,data);
});
export const getAudios=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context}):Promise<AudioView[]>=>{
 const {loadAudios}=await import('./content.server');return loadAudios(context.supabase,context.userId,context.claims.email);
});
export const setOuvido=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(i=>z.object({id:z.string().uuid(),ouvido:z.boolean()}).parse(i)).handler(async({data,context})=>{
 const {setOuvidoFor}=await import('./content.server');return setOuvidoFor(context.supabase,context.userId,context.claims.email,data);
});
export const getBiblioteca=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context}):Promise<{guia:string|null;complementos:ComplementoView[]}>=>{
 const {loadBiblioteca}=await import('./content.server');return loadBiblioteca(context.supabase,context.claims.email);
});
