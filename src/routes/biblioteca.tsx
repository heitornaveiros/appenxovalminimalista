import {createFileRoute} from '@tanstack/react-router';
import {useQuery} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {BookOpen,Lock,Download} from 'lucide-react';
import {AppShell,PageTitle} from '@/components/app-shell';
import {WorkspaceGate} from '@/components/workspace-gate';
import {Button} from '@/components/ui/button';
import {getBiblioteca} from '@/lib/content.functions';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/biblioteca')({head:()=>pageHead('Biblioteca','O guia do Enxoval Minimalista e os complementos.'),component:Page});
function Page(){return <AppShell><PageTitle eyebrow="Biblioteca" title="Para ler e guardar" description="O guia completo e os complementos."/><WorkspaceGate needsProfile={false}>{()=><Conteudo/>}</WorkspaceGate></AppShell>;}
function Conteudo(){const f=useServerFn(getBiblioteca);const q=useQuery({queryKey:['biblioteca'],queryFn:()=>f()});
 if(q.isPending)return <p className="subheading">Carregando...</p>;if(q.error)return <p role="alert">Não foi possível carregar a biblioteca.</p>;
 return <><div className="soft-card grid grid-cols-[42px_minmax(0,1fr)] sm:flex items-center gap-4"><span className="icon-box"><BookOpen size={20}/></span><div className="min-w-0 flex-1"><h2 className="font-semibold">O Guia do Enxoval Minimalista (PDF)</h2><p className="stat-note mt-1">Tudo do app em um arquivo para consultar quando quiser.</p></div><div className="col-span-2 sm:col-span-1">{q.data.guia?<Button asChild><a href={q.data.guia}><Download/>Baixar</a></Button>:<span className="badge-soft badge-warm">Em breve</span>}</div></div>
 <h2 className="section-title mt-8 mb-4">Complementos</h2>{q.data.complementos.length===0&&<p className="subheading">Nenhum complemento por aqui ainda.</p>}<div className="space-y-3">{q.data.complementos.map(c=><div key={c.id} className={`soft-card ${c.liberado?'':'opacity-90'}`}><div className="flex items-start gap-3">{!c.liberado&&<Lock size={18} className="mt-1 shrink-0 text-muted-foreground" aria-label="Bloqueado"/>}<div className="min-w-0 flex-1"><h3 className="font-semibold">{c.titulo}</h3><p className="stat-note mt-1">{c.descricao}</p></div></div><div className="mt-4">{c.liberado?(c.url?<Button asChild><a href={c.url}>Abrir</a></Button>:<span className="badge-soft badge-warm">Em breve</span>):(c.link_compra?<Button asChild variant="outline"><a href={c.link_compra} target="_blank" rel="noopener noreferrer">Quero este complemento</a></Button>:<Button variant="outline" disabled>Quero este complemento</Button>)}</div></div>)}</div></>;}
