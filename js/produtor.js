document.addEventListener("DOMContentLoaded", () => {
  // 1. Criação de Novo Evento
  document.getElementById("createEventForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const imgUrl = document.getElementById("evImagem").value.trim();
    const novoEvento = {
      id: "evt-" + Date.now(),
      titulo: document.getElementById("evTitulo").value.trim(),
      categoria: document.getElementById("evCategoria").value,
      data_texto: document.getElementById("evData").value.trim(),
      local: document.getElementById("evLocal").value.trim(),
      cidade: document.getElementById("evCidade").value.trim(),
      estado: document.getElementById("evEstado").value,
      imagem: imgUrl || "https://unsplash.com",
      lotes: [
        {
          id: "lote-" + Date.now(),
          nome: document.getElementById("loteNome").value.trim(),
          preco: Number(document.getElementById("lotePreco").value),
          disponivel: Number(document.getElementById("loteQtd").value)
        }
      ]
    };

    if (supabaseClient) {
      const { data: evData, error: evErr } = await supabaseClient
        .from("eventos")
        .insert([{
          titulo: novoEvento.titulo,
          categoria: novoEvento.categoria,
          data_texto: novoEvento.data_texto,
          local: novoEvento.local,
          cidade: novoEvento.cidade,
          estado: novoEvento.estado,
          imagem: novoEvento.imagem
        }])
        .select()
        .single();

      if (!evErr && evData) {
        await supabaseClient.from("lotes").insert([{
          evento_id: evData.id,
          nome: novoEvento.lotes.nome,
          preco: novoEvento.lotes.preco,
          disponivel: novoEvento.lotes.disponivel
        }]);
      }
    }

    const locais = JSON.parse(localStorage.getItem("poloticket_eventos") || "[]");
    locais.unshift(novoEvento);
    localStorage.setItem("poloticket_eventos", JSON.stringify(locais));

    alert("✅ Evento publicado com sucesso! Ele já está na página inicial.");
    window.location.href = "index.html";
  });

  // 2. Validação de Ingresso (Check-in)
  document.getElementById("checkinForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const codigo = document.getElementById("ticketCodeInput").value.trim().toUpperCase();
    const resultBox = document.getElementById("checkinResult");

    let ingressos = JSON.parse(localStorage.getItem("poloticket_ingressos") || "[]");
    const idx = ingressos.findIndex(i => i.codigo === codigo);

    if (supabaseClient) {
      const { data } = await supabaseClient
        .from("ingressos")
        .select("*")
        .eq("codigo", codigo)
        .single();

      if (data) {
        if (data.status !== "valido") {
          resultBox.className = "checkin-result checkin-err";
          resultBox.innerHTML = `<strong>❌ BLOQUEADO!</strong><br/>Este ingresso (${codigo}) já foi utilizado anteriormente.`;
          return;
        }
        await supabaseClient.from("ingressos").update({ status: "usado" }).eq("codigo", codigo);
        resultBox.className = "checkin-result checkin-ok";
        resultBox.innerHTML = `<strong>✅ ENTRADA LIBERADA!</strong><br/>Titular: ${data.comprador} • ${data.lote_nome}`;
        return;
      }
    }

    if (idx === -1) {
      resultBox.className = "checkin-result checkin-err";
      resultBox.innerHTML = `<strong>⚠️ CÓDIGO INVÁLIDO!</strong><br/>Nenhum ingresso encontrado com o código <strong>${codigo}</strong>.`;
      return;
    }

    if (ingressos[idx].status !== "valido") {
      resultBox.className = "checkin-result checkin-err";
      resultBox.innerHTML = `<strong>❌ BLOQUEADO!</strong><br/>O ingresso de <strong>${ingressos[idx].comprador}</strong> já foi utilizado!`;
      return;
    }

    ingressos[idx].status = "usado";
    localStorage.setItem("poloticket_ingressos", JSON.stringify(ingressos));

    resultBox.className = "checkin-result checkin-ok";
    resultBox.innerHTML = `<strong>✅ ENTRADA LIBERADA!</strong><br/>Titular: <strong>${ingressos[idx].comprador}</strong><br/>Setor: ${ingressos[idx].lote_nome}`;
    document.getElementById("ticketCodeInput").value = "";
  });
});