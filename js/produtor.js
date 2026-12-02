let html5QrScanner = null;
let cameraAtiva = false;
let bloqueioLeitura = false;

function verificarSessao() {
  const token = localStorage.getItem("polo_produtor_token");
  const loginSec = document.getElementById("loginSection");
  const dashSec = document.getElementById("dashboardSection");
  const btnLogout = document.getElementById("btnLogout");

  if (token) {
    loginSec.style.display = "none";
    dashSec.style.display = "grid";
    btnLogout.style.display = "inline-flex";
  } else {
    loginSec.style.display = "block";
    dashSec.style.display = "none";
    btnLogout.style.display = "none";
  }
}

async function processarValidacaoPortaria(codigo) {
  const resultBox = document.getElementById("checkinResult");
  try {
    const res = await supabaseApi.validarCheckin(codigo);

    if (res.status === "invalido") {
      resultBox.className = "checkin-result checkin-err";
      resultBox.innerHTML = `<strong>⚠️ CÓDIGO INVÁLIDO!</strong><br/>Nenhum ingresso encontrado com o código <strong>${codigo}</strong>.`;
    } else if (res.status === "usado") {
      resultBox.className = "checkin-result checkin-err";
      resultBox.innerHTML = `<strong>❌ BLOQUEADO!</strong><br/>O ingresso de <strong>${res.ingresso.comprador}</strong> (${res.ingresso.status === "pendente" ? "PAGAMENTO PENDENTE" : "JÁ UTILIZADO"}) não pode entrar!`;
    } else {
      resultBox.className = "checkin-result checkin-ok";
      resultBox.innerHTML = `<strong>✅ ENTRADA LIBERADA!</strong><br/>Titular: <strong>${res.ingresso.comprador}</strong><br/>Setor: ${res.ingresso.lote_nome}`;
      document.getElementById("ticketCodeInput").value = "";
    }
  } catch (err) {
    resultBox.className = "checkin-result checkin-err";
    resultBox.innerHTML = `<strong>Erro na verificação:</strong> ${err.message}`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  verificarSessao();

  // Login com Supabase Auth
  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("btnLogin");
    btn.disabled = true;
    btn.textContent = "Verificando...";

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPass").value;

    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: {
          "apikey": SUPABASE_ANON_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok || !data.access_token) {
        throw new Error(data.error_description || data.msg || "E-mail ou senha incorretos.");
      }

      localStorage.setItem("polo_produtor_token", data.access_token);
      verificarSessao();
    } catch (err) {
      alert("Falha no login: " + err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "Entrar no Painel";
    }
  });

  // Sair do painel
  document.getElementById("btnLogout").addEventListener("click", () => {
    localStorage.removeItem("polo_produtor_token");
    if (html5QrScanner && cameraAtiva) {
      html5QrScanner.stop().catch(() => {});
    }
    verificarSessao();
  });

  // Pré-visualização da foto de capa
  const fileInput = document.getElementById("evImagemFile");
  const previewImg = document.getElementById("evPreview");

  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (file) {
      previewImg.src = URL.createObjectURL(file);
      previewImg.style.display = "block";
    } else {
      previewImg.style.display = "none";
    }
  });

  // Publicação de novo evento
  document.getElementById("createEventForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button[type='submit']");
    btn.disabled = true;
    btn.textContent = "Enviando foto e publicando...";

    try {
      let imgUrl = "https://unsplash.com";
      const file = fileInput.files[0];

      if (file) {
        imgUrl = await supabaseApi.uploadImagem(file);
      }

      const novoEvento = {
        titulo: document.getElementById("evTitulo").value.trim(),
        categoria: document.getElementById("evCategoria").value,
        data_texto: document.getElementById("evData").value.trim(),
        local: document.getElementById("evLocal").value.trim(),
        cidade: document.getElementById("evCidade").value.trim(),
        estado: document.getElementById("evEstado").value,
        imagem: imgUrl,
        produtor_wallet_id: document.getElementById("evWallet").value.trim() || null,
        taxa_plataforma: 8.00
      };

      const loteInfo = {
        nome: document.getElementById("loteNome").value.trim(),
        preco: Number(document.getElementById("lotePreco").value),
        disponivel: Number(document.getElementById("loteQtd").value)
      };

      await supabaseApi.criarEventoComLote(novoEvento, loteInfo);
      alert("✅ Evento publicado na nuvem com sua foto!");
      window.location.href = "index.html";
    } catch (err) {
      alert("Erro ao publicar evento: " + err.message);
      btn.disabled = false;
      btn.textContent = "🚀 Publicar Evento Agora";
    }
  });

  // Leitor de QR Code pela câmera do celular
  const btnCam = document.getElementById("btnToggleCamera");
  const readerBox = document.getElementById("qrReaderBox");

  btnCam.addEventListener("click", async () => {
    if (typeof Html5Qrcode === "undefined") {
      alert("Biblioteca de câmera não carregada. Verifique sua conexão.");
      return;
    }

    if (!cameraAtiva) {
      readerBox.style.display = "block";
      btnCam.textContent = "⏹️ Fechar Câmera";
      html5QrScanner = new Html5Qrcode("qrReaderBox");

      try {
        await html5QrScanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          async (decodedText) => {
            if (bloqueioLeitura) return;
            bloqueioLeitura = true;
            const codigoLido = decodedText.trim().toUpperCase();
            document.getElementById("ticketCodeInput").value = codigoLido;
            await processarValidacaoPortaria(codigoLido);
            setTimeout(() => { bloqueioLeitura = false; }, 2500);
          }
        );
        cameraAtiva = true;
      } catch (err) {
        alert("Não foi possível acessar a câmera (verifique a permissão no navegador): " + err);
        readerBox.style.display = "none";
        btnCam.textContent = "📷 Abrir Câmera para Ler QR Code";
      }
    } else {
      await html5QrScanner.stop();
      readerBox.style.display = "none";
      btnCam.textContent = "📷 Abrir Câmera para Ler QR Code";
      cameraAtiva = false;
    }
  });

  // Check-in manual
  document.getElementById("checkinForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const codigo = document.getElementById("ticketCodeInput").value.trim().toUpperCase();
    await processarValidacaoPortaria(codigo);
  });
});