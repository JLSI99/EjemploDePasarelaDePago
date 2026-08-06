
const stripe = Stripe('pk_test_51...coloca_aqui_tu_clave_publicable...');

let elements;

initialize();
checkStatus();

document
  .querySelector("#payment-form")
  .addEventListener("submit", handleSubmit);

async function initialize() {
  try {
    const response = await fetch("/api/create-payment-intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        amount: 50000,
        currency: "mxn" 
      }),
    });

    const { clientSecret } = await response.json();

    const appearance = {
      theme: 'stripe',
      variables: {
        colorPrimary: '#0056b3',
        borderRadius: '6px',
      },
    };

    elements = stripe.elements({ appearance, clientSecret });

    const paymentElementOptions = {
      layout: "tabs",
    };

    const paymentElement = elements.create("payment", paymentElementOptions);
    paymentElement.mount("#payment-element");

  } catch (error) {
    console.error("Error al inicializar el formulario de pago:", error);
    showMessage("No se pudo cargar el formulario de pago.");
  }
}

async function handleSubmit(e) {
  e.preventDefault();
  setLoading(true);

  const { error } = await stripe.confirmPayment({
    elements,
    confirmParams: {
      return_url: window.location.origin + "/index.html?payment_status=completed",
    },
  });

  if (error.type === "card_error" || error.type === "validation_error") {
    showMessage(error.message);
  } else {
    showMessage("Ocurrió un error inesperado al procesar el pago.");
  }

  setLoading(false);
}

function checkStatus() {
  const clientSecret = new URLSearchParams(window.location.search).get(
    "payment_intent_client_secret"
  );

  if (!clientSecret) return;

  stripe.retrievePaymentIntent(clientSecret).then(({ paymentIntent }) => {
    switch (paymentIntent.status) {
      case "succeeded":
        showMessage("¡Pago confirmado y completado con éxito!");
        break;
      case "processing":
        showMessage("Tu pago se está procesando.");
        break;
      case "requires_payment_method":
        showMessage("El pago no fue exitoso. Intenta con otro método.");
        break;
      default:
        showMessage("Ocurrió un error al verificar el pago.");
        break;
    }
  });
}

function showMessage(messageText) {
  const messageContainer = document.querySelector("#payment-message");
  messageContainer.classList.remove("hidden");
  messageContainer.textContent = messageText;
}

function setLoading(isLoading) {
  const submitBtn = document.querySelector("#submit-button");
  const buttonText = document.querySelector("#button-text");
  const spinner = document.querySelector("#spinner");

  if (isLoading) {
    submitBtn.disabled = true;
    spinner.classList.remove("hidden");
    buttonText.classList.add("hidden");
  } else {
    submitBtn.disabled = false;
    spinner.classList.add("hidden");
    buttonText.classList.remove("hidden");
  }
}