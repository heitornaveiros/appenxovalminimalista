import {createFileRoute} from '@tanstack/react-router';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {useRef,useState} from 'react';
import {Check,RotateCcw} from 'lucide-react';
import {toast} from 'sonner';
import {AppShell,PageTitle} from '@/components/app-shell';
import {WorkspaceGate} from '@/components/workspace-gate';
import {Button} from '@/components/ui/button';
import {getAudios,setOuvido,type AudioView} from '@/lib/content.functions';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/audios')({head:()=>pageHead('Áudios','Cinco áudios curtos para ouvir no seu ritmo.'),component:Page});
function Page(){return <AppShell><PageTitle eyebrow="Áudios" title="Para ouvir com calma" description="Cinco conversas curtas, cada uma para o momento certo."/><WorkspaceGate needsProfile={false}>{()=><Lista/>}</WorkspaceGate></AppShell>;}
function Lista(){const f=useServerFn(getAudios);const q=useQuery({queryKey:['audios'],queryFn:()=>f()});
 if(q.isPending)return <p className="subheading">Carregando...</p>;if(q.error)return <p role="alert">Não foi possível carregar os áudios.</p>;
 return <div className="space-y-4">{q.data.map((a,i)=><Player key={a.id} a={a} n={i+1}/>)}</div>;}
function Player({a,n}:{a:AudioView;n:number}){const ref=useRef<HTMLAudioElement>(null);const [rate,setRate]=useState(1);const mark=useServerFn(setOuvido);const qc=useQueryClient();
 async function toggle(){try{await mark({data:{id:a.id,ouvido:!a.ouvido}});await qc.invalidateQueries({queryKey:['audios']});}catch{toast.error('Não foi possível salvar.');}}
 return <article className="soft-card"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="eyebrow">Áudio {n} · {a.duracao}</p><h2 className="font-semibold mt-1">{a.titulo}</h2><p className="stat-note mt-1">Ouvir quando: {a.ouvir_quando}</p></div>{a.url?(a.ouvido&&<span className="badge-soft shrink-0"><Check size={12}/>Ouvido</span>):<span className="badge-soft badge-warm shrink-0">Em breve</span>}</div>
 {a.url&&<><audio ref={ref} src={a.url} controls preload="none" className="w-full mt-4" aria-label={a.titulo}/><div className="flex flex-wrap items-center gap-2 mt-3"><Button variant="outline" size="sm" onClick={()=>{if(ref.current)ref.current.currentTime=Math.max(0,ref.current.currentTime-15);}}><RotateCcw/>15s</Button>{[1,1.25,1.5].map(r=><Button key={r} size="sm" variant={rate===r?'default':'outline'} aria-pressed={rate===r} onClick={()=>{setRate(r);if(ref.current)ref.current.playbackRate=r;}}>{String(r).replace('.',',')}x</Button>)}<Button size="sm" variant="ghost" onClick={toggle}>{a.ouvido?'Desmarcar ouvido':'Marcar como ouvido'}</Button></div></>}</article>;}
