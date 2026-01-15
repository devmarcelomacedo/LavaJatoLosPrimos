// Registro do Service Worker para PWA
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
    .then(() => console.log("Service Worker ativo!"))
    .catch(err => console.log("Erro no SW:", err));
}

let vagas = JSON.parse(localStorage.getItem('vagas_lavajato')) || [];
let historico = JSON.parse(localStorage.getItem('hist_lavajato')) || [];
const TOTAL_VAGAS = 50;

const PRECOS = { "Moto": 25.00, "Carro": 50.00, "Carro Grande": 60.00 };

document.addEventListener('DOMContentLoaded', () => {
    atualizarUI();
    const agora = new Date();
    document.getElementById('hora-entrada').value = agora.getHours().toString().padStart(2, '0') + ":" + agora.getMinutes().toString().padStart(2, '0');
});

function showTab(tab) {
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.tabs button').forEach(b => b.classList.remove('active'));
    document.getElementById(`content-${tab}`).classList.add('active');
    document.getElementById(`tab-${tab}`).classList.add('active');
}

document.getElementById('form-entrada').addEventListener('submit', function(e) {
    e.preventDefault();
    const novo = {
        id: Date.now(),
        tipo: document.getElementById('tipo').value,
        cor: document.getElementById('cor').value,
        modelo: document.getElementById('modelo').value,
        placa: document.getElementById('placa').value.toUpperCase(),
        entrada: document.getElementById('hora-entrada').value,
        data: new Date().toLocaleDateString('pt-BR'),
        valor: PRECOS[document.getElementById('tipo').value]
    };
    vagas.push(novo);
    salvar();
    this.reset();
    atualizarUI();
    showTab('saida');
});

function realizarSaida(id) {
    const v = vagas.find(x => x.id === id);
    const agora = new Date();
    const saidaHora = agora.getHours().toString().padStart(2, '0') + ":" + agora.getMinutes().toString().padStart(2, '0');
    historico.push({ ...v, saida: saidaHora });
    vagas = vagas.filter(x => x.id !== id);
    salvar();
    atualizarUI();
}

function atualizarUI() {
    document.getElementById('vagas-disponiveis').textContent = TOTAL_VAGAS - vagas.length;
    document.getElementById('vagas-ocupadas').textContent = vagas.length;
    const total = historico.reduce((acc, cur) => acc + cur.valor, 0);
    document.getElementById('faturamento').textContent = `R$ ${total.toFixed(2)}`;

    const lista = document.getElementById('lista-veiculos-saida');
    lista.innerHTML = vagas.map(v => `
        <div class="card" style="margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;">
            <div><strong>${v.placa}</strong><br><small>${v.modelo} (${v.cor})</small></div>
            <button onclick="realizarSaida(${v.id})" class="btn-confirmar" style="width:auto; padding:8px 15px;">Dar Saída</button>
        </div>
    `).join('') || "Nenhum veículo no pátio.";

    const tbody = document.querySelector('#tabela-historico tbody');
    tbody.innerHTML = historico.map(h => `
        <tr><td>${h.data}</td><td>${h.placa}</td><td>${h.modelo}</td><td>${h.entrada}</td><td>${h.saida}</td><td>R$ ${h.valor.toFixed(2)}</td></tr>
    `).join('');
}

function salvar() {
    localStorage.setItem('vagas_lavajato', JSON.stringify(vagas));
    localStorage.setItem('hist_lavajato', JSON.stringify(historico));
}