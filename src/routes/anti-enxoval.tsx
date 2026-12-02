import {createFileRoute} from '@tanstack/react-router';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {toast} from 'sonner';
import {Button} from '@/components/ui/button';
import {AppShell,PageTitle} from '@/components/app-shell';
import {WorkspaceGate} from '@/components/workspace-gate';
import {antiItems,antiSummary,type AntiEstado,type Decisao} from '@/lib/anti-enxoval';
import {getAnti,saveAnti} from '@/lib/content.functions';
import {money} from '@/lib/enxoval';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/anti-enxoval')({head:()=>pageHead('Anti-Enxoval','Os 15 ralos de dinheiro do enxoval e o que fazer no lugar.'),component:Page});
const opcoes:{v:Decisao;l:string}[]=[{v:'evitar',l:'Vou evitar'},{v:'tenho',l:'Já tenho'},{v:'decidindo',l:'Ainda decidindo'}];
function Page(){return <AppShell><PageTitle eyebrow="Anti-Enxoval" title="Os 15 ralos de dinheiro" description="O que você pode riscar da lista sem culpa, e o que fazer no lugar."/><WorkspaceGate needsProfile={false}>{()=><Lista/>}</WorkspaceGate></AppShell>;}
function Lista(){const fetchAnti=useServerFn(getAnti);const save=useServerFn(saveAnti);const qc=useQueryClient();
 const q=useQuery({queryKey:['anti'],queryFn:()=>fetchAnti()});
 if(q.isPending)return <p className="subheading">Carregando...</p>;
 if(q.error)return <p role="alert">Não foi possível carregar. Tente de novo em instantes.</p>;
 const estado=q.data;const s=antiSummary(estado);
 async function update(id:number,patch:Partial<AntiEstado[number]>){const cur=estado[id]??{decisao:'decidindo' as Decisao,preco:null};const next={...cur,...patch};qc.setQueryData(['anti'],{...estado,[id]:next});try{await save({data:{item:id,decisao:next.decisao,preco:next.preco}});}catch{toast.error('Não foi possível salvar.');qc.invalidateQueries({queryKey:['anti']});}}
 return <><div className="stats-grid anti-stats mb-7"><div className="soft-card stat-card"><p className="stat-label">Potencial de economia</p><p className="stat-value mt-3">{money(s.potencial)}</p></div><div className="soft-card stat-card"><p className="stat-label">Economia confirmada</p><p className="stat-value mt-3">{money(s.confirmada)}</p></div><div className="soft-card stat-card"><p className="stat-label">Ralos evitados</p><p className="stat-value mt-3">{s.evitados} de {s.total}</p><p className="stat-note">ralos evitados</p></div></div>
 <div className="anti-grid">{antiItems.map(i=>{const e=estado[i.id];const dec=e?.decisao??'decidindo';return <article key={i.id} className="soft-card anti-card"><div className="flex items-start justify-between gap-3"><h2 className="font-semibold leading-snug min-w-0">{i.id}. {i.nome}</h2><span className={`anti-badge ${i.tipo==='Segurança'?'safety':''}`}>{i.tipo}</span></div>
 <p className="text-sm mt-3"><strong>Por que riscar:</strong> {i.porque}</p><p className="text-sm mt-1"><strong>O que fazer no lugar:</strong> {i.lugar}</p>
 <label className="field mt-4">Preço de referência (R$)<input type="number" min={0} inputMode="numeric" defaultValue={e?.preco??i.preco} onBlur={ev=>{const v=Math.max(0,Number(ev.target.value)||0);if(v!==(e?.preco??i.preco))update(i.id,{preco:v});}}/></label>
 <div className="decision-group mt-3" role="group" aria-label={`Decisão sobre ${i.nome}`}>{opcoes.map(o=><Button variant="outline" key={o.v} type="button" aria-pressed={dec===o.v} className={`decision ${dec===o.v?'on':''}`} onClick={()=>update(i.id,{decisao:o.v})}>{o.l}</Button>)}</div></article>;})}</div>
 <p className="gentle-note">Os itens de Segurança resumem orientações gerais de sono seguro. Confirme com o pediatra do seu bebê. Os preços são referências aproximadas.</p></>;}
