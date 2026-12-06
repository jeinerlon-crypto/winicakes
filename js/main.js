// ==========================================================
// Wini Cakes — configuración
// Cambia aquí el número de WhatsApp (código de país 58, sin + ni 0).
// Ej: 0414-1234567  ->  "584141234567"
// ==========================================================
const WHATSAPP = "584241388244";
const DIAS_MINIMOS = 3; // anticipación mínima para pedidos

const waLink = (texto) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

// Botones de "escribir por WhatsApp" con un saludo simple
document.querySelectorAll(".js-wa-simple").forEach((a) => {
  a.href = waLink("¡Hola Wini! 👋 Vi tu página y quiero información para un pedido.");
  a.target = "_blank";
  a.rel = "noopener";
});

// ---------- Formulario de pedido ----------
const form = document.getElementById("orderForm");
const error = document.getElementById("formError");
const camposDelivery = document.querySelectorAll(".js-zona");

// Fecha mínima permitida = hoy + DIAS_MINIMOS
const fechaInput = form.fecha;
const min = new Date();
min.setDate(min.getDate() + DIAS_MINIMOS);
const pad = (n) => String(n).padStart(2, "0");
fechaInput.min = `${min.getFullYear()}-${pad(min.getMonth() + 1)}-${pad(min.getDate())}`;

// Mostrar la zona solo si es delivery
form.querySelectorAll('input[name="entrega"]').forEach((r) =>
  r.addEventListener("change", () => {
    camposDelivery.forEach((c) => c.classList.toggle("is-hidden", form.entrega.value !== "Delivery"));
  })
);

const formatearFecha = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("es-VE", {
    weekday: "long", day: "numeric", month: "long",
  });
};

form.addEventListener("submit", (e) => {
  e.preventDefault();
  error.textContent = "";

  const datos = Object.fromEntries(new FormData(form));

  if (!datos.nombre.trim()) return (error.textContent = "Escribe tu nombre 🙂");
  if (!datos.producto) return (error.textContent = "Elige qué quieres pedir.");
  if (!datos.fecha) return (error.textContent = "Elige la fecha de entrega.");
  if (datos.fecha < fechaInput.min)
    return (error.textContent = `Los pedidos se hacen con mínimo ${DIAS_MINIMOS} días de anticipación.`);
  if (datos.entrega === "Delivery" && !datos.zona)
    return (error.textContent = "Elige tu zona para el delivery.");
  if (datos.entrega === "Delivery" && datos.zona.startsWith("Caracas") && !datos.sector.trim())
    return (error.textContent = "Escribe tu sector en Caracas para calcular el delivery.");

  const lineas = [
    `¡Hola Wini! 🍓 Soy *${datos.nombre.trim()}* y quiero hacer un pedido:`,
    "",
    `🎂 *Producto:* ${datos.producto}`,
    datos.personas && `👥 *Personas:* ${datos.personas}`,
    `📅 *Fecha:* ${formatearFecha(datos.fecha)}`,
    datos.detalle.trim() && `✏️ *Detalle:* ${datos.detalle.trim()}`,
    `🛵 *Entrega:* ${datos.entrega}${datos.entrega === "Delivery" ? ` – ${datos.zona.replace(" (indicar sector)", "")}` : ""}`,
    datos.entrega === "Delivery" && datos.sector.trim() && `📍 *Sector:* ${datos.sector.trim()}`,
    `💳 *Pago:* ${datos.pago}`,
  ].filter(Boolean);

  window.open(waLink(lineas.join("\n")), "_blank", "noopener");
});
