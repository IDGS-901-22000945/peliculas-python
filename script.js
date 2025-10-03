const API_URL = "http://127.0.0.1:5000/peliculas";

// Variable para almacenar la lista de películas y evitar múltiples llamadas a la API
let peliculasList = [];

// ---------- FUNCIONES COMUNES ----------

// Obtener todas las películas de la API
async function obtenerPeliculas() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) {
      throw new Error(`Error en la solicitud: ${res.status}`);
    }
    peliculasList = await res.json();
    return peliculasList;
  } catch (error) {
    console.error("Error al obtener las películas:", error);
    return []; // Devolver un array vacío en caso de error
  }
}

// ---------- CATÁLOGO (index.html) ----------

async function mostrarCatalogo() {
  const catalogo = document.getElementById("catalogo");
  if (!catalogo) return; // Se ejecuta solo si existe el elemento

  await obtenerPeliculas();
  catalogo.innerHTML = "";

  peliculasList.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";
    
    // Plantilla literal corregida
    const portadaHTML = p.portada ? `<img src="${p.portada}" alt="${p.titulo}" style="width:100%;border-radius:5px;">` : "";

    card.innerHTML = `
      <h3>${p.titulo}</h3>
      <p><b>Año:</b> ${p.anio}</p>
      <p><b>Género:</b> ${p.genero}</p>
      ${portadaHTML}
    `;
    catalogo.appendChild(card);
  });
}

// Llamar a la función principal del catálogo
mostrarCatalogo();

// ---------- CRUD (peliculas.html) ----------

// Solo se ejecuta si estamos en la página del CRUD
if (document.getElementById("formAgregar")) {
  const form = document.getElementById("formAgregar");
  const lista = document.getElementById("listaPeliculas");
  let editId = null;

  // Mostrar el listado de películas en la tabla
  async function cargarPeliculas() {
    await obtenerPeliculas();
    lista.innerHTML = "";

    peliculasList.forEach(p => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${p.titulo}</td>
        <td>${p.genero}</td>
        <td>${p.anio}</td>
        <td>
          <button class="editar" data-id="${p.id}">✏️</button>
          <button class="eliminar" data-id="${p.id}">❌</button>
        </td>
      `;
      lista.appendChild(row);
    });

    // Añadir event listeners a los botones dinámicamente
    document.querySelectorAll(".editar").forEach(btn => {
      btn.addEventListener("click", () => editar(btn.dataset.id));
    });

    document.querySelectorAll(".eliminar").forEach(btn => {
      btn.addEventListener("click", () => eliminar(btn.dataset.id));
    });
  }

  // Lógica para agregar o editar una película
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const nueva = {
      titulo: document.getElementById("titulo").value,
      genero: document.getElementById("genero").value,
      anio: parseInt(document.getElementById("anio").value),
    };

    if (editId) {
      // Plantilla literal corregida
      await fetch(`${API_URL}/${editId}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(nueva)
      });
      editId = null;
    } else {
      await fetch(API_URL, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(nueva)
      });
    }

    form.reset();
    await cargarPeliculas(); // Esperar a que se actualice la lista
  });

  // Función para editar una película
  async function editar(id) {
    const p = peliculasList.find(p => p.id == id);
    if (!p) return;

    document.getElementById("titulo").value = p.titulo;
    document.getElementById("genero").value = p.genero;
    document.getElementById("anio").value = p.anio;
    editId = id;
  }

  // Función para eliminar una película
  async function eliminar(id) {
    // Plantilla literal corregida
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    await cargarPeliculas(); // Esperar a que se actualice la lista
  }

  // Carga inicial de películas en la tabla
  cargarPeliculas();
}