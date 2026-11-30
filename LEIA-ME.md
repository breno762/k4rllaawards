# K4wards — passo a passo para colocar no ar

O site usa **Vercel** (hospedagem) + **Supabase** (banco de dados) + **TMDB** (foto e nota dos filmes).
Tudo tem plano gratuito. Você vai precisar de 5 valores secretos. **Nunca cole eles em chat, em código público ou em print.**

| Nome da variável | O que é |
|---|---|
| `TMDB_TOKEN` | "API Read Access Token" do TMDB (Settings → API) |
| `SUPABASE_URL` | Project URL do Supabase (Settings → API) |
| `SUPABASE_SERVICE_KEY` | chave **service_role** do Supabase (Settings → API) |
| `ADMIN_USER` | nome de usuário da aba Admin (use o que está na seção "Acesso da administração" abaixo) |
| `ADMIN_PASSWORD` | senha da aba Admin (idem) |

## 1) Banco de dados (Supabase)
1. Crie uma conta em supabase.com e um projeto novo.
2. Abra **SQL Editor**, cole todo o conteúdo do arquivo `supabase.sql` e clique em **Run**.
3. Em **Settings → API**, copie o *Project URL* e a chave *service_role*.

## 2) Hospedagem (Vercel)
1. Suba esta pasta para um repositório no GitHub (ou use `npx vercel` no terminal dentro da pasta).
2. Em vercel.com, clique em **Add New → Project** e escolha o repositório.
3. Antes de clicar em Deploy, abra **Environment Variables** e crie as 5 variáveis da tabela acima.
4. Clique em **Deploy**. Pronto: o endereço do site aparece no final.

Se você criar as variáveis depois do deploy, faça **Redeploy** para valerem.

## 3) Usando
- Clique no cadeado **Admin** na barra do topo e digite o usuário e a senha da administração.
- Em Filmes, comece a digitar o nome: aparecem os filmes com **pôster, ano e nota** do TMDB. Clique no certo e em Adicionar.
- Em Mods e VIPs, escreva o nome e, se quiser, cole o link de uma foto (https://…).
- A nota aparece como ★ no card do filme.

## Limites que vale saber
- Cada navegador vota 1 vez por categoria (pode trocar o voto). Quem limpar os dados do navegador ou usar aba anônima consegue votar de novo. Para votação 100% segura, o próximo passo é exigir login (Twitch/Google) via Supabase Auth.
- Os votos do site antigo (no Claude) não são copiados para este.
- O TMDB exige crédito: o aviso já está no rodapé, mantenha ele.

## Acesso da administração (aba Login)

O usuário e a senha ficam **somente** nas variáveis `ADMIN_USER` e `ADMIN_PASSWORD` da Vercel. Para trocar o acesso, mude as duas variáveis lá e faça Redeploy. Não escreva a senha neste arquivo nem em nenhum arquivo do projeto.

## Login com a Twitch (para votar)

1. Entre em https://dev.twitch.tv/console (a conta precisa ter autenticação em duas etapas) e clique em **Register Your Application**.
2. Nome: o que quiser. **OAuth Redirect URLs:** `https://SEU-SITE.vercel.app/api/twitch/callback` (igual ao endereço do seu site). Categoria: *Website Integration*. Tipo de cliente: *Confidential*.
3. Copie o **Client ID** e gere o **Client Secret**.
4. Na Vercel (Settings → Environment Variables), crie:
   - `TWITCH_CLIENT_ID` = o Client ID
   - `TWITCH_CLIENT_SECRET` = o Client Secret
   - `SESSION_SECRET` = um texto aleatório longo (32+ caracteres)
   - `SITE_URL` (opcional) = o endereço do site, se você usa domínio próprio
5. Faça **Redeploy**.

Cada pessoa vota uma vez por categoria, ligado à conta da Twitch. A administração fica no cadeado pequeno no canto inferior direito da tela.
