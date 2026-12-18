import {describe,it,expect} from 'vitest';
import {proximoStatus,STATUS_ROTULO} from '@/lib/status';

describe('Chip de status',()=>{
 it('ciclo Pendente → Comprado → Ganho em Chá → Pendente',()=>{
  expect(proximoStatus('Pendente')).toBe('Comprado');
  expect(proximoStatus('Comprado')).toBe('Ganho em Chá de Bebê');
  expect(proximoStatus('Ganho em Chá de Bebê')).toBe('Pendente');
 });
 it('rótulo curto na interface',()=>{
  expect(STATUS_ROTULO['Ganho em Chá de Bebê']).toBe('Ganho em Chá');
 });
});
