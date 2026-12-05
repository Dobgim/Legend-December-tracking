// Local API server. `npm run dev` starts this alongside Vite, which proxies /api here.
import './env.js';
import app from './app.js';

const port = Number(process.env.API_PORT || 4000);
app.listen(port, () => console.log(`[api] Prestige Cargo Logistics API on http://localhost:${port}`));
