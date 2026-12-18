import {Check,Circle,Gift} from 'lucide-react';
import {proximoStatus,STATUS_ROTULO} from '@/lib/status';
import type {Status} from '@/lib/enxoval';

const CHIP:Record<Status,{classe:string;Icon:typeof Circle}>={
 'Pendente':{classe:'ns-chip--pendente',Icon:Circle},
 'Comprado':{classe:'ns-chip--comprado',Icon:Check},
 'Ganho em Chá de Bebê':{classe:'ns-chip--ganho',Icon:Gift},
};

// Chip de status do Ninho Sereno: ícone + texto (cor nunca sozinha). Com onChange, vira botão
// que troca com um toque no ciclo Pendente → Comprado → Ganho em Chá → Pendente.
export function StatusChip({value,onChange}:{value:Status;onChange?:(s:Status)=>void}){
 const {classe,Icon}=CHIP[value];
 const chip=<span className={`ns-chip ${classe}`}><Icon aria-hidden/>{STATUS_ROTULO[value]}</span>;
 if(!onChange)return chip;
 const proximo=proximoStatus(value);
 return <button type="button" className="ns-chip-hit" onClick={()=>onChange(proximo)} aria-label={`Status: ${STATUS_ROTULO[value]}. Tocar para mudar para ${STATUS_ROTULO[proximo]}`}>{chip}</button>;
}
