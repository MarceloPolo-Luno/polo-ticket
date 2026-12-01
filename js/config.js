const SUPABASE_URL = "";
const SUPABASE_ANON_KEY = "";

let supabaseClient = null;

if (SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

const EVENTOS_DEMO = [
  {
    id: "evt-1",
    titulo: "Sunset Verão Itapoá — Edição Pé na Areia",
    categoria: "Festivais",
    data_texto: "SÁB, 16 JAN • 16:00",
    local: "Arena Pontal do Norte",
    cidade: "Itapoá",
    estado: "SC",
    imagem: "https://unsplash.com",
    lotes: [
      { id: "l1", nome: "Pista 1º Lote", preco: 90.00, disponivel: 120 },
      { id: "l2", nome: "Área VIP Open Bar", preco: 220.00, disponivel: 45 },
      { id: "l3", nome: "Camarote Backstage", preco: 380.00, disponivel: 12 }
    ]
  },
  {
    id: "evt-2",
    titulo: "Noite Eletrônica — Green Valley Tour",
    categoria: "Eletrônica",
    data_texto: "SEX, 22 JAN • 22:00",
    local: "Music Park Litoral",
    cidade: "Balneário Camboriú",
    estado: "SC",
    imagem: "https://unsplash.com",
    lotes: [
      { id: "l4", nome: "Pista Promocional", preco: 140.00, disponivel: 80 },
      { id: "l5", nome: "Camarote Coletivo", preco: 290.00, disponivel: 30 }
    ]
  },
  {
    id: "evt-3",
    titulo: "Festival Sertanejo & Pagode Raiz",
    categoria: "Shows",
    data_texto: "SÁB, 30 JAN • 20:00",
    local: "Expoville Arena",
    cidade: "Joinville",
    estado: "SC",
    imagem: "https://unsplash.com",
    lotes: [
      { id: "l6", nome: "Arena Meia/Solidário", preco: 75.00, disponivel: 200 },
      { id: "l7", nome: "Frontstage Premium", preco: 160.00, disponivel: 60 }
    ]
  },
  {
    id: "evt-4",
    titulo: "Stand-Up Comedy: Risada Garantida",
    categoria: "Teatro & Stand-up",
    data_texto: "DOM, 07 FEV • 19:30",
    local: "Teatro Guaíra",
    cidade: "Curitiba",
    estado: "PR",
    imagem: "https://unsplash.com",
    lotes: [
      { id: "l8", nome: "Plateia Central", preco: 80.00, disponivel: 95 },
      { id: "l9", nome: "Plateia VIP (Fila A-D)", preco: 120.00, disponivel: 20 }
    ]
  }
];