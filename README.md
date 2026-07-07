# Content Coach AI

Guionista y editor de contenido para redes sociales. Pega el rendimiento de
tus videos/posts (YouTube, Facebook, Instagram, TikTok) y la app:

1. Analiza que esta funcionando y que no (engagement, duracion ideal, mejor plataforma).
2. Genera ideas de proximo video con IA, incluyendo el gancho, el porque
   basado en tus datos, preguntas clave y la estructura del guion.

## Estado actual (MVP)

- **Entrada de datos**: manual, pegando un CSV/TSV (exportado de YouTube
  Studio / Meta Business Suite, o llenado a mano). Todavia no hay conexion
  directa a las APIs de YouTube/Facebook.
- **Analisis**: se calcula localmente (sin IA), por lo que no tiene costo.
- **Generacion de ideas**: usa la API de Claude (Anthropic) y si tiene costo
  por uso (muy bajo para uso personal).

### Proximo paso planeado

Conectar directamente con YouTube Data API v3 y Meta Graph API para traer
las estadisticas automaticamente con solo el link del canal/pagina, sin
necesidad de pegar datos a mano.

## Como correrlo localmente

```bash
npm install
cp .env.example .env.local
# Edita .env.local y agrega tu ANTHROPIC_API_KEY
npm run dev
```

Abre http://localhost:3000

## Formato de datos esperado

CSV con encabezado (el orden de columnas no importa):

```
platform,title,views,likes,comments,shares,duration_sec
youtube,Como gane mi primer cliente,15200,890,210,140,420
```

Columnas aceptadas (alias en español también): `platform`/`plataforma`,
`title`/`titulo`, `views`/`vistas`, `likes`, `comments`/`comentarios`,
`shares`/`compartidos`, `duration_sec`/`duracion`.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Anthropic SDK (`@anthropic-ai/sdk`) para la generacion de ideas
- Sin base de datos por ahora: todo se procesa en memoria por request
