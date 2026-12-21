const paymentNote = document.querySelector('#payment-note');

async function showPaymentDetails() {
  try {
    const response = await fetch('/api/campaign');
    if (!response.ok) return;

    const { recipient, paymentProvider } = await response.json();
    paymentNote.textContent =
      `Отримувач внеску — ${recipient}. Суму обираєте на сторінці ${paymentProvider}.`;
  } catch {
    // The initial HTML already explains where donors choose an amount.
  }
}

showPaymentDetails();
