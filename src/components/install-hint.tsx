import {useEffect,useState} from 'react';
import {Download,X} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {registerOffline} from '@/lib/pwa';
type InstallEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
export function InstallHint(){const [event,setEvent]=useState<InstallEvent|null>(null);const [show,setShow]=useState(false);const [ios,setIos]=useState(false);
 useEffect(()=>{void registerOffline();const apple=/iPhone|iPad|iPod/.test(navigator.userAgent);setIos(apple);const dismissed=localStorage.getItem('install-dismissed');if(apple&&!dismissed&&!window.matchMedia('(display-mode: standalone)').matches)setShow(true);const fn=(e:Event)=>{e.preventDefault();setEvent(e as InstallEvent);if(!dismissed)setShow(true);};window.addEventListener('beforeinstallprompt',fn);return ()=>window.removeEventListener('beforeinstallprompt',fn);},[]);
 if(!show)return null;return <aside className="install-hint soft-card"><Download size={19}/><div className="flex-1 text-sm">{ios?'Instalar no celular: Compartilhar → Adicionar à Tela de Início':<Button size="sm" variant="ghost" onClick={async()=>{await event?.prompt();setShow(false);}}>Instalar no celular</Button>}</div><Button size="icon" variant="ghost" aria-label="Dispensar instalação" onClick={()=>{localStorage.setItem('install-dismissed','1');setShow(false);}}><X size={17}/></Button></aside>;}
