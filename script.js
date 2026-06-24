/* ============================================================
   MIKE PERFUMS — script.js
   ------------------------------------------------------------
   Este archivo controla:
   1. El número de WhatsApp (configúralo aquí abajo)
   2. La carga de productos desde products.json
   3. El buscador
   4. Los filtros de categoría
   5. El menú móvil
============================================================ */

/* ============================================================
   1. CONFIGURACIÓN — EDITA SOLO ESTA PARTE
   ------------------------------------------------------------
   Cambia el número de WhatsApp aquí. Debe llevar el código de
   país SIN el "+" y SIN espacios ni guiones.
   Ejemplo para México: 521 + número a 10 dígitos
   Ejemplo: "5215512345678"
============================================================ */
const NUMERO_WHATSAPP = "5218332875304"; // <-- CAMBIA AQUÍ TU NÚMERO

// Mensaje genérico que se usa en los botones generales (header, hero, footer, CTA)
const MENSAJE_GENERAL = "Hola Mike Perfums,vi su catologo y me gustaría más información sobre sus perfumes disponibes.";


/* ============================================================
   2. ESTADO DE LA APLICACIÓN
============================================================ */
let listaProductos = [];       // Aquí se guardan todos los productos cargados del JSON
let categoriaActiva = "Todos"; // Categoría seleccionada actualmente
let textoBusqueda = "";        // Texto escrito en el buscador


/* ============================================================
   3. REFERENCIAS A ELEMENTOS DEL DOM
============================================================ */
const productGrid = document.getElementById("productGrid");
const noResults = document.getElementById("noResults");
const resultsCount = document.getElementById("resultsCount");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");


/* ============================================================
   4. CARGA DE PRODUCTOS DESDE products.json
============================================================ */
async function cargarProductos() {
  try {
    const respuesta = await fetch("products.json");

    if (!respuesta.ok) {
      throw new Error("No se pudo cargar el archivo products.json");
    }

    listaProductos = await respuesta.json();
    renderizarProductos();
  } catch (error) {
    console.error("Error al cargar los productos:", error);
    productGrid.innerHTML = `
      <p style="grid-column: 1/-1; text-align:center; color:#B8B8B8;">
        No se pudieron cargar los productos. Verifica que el archivo "products.json" exista
        y que estés viendo la página desde un servidor local (no abriendo el archivo directo).
      </p>`;
    resultsCount.textContent = "";
  }
}


/* ============================================================
   5. CONSTRUIR EL ENLACE DE WHATSAPP PARA UN PRODUCTO
============================================================ */
function generarLinkWhatsApp(nombreProducto) {
  const mensaje = `Hola, me interesa el perfume ${nombreProducto}`;
  const mensajeCodificado = encodeURIComponent(mensaje);
  return `https://wa.me/${NUMERO_WHATSAPP}?text=${mensajeCodificado}`;
}

function generarLinkWhatsAppGeneral() {
  return `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(MENSAJE_GENERAL)}`;
}


/* ============================================================
   6. CREAR LA TARJETA HTML DE UN PRODUCTO
============================================================ */
function crearTarjetaProducto(producto) {
  const card = document.createElement("article");
  card.className = "product-card";

  // Imagen de respaldo en caso de que la imagen del producto no se encuentre
  const imagenRespaldo = "https://placehold.co/500x500/1A1A1A/D4AF37?text=Mike+Perfums";

  card.innerHTML = `
    <div class="product-image-wrap">
      ${producto.masVendido ? '<span class="product-badge">Más vendido</span>' : ""}
      <span class="product-category">${producto.categoria}</span>
      <img
        src="${producto.imagen}"
        alt="${producto.nombre}"
        loading="lazy"
        onerror="this.onerror=null; this.src='${imagenRespaldo}';"
      />
    </div>
    <div class="product-info">
      <h3 class="product-name">${producto.nombre}</h3>
      <p class="product-description">${producto.descripcion}</p>
      <div class="product-footer">
        <span class="product-price">${producto.precio}</span>
      </div>
      <a
        href="${generarLinkWhatsApp(producto.nombre)}"
        target="_blank"
        rel="noopener"
        class="btn-product-whatsapp"
      >
        Solicitar por WhatsApp
      </a>
    </div>
  `;

  return card;
}


/* ============================================================
   7. FILTRAR PRODUCTOS SEGÚN BÚSQUEDA Y CATEGORÍA
============================================================ */
function obtenerProductosFiltrados() {
  return listaProductos.filter((producto) => {
    // Coincidencia con el texto buscado (sin importar mayúsculas/minúsculas)
    const coincideBusqueda = producto.nombre
      .toLowerCase()
      .includes(textoBusqueda.toLowerCase());

    // Coincidencia con la categoría activa
    let coincideCategoria = true;
    if (categoriaActiva === "MasVendidos") {
      coincideCategoria = producto.masVendido === true;
    } else if (categoriaActiva !== "Todos") {
      coincideCategoria = producto.categoria === categoriaActiva;
    }

    return coincideBusqueda && coincideCategoria;
  });
}


/* ============================================================
   8. RENDERIZAR (DIBUJAR) LOS PRODUCTOS EN PANTALLA
============================================================ */
function renderizarProductos() {
  const productosFiltrados = obtenerProductosFiltrados();

  // Limpiar el grid antes de volver a llenarlo
  productGrid.innerHTML = "";

  if (productosFiltrados.length === 0) {
    noResults.style.display = "block";
    resultsCount.textContent = "0 perfumes encontrados";
    return;
  }

  noResults.style.display = "none";
  resultsCount.textContent = `${productosFiltrados.length} perfume${productosFiltrados.length !== 1 ? "s" : ""} encontrado${productosFiltrados.length !== 1 ? "s" : ""}`;

  const fragmento = document.createDocumentFragment();
  productosFiltrados.forEach((producto) => {
    fragmento.appendChild(crearTarjetaProducto(producto));
  });
  productGrid.appendChild(fragmento);
}


/* ============================================================
   9. EVENTOS — BUSCADOR
============================================================ */
searchInput.addEventListener("input", (evento) => {
  textoBusqueda = evento.target.value.trim();
  renderizarProductos();
});


/* ============================================================
   10. EVENTOS — FILTROS DE CATEGORÍA
============================================================ */
filterButtons.forEach((boton) => {
  boton.addEventListener("click", () => {
    // Quitar la clase "active" de todos los botones
    filterButtons.forEach((b) => b.classList.remove("active"));
    // Marcar el botón presionado como activo
    boton.classList.add("active");

    categoriaActiva = boton.dataset.categoria;
    renderizarProductos();
  });
});


/* ============================================================
   11. ASIGNAR LOS ENLACES DE WHATSAPP GENERALES
   (header, hero, banner de contacto, footer, botón flotante)
============================================================ */
function configurarBotonesWhatsAppGenerales() {
  const idsBotones = [
    "whatsappHeaderBtn",
    "whatsappHeroBtn",
    "whatsappCtaBtn",
    "whatsappFooterBtn",
    "whatsappFloat",
  ];

  const link = generarLinkWhatsAppGeneral();

  idsBotones.forEach((id) => {
    const boton = document.getElementById(id);
    if (boton) {
      boton.setAttribute("href", link);
    }
  });
}


/* ============================================================
   12. MENÚ MÓVIL (HAMBURGUESA)
============================================================ */
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");

menuToggle.addEventListener("click", () => {
  menuToggle.classList.toggle("active");
  nav.classList.toggle("active");
});

// Cerrar el menú móvil al hacer clic en un enlace
nav.querySelectorAll("a").forEach((enlace) => {
  enlace.addEventListener("click", () => {
    menuToggle.classList.remove("active");
    nav.classList.remove("active");
  });
});


/* ============================================================
   13. EFECTO DE ENCABEZADO AL HACER SCROLL
============================================================ */
const header = document.getElementById("header");
window.addEventListener("scroll", () => {
  if (window.scrollY > 30) {
    header.style.boxShadow = "0 8px 30px rgba(0,0,0,0.4)";
  } else {
    header.style.boxShadow = "none";
  }
});


/* ============================================================
   14. AÑO ACTUAL EN EL PIE DE PÁGINA
============================================================ */
document.getElementById("year").textContent = new Date().getFullYear();


/* ============================================================
   15. INICIALIZACIÓN
============================================================ */
configurarBotonesWhatsAppGenerales();
cargarProductos();
