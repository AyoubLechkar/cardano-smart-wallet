let currentLimit = 10;

function setLimit() {
  currentLimit = document.getElementById("limit").value;
  document.getElementById("result").innerHTML = `
    <strong>Limit updated</strong><br><br>
    Daily limit: <strong>${currentLimit} ADA</strong><br><br>
    Wallet:<br>
    <small>addr_test1wr5wqpd8aa6xt0a8gzyqque7wywf830jjvxwg5yqjlcwhrqhkzk7v</small>
  `;
}

function showLimit() {
  document.getElementById("result").innerHTML = `
    <strong>Current limit</strong><br><br>
    Daily limit: <strong>${currentLimit} ADA</strong><br><br>
    Wallet:<br>
    <small>addr_test1wr5wqpd8aa6xt0a8gzyqque7wywf830jjvxwg5yqjlcwhrqhkzk7v</small>
  `;
}

function send() {
  const amount = Number(document.getElementById("amount").value);
  const result = document.getElementById("result");

  if (amount > currentLimit) {
    result.innerHTML = `
      <strong style="color:#f87171;">Rejected</strong><br><br>
      You tried to send <strong>${amount} ADA</strong><br>
      Daily limit is <strong>${currentLimit} ADA</strong>
    `;
  } else {
    result.innerHTML = `
      <strong style="color:#4ade80;">Sent successfully</strong><br><br>
      Amount: <strong>${amount} ADA</strong><br>
      Remaining today: <strong>${currentLimit - amount} ADA</strong>
    `;
    currentLimit = currentLimit - amount;
  }
}

function resetLimit() {
  currentLimit = Number(document.getElementById("limit").value);
  document.getElementById("result").innerHTML = `
    <strong>Limit reset</strong><br><br>
    Daily limit is now <strong>${currentLimit} ADA</strong>
  `;
}