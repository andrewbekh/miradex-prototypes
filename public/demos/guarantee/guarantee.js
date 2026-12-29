/* ПРЕДЛОЖЕНИЕ «Гаранция и доставка»: сроки гарантии крупными цифрами в двух карточках, доставка отдельной строкой под ними */
(() => {
  const run = () => document.querySelectorAll('.main-product__delivery').forEach((g) => {
    const row = g.closest('.row');
    if (!row || row.dataset.gw || !/гаранция/i.test(g.textContent)) return;
    const lines = g.innerText.split('\n').map((s) => s.trim()).filter(Boolean);
    const terms = lines.map((s) => s.match(/^(.+?)\s*:\s*(\d+)\s*(години|години|г\.)/i)).filter(Boolean);
    const del = [...row.querySelectorAll('.main-product__delivery')].find((e) => e !== g);
    if (!terms.length || !del) return;
    row.dataset.gw = 1;
    const ic = del.querySelector('svg')?.outerHTML || '';
    const [dt, ...dd] = del.innerText.split('\n').map((s) => s.trim()).filter(Boolean);
    const box = document.createElement('div');
    box.className = 'gw';
    box.innerHTML = terms.map(([, k, n, u]) => `<div class="gw__t"><b><span>${n}</span> ${u}</b><small>${k}</small></div>`).join('')
      + `<div class="gw__d">${ic}<div><b>${dt}</b><small>${dd.join(' ')}</small></div></div>`;
    row.after(box);
  });
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', run) : run();
})();
