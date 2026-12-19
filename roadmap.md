# Enxoval Minimalista — Parte 2
- [x] Anti-Enxoval com 15 ralos, decisões e economia.
- [x] Áudios com player, velocidades e "ouvido" (arquivos pendentes).
- [x] Biblioteca: guia em PDF e complementos (arquivos pendentes).
- [x] Controle de acesso por compra, webhook de compra e /admin; compra e reembolso conferidos pelo app.
- [x] Instalação: ícones, manifest e aviso dispensável; cache configurado somente para publicação.
- [x] Acabamento e verificação em 375px e computador.
- [ ] Validar instalação e cache offline após publicação; nenhuma publicação disponível para essa conferência.
- [ ] Enviar PDFs e MP3s reais pelo /admin; depende dos arquivos do usuário.
- [ ] Configurar e-mail de suporte e links de compra; depende dos dados do usuário.
- [ ] Adaptar e conectar a plataforma de pagamento; depende do formato dos eventos e da configuração do webhook na plataforma.
- WEBHOOK_SECRET salvo. Administrador configurado. ACESSO_LIVRE permanece true, como antes; desativar ao lançar.

# App de iPhone e Android (pasta expo/)
- [x] App criado com as telas Início, Roupas, Compras, Anti-Enxoval e Mais (perfil), no visual Ninho Sereno.
- [x] Rotas do celular em /api/public (enxoval, perfil, roupas, compras, anti-enxoval, audios, biblioteca) com as mesmas regras do site.
- [ ] Entrada na conta pelo celular e troca dos dados do aparelho pelos da conta (lib/store.tsx passa a usar lib/api.gen.ts). Espera o cliente de contas do celular, gerado no início da próxima conversa; depois rodar o instalador da skill supabase-auth-expo. Sem ele, as rotas do celular respondem erro.
- [ ] Depois da entrada: telas de Áudios e Biblioteca, bloqueio por compra, preço editável no Anti-Enxoval, exportar e excluir conta.
- [x] Ícone próprio, nome, textos das lojas (expo/store.config.json), arte do Google Play e capturas de tela (expo/assets/play e expo/assets/app-store).
- [ ] Envio às lojas: depende das contas de desenvolvedor do usuário (Apple e Google) e dos botões em Publicar. Refazer textos e capturas depois que a entrada na conta existir.
- [ ] Compra de conteúdo digital no celular: as lojas exigem compra pelo sistema da própria loja; decidir com o usuário antes do bloqueio por compra.
