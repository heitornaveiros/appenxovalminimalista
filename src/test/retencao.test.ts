import {describe,it,expect} from 'vitest';
import {deveApagarDados} from '@/lib/access-rules';
import {executarRetencao,type DepsRetencao} from '@/lib/retencao';

const agora=new Date('2027-06-01T12:00:00Z');
const haDias=(d:number)=>new Date(agora.getTime()-d*86_400_000).toISOString();

function deps(compradores:{email:string;acesso_expira_em:string|null}[],usuarios:{id:string;email:string}[],falhar:string[]=[]){
 const apagados:string[]=[];
 const d:DepsRetencao={
  listarExpirados:async corte=>compradores.filter(c=>c.acesso_expira_em&&new Date(c.acesso_expira_em)<corte),
  listarUsuarios:async pagina=>usuarios.slice((pagina-1)*2,pagina*2),
  apagarUsuario:async id=>{if(falhar.includes(id))throw new Error('falhou');apagados.push(id);},
  isAdmin:email=>email==='admin@example.com',
 };
 return {d,apagados};
}

describe('Retenção de 90 dias',()=>{
 it('só entra quem expirou há mais de 90 dias',()=>{
  expect(deveApagarDados(haDias(91),agora)).toBe(true);
  expect(deveApagarDados(haDias(89),agora)).toBe(false);
  expect(deveApagarDados(haDias(-30),agora)).toBe(false);
  expect(deveApagarDados(null,agora)).toBe(false);
 });
 it('apaga a conta de quem passou do prazo e preserva quem ainda está dentro',async()=>{
  const {d,apagados}=deps(
   [{email:'velha@example.com',acesso_expira_em:haDias(120)},{email:'recente@example.com',acesso_expira_em:haDias(30)},{email:'ativa@example.com',acesso_expira_em:haDias(-200)}],
   [{id:'u1',email:'ativa@example.com'},{id:'u2',email:'recente@example.com'},{id:'u3',email:'VELHA@example.com'}],
  );
  const r=await executarRetencao(d,agora);
  expect(apagados).toEqual(['u3']);
  expect(r).toEqual({expirados:1,apagados:1,semConta:0,erros:0});
 });
 it('nunca apaga administradores',async()=>{
  const {d,apagados}=deps([{email:'admin@example.com',acesso_expira_em:haDias(400)}],[{id:'a1',email:'admin@example.com'}]);
  expect((await executarRetencao(d,agora)).expirados).toBe(0);
  expect(apagados).toEqual([]);
 });
 it('conta já apagada conta como "sem conta" e não quebra o job',async()=>{
  const {d}=deps([{email:'sumiu@example.com',acesso_expira_em:haDias(200)}],[{id:'u1',email:'outra@example.com'}]);
  expect(await executarRetencao(d,agora)).toEqual({expirados:1,apagados:0,semConta:1,erros:0});
 });
 it('uma falha não impede as outras exclusões',async()=>{
  const {d,apagados}=deps(
   [{email:'a@example.com',acesso_expira_em:haDias(100)},{email:'b@example.com',acesso_expira_em:haDias(100)}],
   [{id:'ua',email:'a@example.com'},{id:'ub',email:'b@example.com'}],['ua'],
  );
  expect(await executarRetencao(d,agora)).toEqual({expirados:2,apagados:1,semConta:0,erros:1});
  expect(apagados).toEqual(['ub']);
 });
});
