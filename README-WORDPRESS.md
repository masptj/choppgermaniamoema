# Chopp Germânia Moema — Novo Layout (Fase 1: HTML/CSS/JS → Fase 2: Tema WordPress PHP)

Este diretório contém o novo layout moderno e focado em conversão (CRO) para o **Chopp Germânia Moema**, estruturado de forma semântica e modular para facilitar a conversão direta em um tema WordPress (`PHP`) na próxima etapa.

## Estrutura de Arquivos

- `index.html`: Documento principal com marcações de regiões de template WordPress (`header.php`, `front-page.php`, `footer.php`, `template-parts/`).
- `assets/css/style.css`: Arquitetura CSS moderna baseada em `@layer reset, base, theme, components, utilities;`, variáveis de design (Design Tokens), tipografia fluida (`clamp()`) e responsividade completa.
- `assets/js/main.js`: Lógica client-side em Vanilla JS (Calculadora Inteligente de Chopp, Simulador Express na dobra principal, Filtro de Catálogo por Categoria, Seleção de Litragem de Barris e Carrinho de Orçamento integrado ao WhatsApp).

## Mapeamento para o Tema WordPress (Fase 2)

1. **`header.php`**:
   - Topbar de urgência e cobertura na Zona Sul (`template-parts/header/topbar.php`).
   - Header principal com `wp_nav_menu()` e gatilho do modal `<dialog id="quote-modal">`.
2. **`front-page.php`**:
   - **Hero + Orçamento Express**: Campos editáveis via Customizer ou ACF (título, subtítulo, WhatsApp principal).
   - **Catálogo de Produtos (`#catalogo`)**: Custom Post Type `produto_germania` + Taxonomia `categoria_produto` (`barris`, `especiais`, `garrafas`, `equipamentos`) e metadados de litragem (`10L`, `15L`, `20L`, `30L`, `50L`).
   - **Calculadora Inteligente de Chopp (`#calculadora`)**: `template-parts/sections/calculator.php` (ou shortcode `[calculadora_chopp_germania]`).
   - **Como Funciona & Comodato (`#como-funciona`)**: Seção de passos e benefícios da chopeira elétrica.
   - **Depoimentos (`#depoimentos`)** e **FAQ (`#duvidas`)**: Custom Post Types ou blocos nativos Gutenberg renderizando `<details name="faq">`.
3. **`footer.php`**:
   - Rodapé institucional, aviso legal para maiores de 18 anos, `<dialog id="quote-modal">` e `wp_footer()`.

