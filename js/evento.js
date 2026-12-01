let eventoAtual = null;
let quantidades = {};

function formatBRL(val) {
  return Number(val).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

async function buscarEventoPorId(id) {
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("eventos")
      .select("*, lotes(*)")
      .eq("id", id)
      .single();

    if (!error && data) return data;
  }

  const locais = JSON.parse(localStorage.getItem("poloticket_eventos") || "[]");
  const todos = [...locais, ...EVENTOS_DEMO];
  return todos.find(e => e.id === id) || todos;
}

function atualizarTotais() {
  let subtotal = 0;
  let totalQtd = 0;

  eventoAtual.lotes.forEach(lote => {
    const qtd = quantidades[lote.id] || 0;
    subtotal += qtd * Number(lote.preco);
    totalQtd += qtd;
  });

  const taxa = subtotal * 0.10;
  const total = subtotal + taxa;

  document.getElementById("subtotalVal").textContent = formatBRL(subtotal);
  document.getElementById("feeVal").textContent = formatBRL(taxa);
  document.getElementById("totalVal").textContent = formatBRL(total);
  document.getElementById("btnBuy").disabled = totalQtd === 0;
}

function alterarQtd(loteId, delta, maxDisp) {
  const atual = quantidades[loteId] || 0;
  const novo = Math.max(0, Math.min(maxDisp, atual + delta));
  quantidades[loteId] = novo;
  document.getElementById(`qty-${loteId}`).textContent = novo;
  atualizarTotais();
}

function renderDetalhes() {
  document.getElementById("evCover").src = eventoAtual.imagem;
  document.getElementById("evCat").textContent = eventoAtual.categoria;
  document.getElementById("evTitle").textContent = eventoAtual.titulo;
  document.getElementById("evDate").textContent = `📅 ${eventoAtual.data_texto}`;
  document.getElementById("evLocation").textContent = `📍 ${eventoAtual.local} — ${eventoAtual.cidade} (${eventoAtual.estado})`;

  const container = document.getElementById("lotesContainer");
  container.innerHTML = eventoAtual.lotes.map(lote => `
    <div class="lote-item">
      <div>
        <div class="lote-name">${lote.nome}</div>
        <div class="lote-price">${formatBRL(lote.preco)}</div>
        <div class="lote-stock">${lote.disponivel} disponíveis</div>
      </div>
      <div class="qty-control">
        <button type="button" class="qty-btn" onclick="alterarQtd('${lote.id}', -1, ${lote.disponivel})">−</button>
        <span class="qty-val" id="qty-${lote.id}">0</span>
        <button type="button" class="qty-btn" onclick="alterarQtd('${lote.id}', 1, ${lote.disponivel})">+</button>
      </div>
    </div>
  `).join("");
}

document.addEventListener("DOMContentLoaded", async () => {
  const params = new URLSearchParams(window.location.search);
  const eventId = params.get("id");

  eventoAtual = await buscarEventoPorId(eventId);
  renderDetalhes();

  document.getElementById("checkoutForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const comprador = document.getElementById("buyerName").value.trim();
    const email = document.getElementById("buyerEmail").value.trim();
    const cpf = document.getElementById("buyerCpf").value.trim();

    const novosIngressos = [];

    eventoAtual.lotes.forEach(lote => {
      const qtd = quantidades[lote.id] || 0;
      for (let i = 0; i < qtd; i++) {
        const codigo = "PT-" + Math.random().toString(36).substring(2, 8).toUpperCase();
        novosIngressos.push({
          codigo,
          evento_id: eventoAtual.id,
          evento_titulo: eventoAtual.titulo,
          evento_data: eventoAtual.data_texto,
          evento_local: `${eventoAtual.local} — ${eventoAtual.cidade}/${eventoAtual.estado}`,
          lote_nome: lote.nome,
          comprador,
          email,
          cpf,
          status: "valido",
          comprado_em: new Date().toISOString()
        });
      }
    });

    if (supabaseClient) {
      await supabaseClient.from("ingressos").insert(novosIngressos);
    }

    const salvos = JSON.parse(localStorage.getItem("poloticket_ingressos") || "[]");
    localStorage.setItem("poloticket_ingressos", JSON.stringify([...novosIngressos, ...salvos]));

    window.location.href = `ingresso.html?code=${novosIngressos.codigo}`;
  });
});