import {describe,it,expect} from 'vitest';
import {antiSummary} from '@/lib/anti-enxoval';
import {hasPrincipal} from '@/lib/access-rules';
import {aplicarEvento,mapearPayload} from '@/lib/webhook';
import {webhookAuthorized} from '@/lib/webhook-auth';
describe('Parte 2',()=>{
 it('segredo errado ou ausente não autoriza o webhook',()=>{
 expect(webhookAuthorized('test-only-secret','wrong-secret')).toBe(false);
 expect(webhookAuthorized(undefined,'anything')).toBe(false);
 expect(webhookAuthorized('test-only-secret','test-only-secret')).toBe(true);
 });
 it('potencial de economia inicial é R$ 4.510',()=>expect(antiSummary({}).potencial).toBe(4510));
 it('evitar item 1 confirma R$ 400',()=>expect(antiSummary({1:{decisao:'evitar',preco:null}}).confirmada).toBe(400));
 it('preço editado entra na economia',()=>expect(antiSummary({1:{decisao:'evitar',preco:350}}).confirmada).toBe(350));
 it('acesso livre falso exige compra ativa principal',()=>{
 expect(hasPrincipal(false,null)).toBe(false);
 expect(hasPrincipal(false,{status:'bloqueado',produtos:['principal']})).toBe(false);
 expect(hasPrincipal(false,{status:'ativo',produtos:['mala']})).toBe(false);
 expect(hasPrincipal(false,{status:'ativo',produtos:['principal']})).toBe(true);
 });
 it('acesso livre pula checagem de compra',()=>expect(hasPrincipal(true,null)).toBe(true));
 it('reembolso bloqueia acesso no próximo carregamento',()=>{
 const atual={status:'ativo' as const,produtos:['principal','mala']};
 const next=aplicarEvento(atual,mapearPayload({email:'cliente@example.com',evento:'reembolso',produtos:['principal']}));
 expect(next.status).toBe('reembolsado');expect(hasPrincipal(false,next)).toBe(false);
 });
 it('compra aprovada normaliza email e adiciona produtos sem duplicar',()=>{
 const ev=mapearPayload({email:'CLIENTE@example.com',evento:'compra_aprovada',produtos:['principal']});
 expect(ev.email).toBe('cliente@example.com');expect(aplicarEvento({status:'ativo',produtos:['principal']},ev).produtos).toEqual(['principal']);
 });
});
