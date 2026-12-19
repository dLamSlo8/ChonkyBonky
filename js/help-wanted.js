async function loadTotal() {
  const res = await fetch('/api/value');
  return res.ok ? (await res.json()).value : null;
}

const GOAL = 1_000_000;
const GOALS = [5000, 20000];

(async () => {
    let total;

    try {
        total = await loadTotal();
    }
    catch {
        total = null;
    }

    const moneyEle = document.querySelector('.js-help-wanted-goals__money');
    const money2Ele = document.querySelector('.js-help-wanted-goals-next-goal__money');
    const goalEle = document.querySelector('.js-goal-inner');
    const goalIdx = GOALS.findIndex((val) => total < val);
    const usFormatter = new Intl.NumberFormat('en-US');

    moneyEle.textContent = `${total ? `$${usFormatter.format(parseInt(total))} / $1,000,000` : 'Unavailable'}`;
    money2Ele.textContent = total ? `$${usFormatter.format(parseInt(total))} / $${usFormatter.format(GOALS[goalIdx])}` : 'Unavailable'; 

    const percentReached = total ? (parseInt(total) / GOALS[goalIdx]) : 0;
    goalEle.style.setProperty('--scale', `${percentReached}`);

})();