const botao = document.querySelector("#botao-novidade");
const mensagem = document.querySelector("#mensagem");
const ano = document.querySelector("#ano");

ano.textContent = new Date().getFullYear();

botao.addEventListener("click", () => {
  mensagem.textContent = "O JavaScript está a funcionar! Obrigado por visitares.";
  botao.textContent = "Já descobriste";
});
