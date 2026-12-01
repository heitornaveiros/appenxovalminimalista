import {createFileRoute} from '@tanstack/react-router';
import {useQueryClient} from '@tanstack/react-query';
import {toast} from 'sonner';
import {AppShell,PageTitle} from '@/components/app-shell';
import {WorkspaceGate} from '@/components/workspace-gate';
import {Input} from '@/components/ui/input';
import {calculateClothes,months,pieces} from '@/lib/enxoval';
import {saveInventory} from '@/lib/workspace.functions';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/roupas')({head:()=>pageHead('Roupas','Quantas roupas comprar por tamanho, conforme o mês de nascimento e o clima.'),component:Roupas});
function Roupas(){const qc=useQueryClient();
 async function save(key:string,quantity:number){try{await saveInventory({data:{key,quantity}});qc.invalidateQueries({queryKey:['workspace']});}catch{toast.error('Não foi possível salvar.');}}
 return <AppShell><PageTitle eyebrow="Roupas" title="Só o que vai servir" description="Quantidades por tamanho, pela estação em que o bebê vai usar."/><WorkspaceGate>{w=>{const c=calculateClothes(w.profile.birth_month,w.profile.laundry_factor,w.profile.climate);
 return <div className="space-y-5">{c.map(s=><div key={s.name} className="soft-card"><h2 className="section-title">{s.name} · {s.age}</h2><p className="stat-note mb-4">{months[s.month-1]} · {s.season} · {s.climate} · {s.total} peças</p>
 <div className="space-y-3">{pieces.map((p,i)=>{const key=`${s.name}-${i}`;return <div key={key} className="flex items-center justify-between gap-3"><div><p className="text-sm font-medium">{p.name}: {s.quantities[i]}</p><p className="stat-note mt-0">{p.tip}</p></div><Input aria-label={`Já tenho ${p.name} ${s.name}`} type="number" min={0} className="w-20" defaultValue={w.inventory[key]??0} onBlur={e=>save(key,Math.max(0,Number(e.target.value)||0))}/></div>;})}</div></div>)}</div>;}}</WorkspaceGate></AppShell>;}
