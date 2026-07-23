

const DIAS_SEMANA = ['DOM','SEG','TER','QUA','QUI','SEX','SÁB'];
const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho',
                'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

const pad = n => String(n).padStart(2, '0');

let dataNascimento = null; // objeto Date guardado após "Calcular idade"
let alvoContagem = null;   // objeto Date guardado após "Iniciar contagem"
const datasEspeciais = []; // { nome, data: Date }

/* ---------------- Cartão "hoje" ---------------- */
function atualizarHoje() {
  const agora = new Date();

  const dia = agora.getDate();
  const mesIndex = agora.getMonth();
  const ano = agora.getFullYear();
  const diaSemana = agora.getDay();
  const horas = agora.getHours();
  const minutos = agora.getMinutes();
  const segundos = agora.getSeconds();

  document.getElementById('hoje-dia-semana').textContent = DIAS_SEMANA[diaSemana];
  document.getElementById('hoje-numero').textContent = dia;
  document.getElementById('hoje-mes-ano').textContent = `${MESES[mesIndex]} de ${ano}`;
  document.getElementById('hoje-relogio').textContent =
    `${pad(horas)}:${pad(minutos)}:${pad(segundos)}`;

  montarMiniCalendario(ano, mesIndex, dia);
}

function montarMiniCalendario(ano, mesIndex, diaAtual) {
  const container = document.getElementById('hoje-mini-calendario');
  // evita reconstruir a cada segundo, só quando o dia muda
  if (container.dataset.diaMontado == String(diaAtual)) return;
  container.dataset.diaMontado = diaAtual;

  container.innerHTML = '';
  const ultimoDia = new Date(ano, mesIndex + 1, 0).getDate();
  const semana = [diaAtual - 2, diaAtual - 1, diaAtual, diaAtual + 1, diaAtual + 2, diaAtual + 3, diaAtual + 4];

  semana.forEach(d => {
    const span = document.createElement('span');
    if (d >= 1 && d <= ultimoDia) {
      span.textContent = d;
      if (d === diaAtual) span.classList.add('is-today');
    } else {
      span.textContent = '';
    }
    container.appendChild(span);
  });
}

/* ---------------- Idade ---------------- */
function calcularIdadeEmAnosMesesDias(nascimento, agora) {
  let anos = agora.getFullYear() - nascimento.getFullYear();
  let meses = agora.getMonth() - nascimento.getMonth();
  let dias = agora.getDate() - nascimento.getDate();

  if (dias < 0) {
    meses -= 1;
    const ultimoDiaMesAnterior = new Date(agora.getFullYear(), agora.getMonth(), 0).getDate();
    dias += ultimoDiaMesAnterior;
  }
  if (meses < 0) {
    anos -= 1;
    meses += 12;
  }
  return { anos, meses, dias };
}

function atualizarIdade() {
  if (!dataNascimento) return;
  const agora = new Date();

  const { anos, meses, dias } = calcularIdadeEmAnosMesesDias(dataNascimento, agora);
  document.getElementById('idade-anos').textContent = anos;
  document.getElementById('idade-meses-dias').textContent = `${meses} meses e ${dias} dias`;

  const diffMs = agora - dataNascimento;
  const diffSegundosTotal = Math.floor(diffMs / 1000);
  const diffMinutosTotal = Math.floor(diffSegundosTotal / 60);
  const diffHorasTotal = Math.floor(diffMinutosTotal / 60);
  const diffDiasTotal = Math.floor(diffHorasTotal / 24);

  document.getElementById('idade-dias-total').textContent = diffDiasTotal;
  document.getElementById('idade-horas-total').textContent = diffHorasTotal;
  document.getElementById('idade-min-total').textContent = diffMinutosTotal;
  document.getElementById('idade-seg-total').textContent = diffSegundosTotal;
}

/* ---------------- Próximo aniversário ---------------- */
function proximaData(mesIndex, dia, referencia) {
  let candidata = new Date(
    referencia.getFullYear(), mesIndex, dia,
    0, 0, 0, 0
  );
  if (candidata < referencia) {
    candidata = new Date(referencia.getFullYear() + 1, mesIndex, dia, 0, 0, 0, 0);
  }
  return candidata;
}

function atualizarProximoAniversario() {
  if (!dataNascimento) return;
  const agora = new Date();
  const proximo = proximaData(dataNascimento.getMonth(), dataNascimento.getDate(), agora);

  preencherContagem(proximo, agora, {
    dias: 'an-dias', horas: 'an-horas', min: 'an-min', seg: 'an-seg'
  });

  const idadeQueFara = proximo.getFullYear() - dataNascimento.getFullYear();
  document.getElementById('aniversario-texto').textContent =
    `Em ${proximo.getDate()} de ${MESES[proximo.getMonth()]}, você fará ${idadeQueFara} anos.`;
}

function preencherContagem(alvo, agora, ids) {
  const diffMs = Math.max(0, alvo - agora);
  const segundosTotal = Math.floor(diffMs / 1000);
  const dias = Math.floor(segundosTotal / 86400);
  const horas = Math.floor((segundosTotal % 86400) / 3600);
  const minutos = Math.floor((segundosTotal % 3600) / 60);
  const segundos = segundosTotal % 60;

  document.getElementById(ids.dias).textContent = dias;
  document.getElementById(ids.horas).textContent = pad(horas);
  document.getElementById(ids.min).textContent = pad(minutos);
  document.getElementById(ids.seg).textContent = pad(segundos);
}

/* ---------------- Contagem regressiva livre ---------------- */
function atualizarContagemRegressiva() {
  if (!alvoContagem) return;
  const agora = new Date();
  const diffMs = alvoContagem - agora;
  const texto = document.getElementById('cd-texto');

  if (diffMs <= 0) {
    document.getElementById('cd-dias').textContent = '0';
    document.getElementById('cd-horas').textContent = '00';
    document.getElementById('cd-min').textContent = '00';
    document.getElementById('cd-seg').textContent = '00';
    texto.textContent = 'A data chegou! 🎉';
    return;
  }

  preencherContagem(alvoContagem, agora, {
    dias: 'cd-dias', horas: 'cd-horas', min: 'cd-min', seg: 'cd-seg'
  });

  texto.textContent =
    `Contando até ${alvoContagem.getDate()}/${alvoContagem.getMonth() + 1}/${alvoContagem.getFullYear()} ` +
    `às ${pad(alvoContagem.getHours())}:${pad(alvoContagem.getMinutes())}`;
}

document.getElementById('btn-iniciar-contagem').addEventListener('click', () => {
  const valor = document.getElementById('cd-alvo-input').value;
  if (!valor) {
    alert('Escolha uma data e hora para iniciar a contagem.');
    return;
  }
  // "AAAA-MM-DDTHH:MM" -> Date local, usando os métodos de calendário
  const alvo = new Date(valor);
  if (isNaN(alvo.getTime())) {
    alert('Data inválida.');
    return;
  }
  alvoContagem = alvo;
  atualizarContagemRegressiva();
});

/* ---------------- Datas especiais ---------------- */
function renderizarDatasEspeciais() {
  const lista = document.getElementById('lista-especiais');
  lista.innerHTML = '';
  const agora = new Date();

  datasEspeciais.forEach((item, indice) => {
    const diffMs = item.data - agora;
    const passou = diffMs < 0;
    const diasAbs = Math.floor(Math.abs(diffMs) / 86400000);

    const li = document.createElement('li');
    li.className = 'special__item';
    li.innerHTML = `
      <button class="special__remove" title="Remover" data-indice="${indice}">✕</button>
      <h3>${item.nome}</h3>
      <p>${item.data.getDate()}/${item.data.getMonth() + 1}/${item.data.getFullYear()} —
      ${passou ? `há ${diasAbs} dias` : `faltam ${diasAbs} dias`}</p>
    `;
    lista.appendChild(li);
  });

  lista.querySelectorAll('.special__remove').forEach(botao => {
    botao.addEventListener('click', () => {
      const indice = Number(botao.dataset.indice);
      datasEspeciais.splice(indice, 1);
      renderizarDatasEspeciais();
    });
  });
}

/* ---------------- Eventos ---------------- */
document.getElementById('btn-calcular').addEventListener('click', () => {
  const dia = Number(document.getElementById('nasc-dia').value);
  const mes = Number(document.getElementById('nasc-mes').value);
  const ano = Number(document.getElementById('nasc-ano').value);

  if (!dia || !mes || !ano) {
    alert('Preencha dia, mês e ano de nascimento.');
    return;
  }

  const candidata = new Date(ano, mes - 1, dia, 0, 0, 0, 0);
  if (candidata.getDate() !== dia || candidata.getMonth() !== mes - 1 || candidata > new Date()) {
    alert('Data de nascimento inválida.');
    return;
  }

  dataNascimento = candidata;
  atualizarIdade();
  atualizarProximoAniversario();
});

document.getElementById('form-especial').addEventListener('submit', evento => {
  evento.preventDefault();
  const nomeInput = document.getElementById('especial-nome');
  const dataInput = document.getElementById('especial-data');

  if (!dataInput.value) return;
  const [ano, mes, dia] = dataInput.value.split('-').map(Number);
  const data = new Date(ano, mes - 1, dia, 0, 0, 0, 0);

  datasEspeciais.push({ nome: nomeInput.value || 'Data especial', data });
  renderizarDatasEspeciais();

  nomeInput.value = '';
  dataInput.value = '';
});

/* ---------------- Laço principal ---------------- */
function tick() {
  atualizarHoje();
  atualizarIdade();
  atualizarProximoAniversario();
  atualizarContagemRegressiva();
  renderizarDatasEspeciais();
}

tick();
setInterval(tick, 1000);