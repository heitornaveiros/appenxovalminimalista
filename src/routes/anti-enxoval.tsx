import {createFileRoute} from '@tanstack/react-router';
import {AppShell,PageTitle} from '@/components/app-shell';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/anti-enxoval')({head:()=>pageHead('Anti-Enxoval','O que você pode deixar de comprar no enxoval do bebê.'),component:()=><AppShell><PageTitle eyebrow="Anti-Enxoval" title="Em breve" description="Esta parte chega na próxima etapa do aplicativo."/></AppShell>});
