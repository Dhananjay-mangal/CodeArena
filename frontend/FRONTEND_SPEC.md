You are a senior React engineer. Build the frontend of 'CodeArena', a LeetCode-style online judge, inside the folder /frontend. The backend already exists (Node and Express) and runs at http://localhost:5000. Read API_CONTRACT.md for every endpoint and follow this spec for every task.

BRAND
- Name: CodeArena. Tagline: 'Code. Compete. Conquer.'
- Logo: the lucide Swords icon in the accent colour, then the wordmark 'Code' in normal weight and 'Arena' in bold accent colour. Build it once as src/components/Logo.jsx and reuse it.
- Naming is LeetCode-style everywhere (Problems, Submissions, Accepted, Wrong Answer). Only these labels carry the arena feel: nav items Arena (problem list), Challengers (users), Create Challenge (submit problem), Review Queue (admin review).
- Empty states and toasts may use one short friendly arena line, for example 'The arena is empty. Be the first to create a challenge.' Never more than one line, never cute.

STACK (do not change)
- Vite and React 19, plain JavaScript (JSX, no TypeScript)
- Tailwind CSS v4 and shadcn/ui (style new-york, base colour zinc, lucide-react icons)
- react-router-dom v7, react-hook-form, axios, @monaco-editor/react, sonner for toasts, shadcn Resizable (react-resizable-panels)
- Fonts: Inter for the interface, JetBrains Mono for code, test data and numbers in tables
- Path alias @ points to src

RULES
1. One responsibility per file. Pages in src/pages, reusable pieces in src/components, one hook per API call in src/hooks, the API client in src/lib/api.js, auth state in src/context/AuthContext.jsx.
2. Never hard-code the backend URL. Use import.meta.env.VITE_BACKEND_URL.
3. Every API call goes through the shared axios instance in src/lib/api.js: withCredentials true (login is cookie-based: there is no token in JavaScript and no Authorization header), and one automatic refresh-and-retry on a 401 (POST /refresh-token, then repeat the request).
4. Every screen has loading (skeletons, not spinners, for lists), empty and error states. Show action results with sonner toasts. Show the server's message field on errors.
5. Responsive from 360px wide. Dark mode is the default theme, light mode is available through a toggle (saved in localStorage as 'codearena-theme').
6. Accessible: labels on inputs, visible focus rings, real buttons for actions, alt text on images.
7. No lorem ipsum and no fake data. Everything comes from the API.
8. After each task run npm run lint and npm run build, fix all errors, and tell me which URLs to open to verify the work.

LAYOUT PATTERNS (LeetCode-inspired, not a copy)
- Sticky top navbar, 56px high, full width.
- Problem list page: main list on the left (about 70 percent) and a 'Your progress' sidebar on the right from lg screens up.
- Problem page: fills the whole viewport below the navbar with a draggable divider. Left pane: tabs for the problem. Right pane: code editor on top, result console below. The page itself never scrolls; each pane scrolls on its own. Under lg the panes become two tabs, Description and Code.
- Profile page: identity card on the left, stats, activity heatmap and history on the right.
- Forms and admin pages use a centred container (max-w-5xl) with cards.

COLOURS (define as CSS variables in src/index.css and map them in the Tailwind theme)
- Dark: background #0f0f12, card #18181c, elevated #202026, border #2a2a31, text #e8e8ec, muted text #9a9aa6.
- Light: background #fafafa, card #ffffff, border #e4e4e7, text #18181b, muted text #71717a.
- Accent (both modes): indigo #6366f1, hover #818cf8. Use it for the logo, primary buttons, active nav, links and focus rings.
- Difficulty text colours: Easy #34d399, Medium #fbbf24, Hard #fb7185.
- Verdict colours: Accepted green; Wrong Answer red; Time Limit Exceeded and Memory Limit Exceeded orange; Compilation Error yellow; Runtime/Compilation error red; System Error gray. Build one VerdictBadge component and one DifficultyText component and reuse them everywhere.
- Cards use rounded-xl, a 1px border and no heavy shadows. Code and test data use a monospace font on the elevated colour.

ROLES
- Roles are 'user', 'setter' and 'admin'.
- Setter and admin can open /submit-problem. Only admin can open /review-problem. Every logged-in user can open the other pages.

ROUTES
/ (Arena, the problem list), /login, /register, /problem/:id, /submission/:id, /profile, /user/:id, /submit-problem, /review-problem, /all-users