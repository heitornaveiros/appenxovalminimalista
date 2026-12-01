import {createFileRoute,Link} from '@tanstack/react-router';
import {AppShell,PageTitle} from '@/components/app-shell';
import {EMAIL_SUPORTE} from '@/config';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/mais')({head:()=>pageHead('Mais','Perfil, privacidade, termos e contato do Enxoval Minimalista.'),component:()=><AppShell><PageTitle eyebrow="Mais" title="Sua conta" description="Perfil, privacidade e contato."/><div className="space-y-3">
<Link to="/perfil" className="soft-card block">Meu perfil e dados</Link>
<div className="soft-card"><h2 className="section-title mb-2">Privacidade</h2><p className="subheading">Seus dados ficam privados na sua conta e só são usados para personalizar o enxoval. Você pode excluir sua conta a qualquer momento no perfil.</p></div>
<div className="soft-card"><h2 className="section-title mb-2">Termos</h2><p className="subheading">Conteúdo informativo. Não substitui o pediatra e o obstetra. Contato: {EMAIL_SUPORTE}</p></div></div></AppShell>});
