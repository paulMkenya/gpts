const state = {
  balance: 1000,
  bet: 0,
  isBetPlaced: false,
  canCashout: false,
  multiplier: 1,
  crashPoint: 1,
  timer: null,
};

const els = {
  multiplier: document.getElementById('multiplier'),
  status: document.getElementById('status'),
  betInput: document.getElementById('betInput'),
  betBtn: document.getElementById('betBtn'),
  cashoutBtn: document.getElementById('cashoutBtn'),
  balance: document.getElementById('balance'),
  currentBet: document.getElementById('currentBet'),
  lastWin: document.getElementById('lastWin'),
  history: document.getElementById('history'),
};

function fmt(n) {
  return n.toFixed(2);
}

function addHistory(mult, crashed = false) {
  const li = document.createElement('li');
  li.className = crashed ? 'bad' : 'good';
  li.textContent = `${fmt(mult)}x`;
  els.history.prepend(li);
  if (els.history.children.length > 16) {
    els.history.lastElementChild.remove();
  }
}

function randomCrashPoint() {
  const r = Math.random();
  if (r < 0.45) return 1 + Math.random() * 1.2;
  if (r < 0.8) return 2.2 + Math.random() * 2.6;
  return 5 + Math.random() * 15;
}

function render() {
  els.multiplier.textContent = `${fmt(state.multiplier)}x`;
  els.balance.textContent = fmt(state.balance);
  els.currentBet.textContent = fmt(state.bet);
}

function startRound() {
  state.multiplier = 1;
  state.crashPoint = randomCrashPoint();
  state.canCashout = state.isBetPlaced;
  els.betBtn.disabled = true;
  els.cashoutBtn.disabled = !state.canCashout;
  els.status.textContent = 'Flying…';
  els.multiplier.classList.remove('bad', 'good');

  const tickMs = 110;
  state.timer = setInterval(() => {
    state.multiplier += 0.03 + state.multiplier * 0.012;
    render();

    if (state.multiplier >= state.crashPoint) {
      crashRound();
    }
  }, tickMs);
}

function crashRound() {
  clearInterval(state.timer);
  state.timer = null;
  const crashAt = state.crashPoint;
  state.multiplier = crashAt;
  state.canCashout = false;
  els.cashoutBtn.disabled = true;

  if (state.isBetPlaced) {
    state.bet = 0;
    state.isBetPlaced = false;
  }

  els.status.textContent = `Crashed at ${fmt(crashAt)}x`;
  els.multiplier.classList.add('bad');
  addHistory(crashAt, true);
  render();

  setTimeout(() => {
    els.multiplier.classList.remove('bad');
    els.status.textContent = 'Next round starts…';
    els.betBtn.disabled = false;
    startRound();
  }, 1800);
}

function placeBet() {
  const amount = Number(els.betInput.value);
  if (!Number.isFinite(amount) || amount <= 0) {
    els.status.textContent = 'Enter a valid bet amount.';
    return;
  }
  if (amount > state.balance) {
    els.status.textContent = 'Not enough balance.';
    return;
  }
  if (state.isBetPlaced) {
    els.status.textContent = 'Bet already placed.';
    return;
  }

  state.balance -= amount;
  state.bet = amount;
  state.isBetPlaced = true;
  els.status.textContent = 'Bet placed. Wait for takeoff…';
  render();
}

function cashout() {
  if (!state.canCashout || !state.isBetPlaced || state.bet <= 0) return;

  const payout = state.bet * state.multiplier;
  state.balance += payout;
  state.isBetPlaced = false;
  state.canCashout = false;
  els.cashoutBtn.disabled = true;
  els.lastWin.textContent = fmt(payout);
  els.status.textContent = `Cashed out at ${fmt(state.multiplier)}x!`;
  els.multiplier.classList.add('good');
  addHistory(state.multiplier);
  state.bet = 0;
  render();

  setTimeout(() => els.multiplier.classList.remove('good'), 900);
}

els.betBtn.addEventListener('click', placeBet);
els.cashoutBtn.addEventListener('click', cashout);

render();
startRound();
