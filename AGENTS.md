# AGENTS.md — UKM IPTEK STIKES Semarang Website

## Project
Website resmi UKM IPTEK STIKES Semarang — informasi organisasi, struktur kepengurusan, AD/ART digital, artikel ilmiah, kegiatan, dan kontak.

## Stack
- HTML5 + CSS3 + vanilla JS
- FontAwesome 6.5.1 (icons)
- Inter + Outfit (Google Fonts)
- SPA via tab switching (hash-based routing)

## Design Direction: Minimalis Profesional
- **Palette**: monocrome
- **No gradients**, no glassmorphism, no animated blobs, no decorative animations
- **Cards**: no border, subtle shadow, no blur, no emoticon
- **Typography**: clean hierarchy, restrained sizes
- **Interactions**: subtle opacity/hover effects, no floating/glow

## Color Tokens
| Token | Light | Dark |
|-------|-------|------|
| bg-primary | near white | very dark slate |
| bg-card | solid white | dark card |
| text-primary | dark slate | near white |
| accent-primary | blue 500 | blue 400 |
| border | light gray | dark border |

## File Structure
```
web/
├── index.html       # Single page, all sections
├── AGENTS.md
├── css/
│   └── style.css    # All styles, light + dark theme
└── js/
    ├── data.js      # UKM_DATA object (team, articles, AD/ART, etc.)
    └── app.js       # All logic: theme, tabs, rendering, carousel, modal
```

## Key Patterns
- **Render via JS**: semua konten dinamis dirender dari `UKM_DATA` di `data.js`
- **Tab SPA**: `switchTab(tabId)` → show/hide sections, update nav, push hash
- **Theme**: `localStorage` + `data-theme` attribute on `<html>`
- **No build tools**: vanilla, langsung buka index.html

## Conventions
- CSS variables untuk semua warna, jangan hardcoded hex
- Class naming: descriptive-kebab-case
- Event delegation di `app.js` untuk filter/cta clicks
- `debounce` 300ms untuk search inputs
