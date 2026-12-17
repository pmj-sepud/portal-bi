/**
 * main.js — Módulo compartilhado do Mobilidade Hub
 * Responsável por: relógio em tempo real e animação de entrada dos cards.
 * Reutilizado tanto na página inicial quanto no chrome de cada dashboard.
 */

(function () {
  'use strict';

  const WEEKDAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function formatDate(date) {
    return `${WEEKDAYS[date.getDay()]}, ${date.getDate()} de ${MONTHS[date.getMonth()]} de ${date.getFullYear()}`;
  }

  function formatTime(date) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  /** Atualiza todos os elementos de relógio presentes na página (navbar principal e chrome dos dashboards). */
  function tickClock() {
    const now = new Date();
    const timeEls = document.querySelectorAll('[data-clock-time]');
    const dateEls = document.querySelectorAll('[data-clock-date]');
    timeEls.forEach((el) => { el.textContent = formatTime(now); });
    dateEls.forEach((el) => { el.textContent = formatDate(now); });
  }

  function initClock() {
    if (!document.querySelector('[data-clock-time]')) return;
    tickClock();
    setInterval(tickClock, 1000);
  }

  /** Aplica um pequeno atraso escalonado (stagger) na animação de entrada dos cards do portal. */
  function initCardStagger() {
    const cards = document.querySelectorAll('.dashboard-card');
    cards.forEach((card, index) => {
      card.style.animationDelay = `${index * 70}ms`;
    });
  }

  /**
   * Agrupa o conteúdo do breadcrumb (trilha + título) num contêiner de bloco,
   * necessário porque .pbi-breadcrumb é flex-row: sem esse agrupamento, a
   * trilha e o <h1> ficam lado a lado em vez de empilhados. Idempotente.
   */
  function initBreadcrumbLayout() {
    const bc = document.querySelector('.pbi-breadcrumb');
    if (!bc || bc.querySelector('.pbi-breadcrumb-text')) return;
    const text = document.createElement('div');
    text.className = 'pbi-breadcrumb-text';
    while (bc.firstChild) text.appendChild(bc.firstChild);
    bc.appendChild(text);
  }

  /** Páginas de dashboard escondem a faixa de título (CSS). O período dos dados vai para o canto direito da faixa
   *  azul do painel (como no Sinistros); sem faixa adequada, fica na barra escura do topo. */
  function initPeriodoNoTopo() {
    const d = document.querySelector('.pbi-embedded-dashboard');
    if (!d || document.getElementById('periodo-faixa')) return;
    const lin = document.querySelector('.pbi-periodo-dados');
    if (!lin || !lin.querySelector('strong')) return;
    const t = lin.querySelector('strong').textContent.trim();
    const bloco = document.createElement('div');
    bloco.className = 'pbi-periodo-faixa';
    bloco.innerHTML = '<span>Período dos dados</span><b></b>';
    const m = t.match(/^(.*?)( \(.*\))?$/);
    bloco.querySelector('b').textContent = m[1];
    if (m[2]) bloco.appendChild(document.createTextNode(m[2]));
    const h = d.querySelector('header');
    const slot = h && h.lastElementChild;
    if (h && slot && slot.tagName === 'DIV' && h.children.length === 3 && !slot.textContent.trim()) {
      slot.replaceWith(bloco);                                      // canto direito vazio
    } else if (h && slot && /\b(meta|hr)\b/.test(slot.className) && h.children.length === 3) {
      bloco.title = slot.textContent.replace(/\s+/g, ' ').trim();   // troca o texto curto da fonte pelo período
      slot.replaceWith(bloco);
    } else if (h && slot && slot.tagName === 'BUTTON' && h.classList.contains('topbar')) {
      h.appendChild(bloco);                                         // faixa com botão: período depois dele, no canto
    } else if (h && slot && slot.classList.contains('wz-meta')) {
      bloco.classList.add('escuro'); slot.replaceWith(bloco);       // cabeçalho claro (Comparativo): troca o "Dados de ..."
    } else {
      const nav = document.querySelector('.pbi-chrome-bar nav');
      if (!nav || nav.querySelector('.pbi-chrome-periodo')) return;
      const p = document.createElement('div');
      p.className = 'pbi-chrome-periodo';
      p.innerHTML = lin.innerHTML;
      nav.appendChild(p);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initClock();
    initCardStagger();
    initBreadcrumbLayout();
    initPeriodoNoTopo();
  });
})();
