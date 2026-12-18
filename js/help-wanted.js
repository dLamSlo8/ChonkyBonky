async function loadTotal() {
  const res = await fetch('/api/value');
  return res.ok ? (await res.json()).value : null;
}

const GOAL = 100_000;

(async () => {
    let total;

    try {
        total = await loadTotal();
    }
    catch {
        total = null;
    }

    const moneyEle = document.querySelector('.js-help-wanted-goals__money');
    const goalEle = document.querySelector('.js-goal-inner');
    const usFormatter = new Intl.NumberFormat('en-US');

    moneyEle.textContent = `${total ? `$${usFormatter.format(parseInt(total))} / $1,000,000` : 'Unavailable'}`;

    const percentReached = total ? (parseInt(total) / GOAL) : 0;
    goalEle.style.setProperty('--scale', `${percentReached}`);

})();