let eventoAtual = null;
let quantidades = {};
const TAXA_PERCENTUAL = 0.08;

function formatBRL(val) {
  return Number(val).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

async function buscarEventoPorId(id) {
  if (id && !id.startsWith("evt-")) {
    try {
      const ev = await supabaseApi.buscarEvento(id);
      if (ev) return ev;
    } catch (err) {
      console.error(err);
    }
  }
  return EVENTOS_DEMO.find(e => e.id === id) || EVENTOS_DEMO[0];
}

function atualizarTotais() {
  let subtotal = 0;
  let totalQtd = 0;

  eventoAtual.lotes.forEach(lote => {
    const qtd = quantidades[lote.id] || 0;
    subtotal += qtd * Number(lote.preco);
    totalQtd += qtd;
  });

  const taxa = subtotal * TAXA_PERCENTUAL;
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
        <div class="lote-price">${formatBRL(lote.preco)} <small style="color:#64748b; font-weight:500;">(+ 8% taxa)</small></div>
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
  eventoAtual = await buscarEventoPorId(params.get("id"));
  renderDetalhes();

  document.getElementById("checkoutForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("btnBuy");
    btn.disabled = true;
    btn.textContent = "Gerando QR Code...";

    const comprador = document.getElementById("buyerName").value.trim();
    const email = document.getElementById("buyerEmail").value.trim();
    const cpf = document.getElementById("buyerCpf").value.trim();

    const novosIngressos = [];
    const isEventoBanco = !String(eventoAtual.id).startsWith("evt-");

    eventoAtual.lotes.forEach(lote => {
      const qtd = quantidades[lote.id] || 0;
      const valorIngresso = Number(lote.preco);
      const taxaItem = Number((valorIngresso * TAXA_PERCENTUAL).toFixed(2));
      const totalItem = Number((valorIngresso + taxaItem).toFixed(2));

      for (let i = 0; i < qtd; i++) {
        const codigo = "PT-" + Math.random().toString(36).substring(2, 8).toUpperCase();
        novosIngressos.push({
          codigo,
          evento_id: isEventoBanco ? eventoAtual.id : null,
          lote_id: isEventoBanco ? lote.id : null,
          evento_titulo: eventoAtual.titulo,
          evento_data: eventoAtual.data_texto,
          evento_local: `${eventoAtual.local} — ${eventoAtual.cidade}/${eventoAtual.estado}`,
          lote_nome: lote.nome,
          comprador,
          email,
          cpf,
          valor_ingresso: valorIngresso,
          taxa_plataforma: taxaItem,
          valor_total: totalItem,
          status: "valido"
        });
      }
    });

    try {
      await supabaseApi.salvarIngressos(novosIngressos);
      window.location.href = `ingresso.html?code=${novosIngressos[0].codigo}`;
    } catch (err) {
      alert("Erro ao salvar ingresso: " + err.message);
      btn.disabled = false;
      btn.textContent = "Gerar Ingresso com QR Code";
    }
  });
});