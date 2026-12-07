import {describe,it,expect} from 'vitest';
import {avisoRenovacaoVisivel} from '@/lib/access-rules';

const agora=new Date('2027-06-01T12:00:00Z');
const emDias=(d:number)=>new Date(agora.getTime()+d*86_400_000).toISOString();

describe('Banner de renovação',()=>{
 it('aparece só nos últimos 30 dias de acesso',()=>{
  expect(avisoRenovacaoVisivel(emDias(31),null,agora)).toBe(false);
  expect(avisoRenovacaoVisivel(emDias(30),null,agora)).toBe(true);
  expect(avisoRenovacaoVisivel(emDias(1),null,agora)).toBe(true);
 });
 it('não aparece sem data, nem depois de expirar',()=>{
  expect(avisoRenovacaoVisivel(null,null,agora)).toBe(false);
  expect(avisoRenovacaoVisivel(emDias(-1),null,agora)).toBe(false);
 });
 it('dispensado some por 7 dias e volta depois',()=>{
  expect(avisoRenovacaoVisivel(emDias(10),emDias(-6),agora)).toBe(false);
  expect(avisoRenovacaoVisivel(emDias(10),emDias(-7),agora)).toBe(true);
 });
});
