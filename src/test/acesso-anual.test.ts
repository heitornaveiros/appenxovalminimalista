import {describe,it,expect} from 'vitest';
import {hasPrincipal,motivoBloqueio} from '@/lib/access-rules';
import {aplicarEvento,mapearPayload,type EstadoComprador} from '@/lib/webhook';
import {webhookAuthorized} from '@/lib/webhook-auth';

// Critérios de aceite do acesso (docs/app-spec.md, a–f).
const t0=new Date('2027-01-10T12:00:00Z');
const ev=(id:string,evento:'compra_aprovada'|'reembolso'='compra_aprovada',produtos:string[]=['principal'])=>
 mapearPayload({email:'cliente@example.com',evento,produtos,transacao_id:id});
const dias=(c:EstadoComprador,de:Date)=>(new Date(c.acesso_expira_em!).getTime()-de.getTime())/86_400_000;

describe('Acesso anual',()=>{
 it('a) compra aprovada define a expiração em 365 dias',()=>{
  const c=aplicarEvento(null,ev('t1'),t0);
  expect(c.status).toBe('ativo');expect(c.acesso_iniciado_em).toBe(t0.toISOString());expect(dias(c,t0)).toBe(365);
  expect(hasPrincipal(false,c,t0)).toBe(true);
 });
 it('b) nova compra com acesso ativo soma 365 dias ao fim atual',()=>{
  const c1=aplicarEvento(null,ev('t1'),t0);
  const c2=aplicarEvento(c1,ev('t2'),new Date('2027-06-01T00:00:00Z'));
  expect(dias(c2,t0)).toBe(730);expect(c2.acesso_iniciado_em).toBe(c1.acesso_iniciado_em);
 });
 it('c) o mesmo evento gera a mesma chave de idempotência; compra e reembolso da venda não colidem',()=>{
  expect(ev('v9').transacao_id).toBe(ev('v9').transacao_id);
  expect(ev('v9').transacao_id).not.toBe(ev('v9','reembolso').transacao_id);
  expect(()=>mapearPayload({email:'a@b.com',evento:'compra_aprovada',produtos:['principal']})).toThrow();
 });
 it('d) depois de expirar não há acesso, o motivo é "expirado" e nova compra recomeça de agora',()=>{
  const c1=aplicarEvento(null,ev('t1'),t0);const depois=new Date('2028-02-01T00:00:00Z');
  expect(hasPrincipal(false,c1,depois)).toBe(false);expect(motivoBloqueio(false,c1,depois)).toBe('expirado');
  const c2=aplicarEvento(c1,ev('t2'),depois);
  expect(dias(c2,depois)).toBe(365);expect(c2.acesso_iniciado_em).toBe(depois.toISOString());
 });
 it('e) reembolso do principal bloqueia na hora',()=>{
  const c1=aplicarEvento(null,ev('t1',undefined,['principal','mala']),t0);
  const c2=aplicarEvento(c1,ev('t1','reembolso'),t0);
  expect(c2.status).toBe('reembolsado');expect(c2.acesso_expira_em).toBe(t0.toISOString());
  expect(hasPrincipal(false,c2,t0)).toBe(false);expect(motivoBloqueio(false,c2,t0)).toBe('reembolsado');
  expect(c2.produtos).toEqual(['mala']);
 });
 it('e) reembolso sem produtos informados também encerra o acesso',()=>{
  const c1=aplicarEvento(null,ev('t1'),t0);
  expect(hasPrincipal(false,aplicarEvento(c1,ev('t1','reembolso',[]),t0),t0)).toBe(false);
 });
 it('f) segredo errado no webhook não autoriza',()=>{
  expect(webhookAuthorized('test-only-secret','outro')).toBe(false);
  expect(webhookAuthorized('test-only-secret',null)).toBe(false);
 });
 it('bump comprado depois adiciona o produto sem mexer no prazo',()=>{
  const c1=aplicarEvento(null,ev('t1'),t0);
  const c2=aplicarEvento(c1,ev('t2',undefined,['farmacinha']),new Date('2027-03-01T00:00:00Z'));
  expect(c2.produtos).toEqual(['principal','farmacinha']);expect(c2.acesso_expira_em).toBe(c1.acesso_expira_em);
 });
 it('bump sozinho não libera o app',()=>{
  const c=aplicarEvento(null,ev('t1',undefined,['mala']),t0);
  expect(c.produtos).toEqual(['mala']);expect(hasPrincipal(false,c,t0)).toBe(false);expect(motivoBloqueio(false,c,t0)).toBe('sem_compra');
 });
 it('reembolso só do bump retira o bump e mantém o acesso',()=>{
  const c1=aplicarEvento(null,ev('t1',undefined,['principal','mala']),t0);
  const c2=aplicarEvento(c1,ev('t1','reembolso',['mala']),t0);
  expect(c2.status).toBe('ativo');expect(c2.produtos).toEqual(['principal']);expect(hasPrincipal(false,c2,t0)).toBe(true);
 });
 it('comprador bloqueado continua bloqueado mesmo comprando de novo',()=>{
  const c1={...aplicarEvento(null,ev('t1'),t0),status:'bloqueado' as const};
  const c2=aplicarEvento(c1,ev('t2'),t0);
  expect(c2.status).toBe('bloqueado');expect(hasPrincipal(false,c2,t0)).toBe(false);
 });
 it('nunca comprou: motivo "sem_compra"',()=>expect(motivoBloqueio(false,null,t0)).toBe('sem_compra'));
});
