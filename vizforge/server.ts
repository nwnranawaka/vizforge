import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase Admin for backend operations (Lazy)
let supabaseAdmin: any = null;
const getSupabaseAdmin = () => {
  if (!supabaseAdmin) {
    const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || "";
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
    if (url && key) {
      supabaseAdmin = createClient(url, key);
    }
  }
  return supabaseAdmin;
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Standard JSON middleware
  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Analytics route (Internal)
  app.get("/api/stats", async (req, res) => {
    try {
      const admin = getSupabaseAdmin();
      if (!admin) {
        return res.json({ users: 0, generations: 0 });
      }

      const { count: userCount } = await admin
        .from('profiles')
        .select('*', { count: 'exact', head: true });
      const { count: genCount } = await admin
        .from('generations')
        .select('*', { count: 'exact', head: true });
        
      res.json({
        users: userCount || 0,
        generations: genCount || 0
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
