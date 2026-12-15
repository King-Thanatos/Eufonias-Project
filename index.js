document.addEventListener("DOMContentLoaded", () => {

  /*  CURSOR PERSONALIZADO */
  const dot  = document.createElement("div");
  const ring = document.createElement("div");
  dot.className  = "cursor-dot";
  ring.className = "cursor-ring";
  document.body.append(dot, ring);

  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;

  document.addEventListener("mousemove", e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + "px";
    dot.style.top  = mouseY + "px";
  });

  // El ring sigue con inercia (lerp)
  (function lerpRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = ringX + "px";
    ring.style.top  = ringY + "px";
    requestAnimationFrame(lerpRing);
  })();

  // Agrandar el ring sobre elementos interactivos
  const interactivos = "a, button, .producto-card, .story-entry, .stat-card, .nav-link";
  document.querySelectorAll(interactivos).forEach(el => {
    el.addEventListener("mouseenter", () => ring.classList.add("hover"));
    el.addEventListener("mouseleave", () => ring.classList.remove("hover"));
  });

  /*  BRILLO QUE SIGUE AL MOUSE EN STAT-CARDS */
  document.querySelectorAll(".stat-card").forEach(card => {
    card.addEventListener("mousemove", e => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--x", `${e.clientX - rect.left}px`);
      card.style.setProperty("--y", `${e.clientY - rect.top}px`);
    });
  });

  /* CONTADORES ANIMADOS (easing suave) */
  const easeOut = t => 1 - Math.pow(1 - t, 3); // Cúbica de desaceleración

  const animateCounter = (el) => {
    const target   = parseInt(el.dataset.val);
    const isVerde  = el.classList.contains("text-verde");
    const duration = 1800; // ms
    const start    = performance.now();

    const tick = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const value    = Math.ceil(easeOut(progress) * target);

      el.textContent = isVerde ? value + "%" : "+" + value;

      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const valEl = entry.target.querySelector(".stat-value");
        if (valEl) animateCounter(valEl);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll(".stat-card").forEach(c => counterObserver.observe(c));

  /* SCROLL REVEAL GENERAL (data-reveal)*/
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll("[data-reveal]").forEach(el => revealObserver.observe(el));

  /* NAVBAR: ocultar/mostrar al hacer scroll */
  let lastScroll = 0;
  const navbar   = document.querySelector(".navbar-custom");

  window.addEventListener("scroll", () => {
    const current = window.scrollY;
    if (current > lastScroll && current > 120) {
      // Scrolleando hacia abajo: ocultar suavemente
      navbar.style.transform = "translateY(-100%)";
    } else {
      // Scrolleando hacia arriba: mostrar
      navbar.style.transform = "translateY(0)";
    }
    lastScroll = current;
  }, { passive: true });

  // Asegurar transición CSS para la navbar
  navbar.style.transition = "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)";

  /* NAVBAR: active link según sección visible */
  const sections  = document.querySelectorAll("section[id]");
  const navLinks  = document.querySelectorAll(".nav-link");

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.remove("active"));
        const activeLink = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (activeLink) activeLink.classList.add("active");
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => sectionObserver.observe(s));

  /* PARTÍCULAS FLOTANTES EN #IMPACTO  */
  const impactoSection = document.getElementById("impacto");
  if (impactoSection) {
    for (let i = 0; i < 18; i++) {
      const p = document.createElement("span");
      p.className = "particula";
      Object.assign(p.style, {
        position:     "absolute",
        borderRadius: "50%",
        opacity:      Math.random() * 0.25 + 0.05,
        width:        Math.random() * 6 + 3 + "px",
        height:       p.style.width,
        left:         Math.random() * 100 + "%",
        top:          Math.random() * 100 + "%",
        background:   ["#e0465f","#f5c311","#86b872"][Math.floor(Math.random()*3)],
        animation:    `flotarParticula ${Math.random()*8+6}s ease-in-out ${Math.random()*5}s infinite alternate`,
        pointerEvents:"none",
      });
      impactoSection.appendChild(p);
    }

    // Keyframes dinámicos para la animación
    if (!document.getElementById("kf-particulas")) {
      const kf = document.createElement("style");
      kf.id = "kf-particulas";
      kf.textContent = `
        @keyframes flotarParticula {
          from { transform: translateY(0) scale(1); }
          to   { transform: translateY(-40px) scale(1.3); }
        }
      `;
      document.head.appendChild(kf);
    }
  }

  /* MODAL DE HISTORIAS — contenido dinámico*/
  window.cargarContenido = (tipo) => {
    const contenidos = {
      proceso: {
        icon:  "☕",
        color: "#e0465f",
        titulo:"Del grano a la taza",
        sub:   "Un viaje sensorial desde las laderas del Magdalena",
        texto: `
          <p>El café de Eufonías del Magdalena recorre un camino lleno de cuidado y tradición.
          Todo comienza en los cafetales, donde las manos expertas de nuestras
          socias seleccionan los mejores granos en el punto exacto de maduración.</p>
          <p>El proceso de beneficio húmedo conserva los azúcares naturales del fruto,
          y el secado al sol bajo la brisa del Magdalena le otorga sus notas únicas de
          frutos tropicales y chocolate.</p>
          <p>Cada taza es el resultado de generaciones de conocimiento transmitido entre mujeres.</p>
        `
      },
      liderazgo: {
        icon:  "👩‍🌾",
        color: "#86b872",
        titulo:"Mujeres Cafeteras",
        sub:   "El liderazgo femenino que está transformando el campo",
        texto: `
          <p>Eufonías del Magdalena nació del sueño de un grupo de mujeres rurales que decidieron
          tomar las riendas de su futuro. Hoy, más de 50 mujeres son las protagonistas de toda
          la cadena productiva: desde el cultivo hasta la comercialización.</p>
          <p>Nuestras asociadas han recibido formación en gestión empresarial, catación de café
          y prácticas agroecológicas, construyendo una organización sólida y autónoma.</p>
          <p>El empoderamiento femenino no es solo nuestro eslogan — es nuestra raíz.</p>
        `
      },
      sostenibilidad: {
        icon:  "🌿",
        color: "#f5c311",
        titulo:"Café Responsable",
        sub:   "Técnicas que protegen nuestra biodiversidad",
        texto: `
          <p>Producimos café bajo sombra diversificada, manteniendo corredores de biodiversidad
          que albergan aves y especies nativas de nuestra región.</p>
          <p>Utilizamos compostaje con pulpa de café, lombricompost y preparados biodinámicos
          que eliminan la necesidad de agroquímicos. El agua residual del beneficio se trata
          con biodigestores artesanales construidos por la propia comunidad.</p>
          <p>Nuestra meta: ser la primera asociación cafetera carbono-neutral del departamento.</p>
        `
      }
    };

    const data = contenidos[tipo];
    if (!data) return;

    document.getElementById("contenido-dinamico").innerHTML = `
      <div class="text-center mb-4">
        <div style="font-size:3.5rem;line-height:1;margin-bottom:12px">${data.icon}</div>
        <h2 class="fw-bold" style="color:${data.color}">${data.titulo}</h2>
        <p class="text-muted">${data.sub}</p>
        <hr style="border-color:${data.color};border-width:3px;width:60px;margin:16px auto">
      </div>
      <div style="font-size:1rem;line-height:1.9;color:#444">${data.texto}</div>
    `;
  };

  /* FORMULARIO DE CONTACTO — envío real al correo de la asociación */
  const form = document.getElementById("formContacto");
  if (form) {
    const btn = form.querySelector("button[type='submit']");
    const feedback = document.getElementById("formFeedback");
    const original = btn.innerHTML;

    form.addEventListener("submit", async e => {
      e.preventDefault();
      feedback.textContent = "";
      feedback.className = "small mb-3";

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      btn.disabled = true;
      btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Enviando...';

      try {
        const datos = Object.fromEntries(new FormData(form).entries());
        const response = await fetch("https://formsubmit.co/ajax/eufoniasdelmagdalena@gmail.com", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(datos)
        });

        let resultado = {};
        try {
          resultado = await response.json();
        } catch (_) {
          throw new Error("El servicio de correo devolvió una respuesta inesperada.");
        }

        if (!response.ok || resultado.success === false || resultado.success === "false") {
          throw new Error(resultado.message || "No se pudo enviar el mensaje. Inténtalo nuevamente.");
        }

        feedback.textContent = "¡Gracias por escribirnos! Tu solicitud fue enviada. Pronto nos pondremos en contacto contigo.";
        feedback.classList.add("text-success");
        btn.innerHTML = '<i class="bi bi-check-circle-fill me-2" aria-hidden="true"></i>¡Mensaje enviado!';
        form.reset();
      } catch (error) {
        console.error("Error al enviar el formulario de contacto:", error);
        feedback.textContent = "No pudimos enviar tu mensaje en este momento. Por favor, inténtalo de nuevo o escríbenos por WhatsApp.";
        feedback.classList.add("text-danger");
        btn.innerHTML = original;
        btn.disabled = false;
      }

      if (!btn.disabled) return;
      window.setTimeout(() => {
        btn.innerHTML = original;
        btn.disabled = false;
      }, 4000);
    });
  }

  /* PARALLAX SUTIL en el héroe del carrusel */
  const overlays = document.querySelectorAll(".overlay-modern");
  window.addEventListener("scroll", () => {
    const sy = window.scrollY;
    overlays.forEach(o => {
      o.style.transform = `translateY(${sy * 0.25}px)`;
    });
  }, { passive: true });

}); // fin DOMContentLoaded

// CATÁLOGO: agrega nuevos objetos a baseProductos para ampliar el carrusel.
document.addEventListener("DOMContentLoaded", () => {
  const numeroWhatsapp = "573203020044";
  const pedido = (nombre) => `https://wa.me/${numeroWhatsapp}?text=${encodeURIComponent(`Hola, me interesa ${nombre}. ¿Me pueden brindar más información?`)}`;
  const baseProductos = [
    {
      id: 1,
      nombre: "Colinos de café",
      descripcion: "Producidos a partir de semillas certificadas. Variedades Castillo Tambo, Borbón, Caturra, Catuaí y otros varietales según disponibilidad.",
      precio: "$700",
      categoria: "semillas",
      imagen: "img/colinos-cafe.webp"
    },
    {
      id: 2,
      nombre: "Anchetas regionales",
      descripcion: "Una selección de productos tradicionales y regionales, presentada en una canasta para obsequiar.",
      precio: "$120.000",
      categoria: "cafe",
      imagen: "img/ancheta-regional-referencia.webp"
    },
    {
      id: 3,
      nombre: "Artesanías y crochet",
      descripcion: "Figuras y otras piezas tejidas a mano. El precio depende del tamaño y del nivel de complejidad.",
      precio: "Desde $15.000",
      categoria: "artesanias",
      imagen: "img/artesanias-crochet.webp"
    },
    {
      id: 4,
      nombre: "Café tostado y molido",
      descripcion: "Café de origen Gigante, Huila. Perfil suave, aromático y dulce. Presentaciones: 250 g por $20.000 y 500 g por $35.000.",
      precio: "Desde $20.000",
      categoria: "cafe",
      imagen: "img/cafe.png"
    }
  ];

  const grid = document.getElementById("gridProductos");
  const inputBuscar = document.getElementById("inputBuscar");
  const botonesFiltro = document.querySelectorAll("#contenedorFiltros .btn-filter");
  const anterior = document.getElementById("productosAnterior");
  const siguiente = document.getElementById("productosSiguiente");
  const estado = document.getElementById("estadoProductos");
  const normalizar = texto => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  function actualizarFlechas() {
    const maximo = grid.scrollWidth - grid.clientWidth;
    const hayMas = maximo > 2;
    anterior.hidden = siguiente.hidden = !hayMas;
    grid.classList.toggle("catalogo-sin-desplazamiento", !hayMas);
    anterior.disabled = !hayMas || grid.scrollLeft <= 2;
    siguiente.disabled = !hayMas || grid.scrollLeft >= maximo - 2;
  }

  function moverCarrusel(direccion) {
    const tarjeta = grid.querySelector(".item-producto-animado");
    if (!tarjeta) return;
    const salto = tarjeta.getBoundingClientRect().width + parseFloat(getComputedStyle(grid).columnGap || 0);
    grid.scrollBy({left: direccion * salto, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  }

  function renderizarProductos(productosFiltrados) {
    grid.innerHTML = productosFiltrados.length ? productosFiltrados.map(prod => `
      <div class="item-producto-animado">
        <div class="producto-card-moderna">
          <div class="img-container-premium">
            <img src="${prod.imagen}" alt="${prod.nombre}" loading="lazy">
            <div class="badge-precio-premium">${prod.precio}</div>
          </div>
          <div class="producto-info p-4 d-flex flex-column justify-content-between" style="min-height: 220px;">
            <div>
              <h4 class="fw-bold mb-2">${prod.nombre}</h4>
              <p class="text-muted small mb-4">${prod.descripcion}</p>
            </div>
            <a href="${pedido(prod.nombre)}" target="_blank" rel="noopener noreferrer" class="btn btn-rojo w-100 rounded-pill fw-bold py-2">
              <i class="bi bi-whatsapp me-2"></i>Pedir por WhatsApp
            </a>
          </div>
        </div>
      </div>`).join("") : '<div class="catalogo-vacio text-center py-5"><h4 class="text-muted">No se encontraron productos coincidentes.</h4></div>';
    grid.scrollTo({left: 0, behavior: "instant"});
    estado.textContent = `${productosFiltrados.length} productos encontrados.`;
    actualizarFlechas();
  }

  function ejecutarFiltros() {
    const texto = normalizar(inputBuscar.value.trim());
    const categoria = document.querySelector("#contenedorFiltros .btn-filter.active")?.dataset.categoria || "todos";
    renderizarProductos(baseProductos.filter(prod =>
      (normalizar(prod.nombre + " " + prod.descripcion).includes(texto)) &&
      (categoria === "todos" || prod.categoria === categoria)
    ));
  }

  anterior.addEventListener("click", () => moverCarrusel(-1));
  siguiente.addEventListener("click", () => moverCarrusel(1));
  grid.addEventListener("scroll", actualizarFlechas, {passive: true});
  grid.addEventListener("keydown", e => {
    if (e.target !== grid) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      moverCarrusel(e.key === "ArrowRight" ? 1 : -1);
    }
  });
  window.addEventListener("resize", actualizarFlechas);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(actualizarFlechas).observe(grid);
  inputBuscar.addEventListener("input", ejecutarFiltros);
  botonesFiltro.forEach(btn => btn.addEventListener("click", () => {
    botonesFiltro.forEach(b => { b.classList.toggle("active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
    ejecutarFiltros();
  }));
  botonesFiltro.forEach(b => b.setAttribute("aria-pressed", String(b.classList.contains("active"))));
  renderizarProductos(baseProductos);
});
