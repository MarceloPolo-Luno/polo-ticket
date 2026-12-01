async function carregarIngressos() {
  const container = document.getElementById("ticketsList");
  let ingressos = JSON.parse(localStorage.getItem("poloticket_ingressos") || "[]");

  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("ingressos")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data && data.length > 0) {
      ingressos = data;
    }
  }

  if (ingressos.length === 0) {
    container.innerHTML = `
      <div class="box-card" style="text-align:center; padding:48px 24px;">
        <div style="font-size:42px; margin-bottom:12px;">🎟️</div>
        <h3 style="margin-bottom:8px;">Você ainda não possui ingressos</h3>
        <p style="color:#64748b; font-size:14px; margin-bottom:22px;">Explore os shows e eventos disponíveis e garanta o seu lugar.</p>
        <a href="index.html" class="btn btn-primary btn-md">Explorar Eventos</a>
      </div>
    `;
    return;
  }

  container.innerHTML = ingressos.map((ing) => {
    const qrUrl = `https://qrserver.com{encodeURIComponent(ing.codigo)}&color=090d16`;

    return `
      <article class="ticket-card">
        <div class="ticket-main">
          <span class="ticket-status ${ing.status === 'valido' ? 'status-valido' : 'status-usado'}">
            ${ing.status === 'valido' ? '✅ Válido para Entrada' : '❌ Já Utilizado'}
          </span>
          <h2 class="ticket-event-title">${ing.evento_titulo}</h2>
          <div class="ticket-lote">${ing.lote_nome}</div>
          <div class="ticket-details">
            <span>📅 ${ing.evento_data}</span>
            <span>📍 ${ing.evento_local}</span>
            <span>👤 Titular: <strong>${ing.comprador}</strong> (CPF: ${ing.cpf})</span>
          </div>
        </div>
        <div class="ticket-qr-side">
          <div class="qr-box">
            <img src="${qrUrl}" alt="QR Code ${ing.codigo}" width="130" height="130" style="display:block;" />
          </div>
          <div class="ticket-code">${ing.codigo}</div>
          <small style="color:#64748b; font-size:11px;">Escaneie na portaria</small>
        </div>
      </article>
    `;
  }).join("");
}

document.addEventListener("DOMContentLoaded", carregarIngressos);