# Escola da Alma — Método Fernanda Machado (MVP Web & PWA)

Plataforma de área de membros, cursos em vídeo, biblioteca de livros digitais e diário prático de Terapia Cognitivo-Comportamental (TCC), projetada com identidade editorial acolhedora e arquitetura mobile-first (PWA).

## Identidade Visual Configurada
- **Linho / Off-white (Background):** `#FAF7F2`
- **Verde Sálvia Profundo (Primária):** `#4A665A`
- **Terracota Suave (Destaque / CTA):** `#C47D64`
- **Areia / Bege Claro (Cards de apoio):** `#EAE2D6`
- **Grafite Quente (Texto principal):** `#2F2E2C`
- **Tipografia:** `Playfair Display` (títulos e citações) + `DM Sans` (interface e leitura)

## Como executar localmente

```bash
cd escolaalma
npm install
npm run dev
```

Acesse `http://localhost:5173`.

## Integração Futura com Firebase e Deploy na Vercel
- A camada de dados (`src/services/firebaseConfig.ts`, `src/services/authService.ts` e `src/services/dataService.ts`) está desacoplada da interface.
- Copie `.env.example` para `.env.local` quando desejar conectar as chaves do **Firebase Auth**, **Cloud Firestore** e **Firebase Storage**.
- O arquivo `vercel.json` já está configurado para deploy imediato na **Vercel**.
