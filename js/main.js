// ==========================================================
// Wini Cakes — configuración
// Cambia aquí el número de WhatsApp (código de país 58, sin + ni 0).
// Ej: 0414-1234567  ->  "584141234567"
// ==========================================================
const WHATSAPP = "584241388244";
const DIAS_MINIMOS = 3; // anticipación mínima para pedidos

// Precio de referencia del delivery ("desde"). Escribe solo el número.
//   0     -> la página dice "gratis"
//   null  -> la página dice "te lo confirmo al cotizar"
// condicionGratis: texto opcional, ej: "en tortas y quesillos enteros" (o null)
const DELIVERY = {
  moneda: "$",
  vallesDelTuy: 0,    // gratis
  caracas: null,      // ej: 5
  condicionGratis: "en pedidos desde $40",
};

const waLink = (texto) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

document.documentElement.classList.add("js");
const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

// ---------- Precio del delivery ----------
const precio = (n) => (n == null ? null : `${DELIVERY.moneda}${n}`);
const condicion = DELIVERY.condicionGratis ? ` ${DELIVERY.condicionGratis}` : "";
const tramo = (n, lugar) => (n === 0 ? `gratis en ${lugar}${condicion}` : `desde ${precio(n)} en ${lugar}`);
const hayPrecios = DELIVERY.vallesDelTuy != null || DELIVERY.caracas != null;
if (hayPrecios) {
  const partes = [];
  if (DELIVERY.vallesDelTuy != null) partes.push(tramo(DELIVERY.vallesDelTuy, "los Valles del Tuy"));
  if (DELIVERY.caracas != null) partes.push(tramo(DELIVERY.caracas, "Caracas"));
  const sinPrecio = [];
  if (DELIVERY.vallesDelTuy === 0 && DELIVERY.condicionGratis) sinPrecio.push("en pedidos menores");
  if (DELIVERY.vallesDelTuy == null) sinPrecio.push("a los Valles");
  if (DELIVERY.caracas == null) sinPrecio.push("a Caracas");
  const pendiente = sinPrecio.length
    ? ` ${sinPrecio.join(" y ").replace(/^./, (c) => c.toUpperCase())}, el costo te lo confirmo al cotizar.` : "";
  const texto = `Delivery ${partes.join(" y ")}.${pendiente}`;
  document.querySelectorAll(".js-delivery-texto").forEach((el) => (el.textContent = texto));
}
// Portada: destacar el delivery gratis
const zonaPortada = document.querySelector(".hero__zone");
if (zonaPortada && DELIVERY.vallesDelTuy === 0) {
  zonaPortada.innerHTML = "📍 Valles del Tuy y Caracas · 🛵 <b>Delivery gratis en los Valles</b>"
    + (DELIVERY.condicionGratis ? ` <small>${DELIVERY.condicionGratis}</small>` : "");
}
const hint = document.getElementById("deliveryHint");
form.zona.addEventListener("change", () => {
  const z = form.zona.value;
  if (!z) return (hint.textContent = "");
  const n = z.startsWith("Caracas") ? DELIVERY.caracas : DELIVERY.vallesDelTuy;
  const lugar = z.replace(" (indicar sector)", "");
  hint.textContent = n == null
    ? "🛵 El costo del delivery te lo confirmo al cotizar."
    : n === 0
      ? `🛵 ¡Delivery gratis a ${lugar}${condicion}!`
      : `🛵 Delivery a ${lugar}: desde ${precio(n)}`;
});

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
    datos.personas && `👥 *Personas:* ${datos.personas} (aprox.)`,
    `📅 *Fecha:* ${formatearFecha(datos.fecha)}`,
    datos.detalle.trim() && `✏️ *Detalle:* ${datos.detalle.trim()}`,
    `🛵 *Entrega:* ${datos.entrega}${datos.entrega === "Delivery" ? ` – ${datos.zona.replace(" (indicar sector)", "")}${!datos.zona.startsWith("Caracas") && DELIVERY.vallesDelTuy === 0 ? ` (gratis${condicion})` : ""}` : ""}`,
    datos.entrega === "Delivery" && datos.sector.trim() && `📍 *Sector:* ${datos.sector.trim()}`,
    `💳 *Pago:* ${datos.pago}`,
  ].filter(Boolean);

  window.open(waLink(lineas.join("\n")), "_blank", "noopener");
  document.getElementById("formOk").hidden = false;
  lanzarConfeti();
});


// ==========================================================
// Aparición suave al bajar
// ==========================================================
const animables = document.querySelectorAll(".reveal, .reveal-steps");
if ("IntersectionObserver" in window && !reducirMovimiento) {
  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); obs.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  animables.forEach((el) => obs.observe(el));
} else {
  animables.forEach((el) => el.classList.add("is-visible"));
}

// ==========================================================
// Galería deslizable
// ==========================================================
const track = document.querySelector(".gallery__track");
if (track) {
  const items = [...track.children];
  const dotsBox = document.querySelector(".gallery__dots");
  const [prev, next] = document.querySelectorAll(".gallery__arrow");
  items.forEach(() => dotsBox.appendChild(document.createElement("span")));
  const dots = [...dotsBox.children];

  const actual = () => {
    const centro = track.scrollLeft + track.clientWidth / 2;
    let mejor = 0, dist = Infinity;
    items.forEach((it, i) => {
      const d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - centro);
      if (d < dist) { dist = d; mejor = i; }
    });
    return mejor;
  };
  const galeria = document.querySelector(".gallery");
  const pintar = () => {
    galeria.classList.toggle("is-static", track.scrollWidth <= track.clientWidth + 4);
    const i = actual();
    dots.forEach((d, j) => d.classList.toggle("is-active", i === j));
    prev.disabled = track.scrollLeft < 8;
    next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
  };
  const ir = (i) => {
    const it = items[Math.max(0, Math.min(items.length - 1, i))];
    track.scrollTo({ left: it.offsetLeft - (track.clientWidth - it.offsetWidth) / 2, behavior: reducirMovimiento ? "auto" : "smooth" });
  };
  prev.addEventListener("click", () => ir(actual() - 1));
  next.addEventListener("click", () => ir(actual() + 1));
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); ir(actual() + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); ir(actual() - 1); }
  });
  let t;
  track.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(pintar, 60); }, { passive: true });
  window.addEventListener("resize", pintar);
  pintar();
}

// ==========================================================
// Barra fija de pedido (celular): aparece al pasar la portada
// y se esconde cuando el formulario está en pantalla
// ==========================================================
const barra = document.querySelector(".order-bar");
const portada = document.querySelector(".hero__actions");
const seccionPedido = document.getElementById("pedido");
if (barra && "IntersectionObserver" in window) {
  let pasoPortada = false, enPedido = false;
  const actualizar = () => barra.classList.toggle("is-visible", pasoPortada && !enPedido);
  new IntersectionObserver(([e]) => { pasoPortada = !e.isIntersecting; actualizar(); }).observe(portada);
  new IntersectionObserver(([e]) => { enPedido = e.isIntersecting; actualizar(); }, { threshold: 0.1 }).observe(seccionPedido);
}

// ==========================================================
// Botón de WhatsApp: late suave si pasan 12 s sin acción
// ==========================================================
const waFloat = document.querySelector(".wa-float");
if (waFloat && !reducirMovimiento) setTimeout(() => waFloat.classList.add("is-pulsing"), 12000);

// ==========================================================
// Confeti al enviar el pedido (sin librerías)
// ==========================================================
function lanzarConfeti() {
  if (reducirMovimiento) return;
  const c = document.getElementById("confetti");
  const ctx = c.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.scale(dpr, dpr);
  const colores = ["#B3264A", "#F7D6DC", "#8FC9A9", "#FFF9F4", "#8E1C3A"];
  const piezas = Array.from({ length: 120 }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 80,
    y: innerHeight * 0.75,
    vx: (Math.random() - 0.5) * 11,
    vy: -Math.random() * 15 - 6,
    r: Math.random() * 6 + 3,
    giro: Math.random() * Math.PI,
    vg: (Math.random() - 0.5) * 0.3,
    color: colores[(Math.random() * colores.length) | 0],
    circulo: Math.random() < 0.4,
  }));
  const inicio = performance.now();
  (function cuadro(ahora) {
    const t = ahora - inicio;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    piezas.forEach((p) => {
      p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.giro += p.vg;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.giro);
      ctx.globalAlpha = Math.max(0, 1 - t / 2600);
      ctx.fillStyle = p.color;
      if (p.circulo) { ctx.beginPath(); ctx.arc(0, 0, p.r / 1.6, 0, 7); ctx.fill(); }
      else ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      ctx.restore();
    });
    if (t < 2600) requestAnimationFrame(cuadro);
    else ctx.clearRect(0, 0, innerWidth, innerHeight);
  })(inicio);
}
