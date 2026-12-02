async function carregarIngressos() {
  const container = document.getElementById("ticketsList");
  let ingressos = [];

  try {
    ingressos = await supabaseApi.listarIngressos();
  } catch (err) {
    console.error("Erro ao buscar ingressos:", err);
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

  container.innerHTML = ingressos.map((ing, idx) => {
    const isPendente = ing.status === "pendente";
    const isValido = ing.status === "valido";

    let badgeClass = "status-usado";
    let badgeText = "❌ Já Utilizado";
    if (isPendente) {
      badgeClass = "status-pendente";
      badgeText = "⏳ Aguardando Pagamento Pix";
    } else if (isValido) {
      badgeClass = "status-valido";
      badgeText = "✅ Válido para Entrada";
    }

    const ladoDireito = isPendente
      ? `
        <div class="ticket-qr-side">
          <div style="padding:18px; background:#fef3c7; border-radius:14px; color:#b45309; font-size:12px; font-weight:700; text-align:center;">
            🔒 QR Code bloqueado<br/><span style="font-weight:500;">Conclua o Pix para liberar sua entrada</span>
          </div>
          <div class="ticket-code" style="margin-top:10px; opacity:0.6;">${ing.codigo}</div>
        </div>
      `
      : `
        <div class="ticket-qr-side">
          <div class="qr-box" id="qr-canvas-${idx}" style="display:flex; align-items:center; justify-content:center; min-width:136px; min-height:136px;"></div>
          <div class="ticket-code">${ing.codigo}</div>
          <small style="color:#64748b; font-size:11px;">Escaneie na portaria</small>
        </div>
      `;

    return `
      <article class="ticket-card">
        <div class="ticket-main">
          <span class="ticket-status ${badgeClass}">${badgeText}</span>
          <h2 class="ticket-event-title">${ing.evento_titulo}</h2>
          <div class="ticket-lote">${ing.lote_nome}</div>
          <div class="ticket-details">
            <span>📅 ${ing.evento_data}</span>
            <span>📍 ${ing.evento_local}</span>
            <span>👤 Titular: <strong>${ing.comprador}</strong> (CPF: ${ing.cpf})</span>
          </div>
        </div>
        ${ladoDireito}
      </article>
    `;
  }).join("");

  // Desenha o QR Code localmente dentro de cada cartão liberado
  ingressos.forEach((ing, idx) => {
    if (ing.status !== "pendente") {
      const box = document.getElementById(`qr-canvas-${idx}`);
      if (box && typeof QRCode !== "undefined") {
        new QRCode(box, {
          text: ing.codigo,
          width: 130,
          height: 130,
          colorDark: "#090d16",
          colorLight: "#ffffff",
          correctLevel: QRCode.CorrectLevel.H
        });
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", carregarIngressos);