# Portfólio — Giovanni Martins

Página estática (HTML/CSS/JS, sem build) pronta para o GitHub Pages.

## Editar
- Projetos: `assets/js/projects.js` (um objeto por projeto; descrições com "(revisar)" foram deduzidas).
- Redes e contatos: `site.config.js` (campo vazio = link oculto).
- Imagens: `assets/img/projects/` (prints de telas públicas/login; `auto-parecer` e `keycloak` são ilustrações).
- Foto: `assets/img/giovanni.webp`.

## Publicar
1. Coloque o conteúdo desta pasta na raiz de um repositório (branch `main`).
2. Settings → Pages → Source: **GitHub Actions**.
3. Cada push na `main` dispara `.github/workflows/pages.yml`.

## Testar localmente
```
python3 -m http.server 8080
```
