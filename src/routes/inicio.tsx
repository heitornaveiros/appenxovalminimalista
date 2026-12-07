import {createFileRoute,Link} from '@tanstack/react-router';
import {AppShell,PageTitle} from '@/components/app-shell';
import {WorkspaceGate} from '@/components/workspace-gate';
import {calculateClothes,effectiveItems,money,pregnancy,shoppingSummary} from '@/lib/enxoval';
import {pageHead} from '@/lib/head';
import {ProgressBar} from '@/components/progress-bar';
export const Route=createFileRoute('/inicio')({head:()=>pageHead('Início','Resumo do seu enxoval: semanas, prazo, orçamento e itens essenciais.'),component:Inicio});
function Inicio(){return <AppShell><PageTitle eyebrow="Início" title="Um passo de cada vez" description="Seu resumo de hoje."/><WorkspaceGate>{w=>{
 const clothes=calculateClothes(w.profile.birth_month,w.profile.laundry_factor,w.profile.climate);const s=shoppingSummary(effectiveItems(w.items,clothes),w.profile.budget);const p=w.profile.due_date?pregnancy(w.profile.due_date):null;
 const stats=[{l:'Semana de gestação',v:p?String(p.week):'—',n:p?`Faltam ${Math.max(0,p.days)} dias para o prazo ideal`:'Informe a data prevista'},{l:'Essenciais prontos',v:`${s.progress}%`,n:`${s.ready} de ${s.essentialCount}`},{l:'Já comprado',v:money(s.purchased),n:`Ganho: ${money(s.gifted)}`},{l:'Saldo previsto',v:money(s.balance),n:`Orçamento ${money(w.profile.budget)}`}];
 return <><div className="stats-grid">{stats.map(x=><div key={x.l} className="soft-card stat-card"><p className="stat-label">{x.l}</p><p className="stat-value mt-3">{x.v}</p><p className="stat-note">{x.n}</p></div>)}</div><div className="soft-card mt-4"><ProgressBar label="Essenciais prontos" value={s.ready} max={s.essentialCount} valueText={`${s.ready} de ${s.essentialCount} itens`}/></div><p className="gentle-note"><Link to="/compras">Ver lista de compras</Link></p></>;}}</WorkspaceGate></AppShell>;}
