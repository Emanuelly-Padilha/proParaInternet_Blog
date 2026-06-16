const input = document.getElementById("novaTarefa");
const botao = document.getElementById("adicionarBtn");
const lista = document.getElementById("listaTarefas");
const contador = document.getElementById("contador");

let tarefas;

try {
    tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
} catch {
    tarefas = [];
}

function salvarTarefas() {
    localStorage.setItem("tarefas", JSON.stringify(tarefas));
}

function atualizarContador() {
    const pendentes = tarefas.filter(t => !t.concluida).length;
    contador.textContent = `Tarefas pendentes: ${pendentes}`;
}

function renderizarTarefas() {
    lista.innerHTML = "";

    tarefas.forEach((tarefa, indice) => {

        const li = document.createElement("li");

        const texto = document.createElement("span");
        texto.textContent = tarefa.texto;

        if (tarefa.concluida) {
            texto.classList.add("completa");
        }

        texto.addEventListener("click", () => {
            tarefas[indice].concluida = !tarefas[indice].concluida;
            salvarTarefas();
            renderizarTarefas();
        });

        const btnExcluir = document.createElement("button");
        btnExcluir.textContent = "Excluir";
        btnExcluir.classList.add("excluir");

        btnExcluir.addEventListener("click", () => {
            tarefas.splice(indice, 1);
            salvarTarefas();
            renderizarTarefas();
        });

        li.appendChild(texto);
        li.appendChild(btnExcluir);

        lista.appendChild(li);
    });

    atualizarContador();
}

function adicionarTarefa() {

    const texto = input.value.trim();

    if (texto === "") {
        alert("Digite uma tarefa!");
        return;
    }

    tarefas.push({
        texto: texto,
        concluida: false
    });

    salvarTarefas();

    input.value = "";

    renderizarTarefas();
}

botao.addEventListener("click", adicionarTarefa);

input.addEventListener("keypress", (evento) => {
    if (evento.key === "Enter") {
        adicionarTarefa();
    }
});

renderizarTarefas();