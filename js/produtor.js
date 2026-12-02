document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("createEventForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button[type='submit']");
    btn.disabled = true;
    btn.textContent = "Publicando na nuvem...";

    try {
      const imgUrl = document.getElementById("evImagem").value.trim();
      const novoEvento = {
        titulo: document.getElementById("evTitulo").value.trim(),
        categoria: document.getElementById("evCategoria").value,
        data_texto: document.getElementById("evData").value.trim(),
        local: document.getElementById("evLocal").value.trim(),
        cidade: document.getElementById("evCidade").value.trim(),
        estado: document.getElementById("evEstado").value,
        imagem: imgUrl || "https://unsplash.com",
        produtor_wallet_id: document.getElementById("evWallet").value.trim() || null,
        taxa_plataforma: 8.00
      };

      const loteInfo = {
        nome: document.getElementById("loteNome").value.trim(),
        preco: Number(document.getElementById("lotePreco").value),
        disponivel: Number(document.getElementById("loteQtd").value)
      };

      await supabaseApi.criarEventoComLote(novoEvento, loteInfo);
      alert("✅ Evento publicado na nuvem (Supabase) com sucesso!");
      window.location.href = "index.html";
    } catch (err) {
      alert("Erro ao salvar no Supabase: " + err.message);
      btn.disabled = false;
      btn.textContent = "🚀 Publicar Evento Agora";
    }
  });

  document.getElementById("checkinForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const codigo = document.getElementById("ticketCodeInput").value.trim().toUpperCase();
    const resultBox = document.getElementById("checkinResult");

    try {
      const res = await supabaseApi.validarCheckin(codigo);

      if (res.status === "invalido") {
        resultBox.className = "checkin-result checkin-err";
        resultBox.innerHTML = `<strong>⚠️ CÓDIGO INVÁLIDO!</strong><br/>Nenhum ingresso encontrado com o código <strong>${codigo}</strong>.`;
      } else if (res.status === "usado") {
        resultBox.className = "checkin-result checkin-err";
        resultBox.innerHTML = `<strong>❌ BLOQUEADO!</strong><br/>O ingresso de <strong>${res.ingresso.comprador}</strong> já foi utilizado!`;
      } else {
        resultBox.className = "checkin-result checkin-ok";
        resultBox.innerHTML = `<strong>✅ ENTRADA LIBERADA!</strong><br/>Titular: <strong>${res.ingresso.comprador}</strong><br/>Setor: ${res.ingresso.lote_nome}`;
        document.getElementById("ticketCodeInput").value = "";
      }
    } catch (err) {
      resultBox.className = "checkin-result checkin-err";
      resultBox.innerHTML = `<strong>Erro na verificação:</strong> ${err.message}`;
    }
  });
});