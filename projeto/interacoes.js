 const $ = (seletor) => document.querySelector(seletor);
const whatsapp = (texto) => `https://wa.me/5569999900607?text=${encodeURIComponent(texto)}`;

// Menu móvel
const menu = $("#menu-mobile");
const menuBotao = $("#alternar-menu");

function alternarMenu(aberto) {
  menu.hidden = !aberto;
  menuBotao.setAttribute("aria-expanded", String(aberto));
  menuBotao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  menuBotao.querySelector("use").setAttribute("href", aberto ? "#i-fechar" : "#i-menu");
}

function focar(elemento, rolar = true) {
  elemento.tabIndex = -1;
  elemento.focus({ preventScroll: !rolar });
}

menuBotao.onclick = () => alternarMenu(menu.hidden);
menu.onclick = (evento) => {
  const link = evento.target.closest("a");
  if (!link) return;
  alternarMenu(false);
  focar($(link.hash), false);
};
$(".cabecalho").onkeydown = (evento) => {
  if (evento.key === "Escape" && !menu.hidden) {
    alternarMenu(false);
    menuBotao.focus();
  }
};

// Diagnóstico: cada alternativa soma um ponto ao pilar correspondente.
const perguntas = [
  ["O que mais pesa na sua rotina hoje?", [
    ["Tudo depende de mim para acontecer", "processos"],
    ["Minha equipe não segue o mesmo padrão", "equipe"],
    ["Não sei por onde começar a organizar", "diagnostico"],
  ]],
  ["Como você se sente em relação aos números?", [
    ["Vendo, mas não sei quanto realmente sobra", "diagnostico"],
    ["Tenho dúvidas sobre custos e preços", "precificacao"],
    ["Perco dinheiro com estoque e desperdício", "precificacao"],
  ]],
  ["Se você se ausentar por alguns dias...", [
    ["A operação provavelmente para", "processos"],
    ["A qualidade cai bastante", "qualidade"],
    ["A equipe fica insegura e me liga o tempo todo", "equipe"],
  ]],
  ["Qual é o seu próximo objetivo?", [
    ["Organizar a base antes de crescer", "diagnostico"],
    ["Aumentar a margem e gerar mais lucro", "precificacao"],
    ["Entregar uma experiência mais consistente", "qualidade"],
  ]],
];

let etapa = 0;
let pontos = new Map();

function mostrarTela(tela) {
  for (const nome of ["inicio", "pergunta", "resultado"]) {
    $(`#quiz-${nome}`).hidden = nome !== tela;
  }
  focar($(`#quiz-${tela} h3`));
}

function mostrarPergunta() {
  const [titulo, opcoes] = perguntas[etapa];
  const total = perguntas.length;
  $("#quiz-etapa").textContent = `Pergunta ${etapa + 1} de ${total}`;
  $("#quiz-percentual").textContent = `${Math.round((etapa + 1) / total * 100)}%`;
  $("#quiz-barra").max = total;
  $("#quiz-barra").value = etapa + 1;
  $("#quiz-titulo").textContent = titulo;
  $("#quiz-opcoes").replaceChildren(...opcoes.map(([texto, pilar]) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "quiz-opcao";
    const seta = $("#quiz-comecar svg").cloneNode(true);
    botao.append(texto, seta);
    botao.onclick = () => responder(pilar);
    return botao;
  }));
  mostrarTela("pergunta");
}

function responder(pilar) {
  pontos.set(pilar, (pontos.get(pilar) || 0) + 1);
  etapa++;
  if (etapa < perguntas.length) return mostrarPergunta();

  const [[recomendado]] = [...pontos].sort((a, b) => b[1] - a[1]);
  const card = $(`#curso-${recomendado}`);
  const titulo = card.querySelector("h3").textContent;
  const selo = document.createElement("p");
  selo.className = "aviso-recomendado";
  selo.textContent = "Seu diagnóstico";
  card.querySelector("h3").after(selo);
  card.classList.add("pilar-recomendado");
  $("#quiz-recomendacao").textContent = titulo;
  $("#quiz-resumo").textContent = card.dataset.resultado;
  $("#quiz-ver").href = `#${card.id}`;
  $("#quiz-whatsapp").href = whatsapp(`Olá! Fiz o diagnóstico da Mentoria Realize e meu pilar recomendado foi ${titulo}. Gostaria de saber mais.`);
  mostrarTela("resultado");
}

$("#quiz-comecar").onclick = mostrarPergunta;
$("#quiz-ver").onclick = () => focar($(".pilar-recomendado"), false);
$("#quiz-refazer").onclick = () => {
  etapa = 0;
  pontos = new Map();
  $(".pilar-recomendado").classList.remove("pilar-recomendado");
  $(".aviso-recomendado").remove();
  mostrarTela("inicio");
};

// Os cartões em HTML também servem de fonte para o painel de detalhes.
const detalhes = $("#detalhes-pilar");
$("#pilares").onclick = (evento) => {
  const botao = evento.target.closest(".pilar-link");
  if (!botao) return;
  const card = botao.closest(".pilar");
  const titulo = card.querySelector("h3").textContent;
  $("#pilar-numero").textContent = `Pilar ${card.querySelector(".numero").textContent}`;
  $("#pilar-icone").setAttribute("href", card.querySelector(".circulo use").getAttribute("href"));
  $("#pilar-titulo").textContent = titulo;
  $("#pilar-descricao").textContent = card.querySelector(".pilar-texto").textContent;
  $("#pilar-resultado").textContent = card.dataset.resultado;
  $("#pilar-whatsapp").href = whatsapp(`Olá! Tenho interesse na frente de trabalho "${titulo}" da Mentoria Realize. Gostaria de saber mais.`);
  detalhes.showModal();
  detalhes.addEventListener("close", () => botao.focus(), { once: true });
};
detalhes.onclick = (evento) => {
  if (evento.target !== detalhes) return;
  const { left, right, top, bottom } = detalhes.getBoundingClientRect();
  if (evento.clientX < left || evento.clientX > right || evento.clientY < top || evento.clientY > bottom) detalhes.close();
};

$("#ano-atual").textContent = new Date().getFullYear();
const foto = $("#foto-emili");
function fotoIndisponivel() {
  const aviso = document.createElement("p");
  aviso.textContent = `${foto.alt} — foto indisponível`;
  foto.replaceWith(aviso);
}
foto.addEventListener("error", fotoIndisponivel, { once: true });
if (foto.complete && !foto.naturalWidth) fotoIndisponivel();
