import type {Status} from '@/lib/enxoval';

// Rótulo curto na interface; em textos corridos, "Ganho em Chá de Bebê".
export const STATUS_ROTULO:Record<Status,string>={'Pendente':'Pendente','Comprado':'Comprado','Ganho em Chá de Bebê':'Ganho em Chá'};
const CICLO:Status[]=['Pendente','Comprado','Ganho em Chá de Bebê'];
export function proximoStatus(s:Status):Status{return CICLO[(CICLO.indexOf(s)+1)%CICLO.length]??'Pendente';}
