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