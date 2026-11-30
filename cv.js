(() => {
  const STORAGE_KEY = "cv_interesados_contratacion";
  let idiomaIngles = false;
  function crearFormulario() {
    if (document.getElementById("formContratacion")) return;
    
    const contenedor = document.createElement("section");
    contenedor.id = "contratacion";
    contenedor.innerHTML = `
      <style>
        #contratacion button, #language button {
          transition: transform 180ms ease, background-color 180ms ease;
        }

      </style>

      
      <button id="abrirContratacion" type="button" aria-haspopup="dialog">
        ¿Quieres contratarme?
      </button>

      <button id="verInteresados" type="button" aria-haspopup="dialog" aria-controls="dialogoInteresados">
        Ver interesados
      </button>

      <dialog id="dialogoContratacion" aria-labelledby="tituloContratacion">
        <form id="formContratacion" method="dialog">
          <h2 id="tituloContratacion">Datos para una posible contratación</h2>

          <label for="nombreContratante">Nombre completo *</label>
          <input id="nombreContratante" name="nombre" type="text" required maxlength="80">

          <label for="correoContratante">Correo electrónico *</label>
          <input id="correoContratante" name="email" type="email" required maxlength="120">

          <label for="telefonoContratante">Teléfono</label>
          <input id="telefonoContratante" name="telefono" type="tel" maxlength="30">

          <label for="empresaContratante">Empresa</label>
          <input id="empresaContratante" name="empresa" type="text" maxlength="100">

          <label for="mensajeContratacion">Mensaje *</label>
          <textarea id="mensajeContratacion" name="mensaje" required maxlength="1000" rows="5"></textarea>

          <div class="acciones">
            <button id="cerrarContratacion" type="button">Cancelar</button>
            <button type="submit">Enviar datos</button>
          </div>
          <p id="estadoContratacion" role="status" aria-live="polite"></p>
        </form>
      </dialog>

      <dialog id="dialogoInteresados" aria-labelledby="tituloInteresados">
        <h2 id="tituloInteresados">Interesados en contratar</h2>
        <div id="listaInteresados"></div>
        <div class="acciones">
          <button id="cerrarInteresados" type="button">Cerrar</button>
        </div>
      </dialog>
      
      `;
    
    document.body.appendChild(contenedor);

    const dialogo = document.getElementById("dialogoContratacion");
    const form = document.getElementById("formContratacion");
    const dialogoInteresados = document.getElementById("dialogoInteresados");

    
    document.getElementById("language").addEventListener("click", () => {
      idiomaIngles = !idiomaIngles;
      document.documentElement.lang = idiomaIngles ? "en" : "es";
      const textos = idiomaIngles
        ? {  
          botonIdioma: "Es", ariaIdioma: "Change language to Spanish",
            abrir: "Would you like to hire me?", ver: "View interested people",
            titulo: "Details for a potential hire", nombre: "Full name *",
            correo: "Email address *", telefono: "Phone", empresa: "Company",
            mensaje: "Message *", cancelar: "Cancel", enviar: "Submit details",
            tituloInteresados: "People interested in hiring", cerrar: "Close",
            camposObligatorios: "Please complete all required fields.",
            registrado: "Your details were saved successfully.",
            vacio: "There are no interested people registered yet.",
            noIndicado: "Not provided", sinFecha: "No date"
          }
        : {
            botonIdioma: "En", ariaIdioma: "Change language to English",
            abrir: "¿Quieres contratarme?", ver: "Ver interesados",
            titulo: "Datos para una posible contratación", nombre: "Nombre completo *",
            correo: "Correo electrónico *", telefono: "Teléfono", empresa: "Empresa",
            mensaje: "Mensaje *", cancelar: "Cancelar", enviar: "Enviar datos",
            tituloInteresados: "Interesados en contratar", cerrar: "Cerrar",
            camposObligatorios: "Completa todos los campos obligatorios.",
            registrado: "Tus datos fueron registrados correctamente.",
            vacio: "Aún no hay interesados registrados.",
            noIndicado: "No indicado", sinFecha: "Sin fecha"
          };

      document.getElementById("language").textContent = textos.botonIdioma;
      document.getElementById("language").setAttribute("aria-label", textos.ariaIdioma);
      document.getElementById("abrirContratacion").textContent = textos.abrir;
      document.getElementById("verInteresados").textContent = textos.ver;
      document.getElementById("tituloContratacion").textContent = textos.titulo;
      document.querySelector('label[for="nombreContratante"]').textContent = textos.nombre;
      document.querySelector('label[for="correoContratante"]').textContent = textos.correo;
      document.querySelector('label[for="telefonoContratante"]').textContent = textos.telefono;
      document.querySelector('label[for="empresaContratante"]').textContent = textos.empresa;
      document.querySelector('label[for="mensajeContratacion"]').textContent = textos.mensaje;
      document.getElementById("cerrarContratacion").textContent = textos.cancelar;
      form.querySelector('button[type="submit"]').textContent = textos.enviar;
      document.getElementById("tituloInteresados").textContent = textos.tituloInteresados;
      document.getElementById("cerrarInteresados").textContent = textos.cerrar;

      const estado = document.getElementById("estadoContratacion");
      if (estado.dataset.tipo) estado.textContent = textos[estado.dataset.tipo];
      mostrarInteresados();
    });

    document.getElementById("abrirContratacion").addEventListener("click", () => {
      dialogo.showModal();
      document.getElementById("nombreContratante").focus();
    });

    document.getElementById("cerrarContratacion").addEventListener("click", () => {
      dialogo.close();
    });

    document.getElementById("verInteresados").addEventListener("click", () => {
      mostrarInteresados();
      dialogoInteresados.showModal();
    });

    document.getElementById("cerrarInteresados").addEventListener("click", () => {
      dialogoInteresados.close();
    });

    dialogoInteresados.addEventListener("click", (evento) => {
      if (evento.target === dialogoInteresados) dialogoInteresados.close();
    });

    form.addEventListener("submit", (evento) => {
      evento.preventDefault();

      const datos = Object.fromEntries(new FormData(form).entries());
      datos.nombre = datos.nombre.trim();
      datos.email = datos.email.trim();
      datos.mensaje = datos.mensaje.trim();

      if (!datos.nombre || !datos.email || !datos.mensaje) {
        const estado = document.getElementById("estadoContratacion");
        estado.dataset.tipo = "camposObligatorios";
        estado.textContent = idiomaIngles
          ? "Please complete all required fields."
          : "Completa todos los campos obligatorios.";
        return;
      }

      datos.fecha = new Date().toISOString();

      let interesados = [];
      try {
        interesados = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        if (!Array.isArray(interesados)) interesados = [];
      } catch (_error) {
        interesados = [];
      }

      interesados.push(datos);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(interesados));
      const estado = document.getElementById("estadoContratacion");
      estado.dataset.tipo = "registrado";
      estado.textContent = idiomaIngles
        ? "Your details were saved successfully."
        : "Tus datos fueron registrados correctamente.";
      form.reset();

      setTimeout(() => dialogo.close(), 1200);
    });

    function mostrarInteresados() {
      const lista = document.getElementById("listaInteresados");
      lista.replaceChildren();

      let interesados = [];
      try {
        interesados = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        if (!Array.isArray(interesados)) interesados = [];
      } catch (_error) {
        interesados = [];
      }

      if (interesados.length === 0) {
        const vacio = document.createElement("p");
        vacio.textContent = idiomaIngles
          ? "There are no interested people registered yet."
          : "Aún no hay interesados registrados.";
        lista.appendChild(vacio);
        return;
      }

      interesados.forEach((interesado, indice) => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "interesado";

        const campos = [
          [idiomaIngles ? "Name" : "Nombre", interesado.nombre],
          [idiomaIngles ? "Email" : "Correo", interesado.email],
          [idiomaIngles ? "Phone" : "Teléfono", interesado.telefono || (idiomaIngles ? "Not provided" : "No indicado")],
          [idiomaIngles ? "Company" : "Empresa", interesado.empresa || (idiomaIngles ? "Not provided" : "No indicada")],
          [idiomaIngles ? "Message" : "Mensaje", interesado.mensaje],
          [idiomaIngles ? "Date" : "Fecha", interesado.fecha ? new Date(interesado.fecha).toLocaleString() : (idiomaIngles ? "No date" : "Sin fecha")]
        ];

        campos.forEach(([etiqueta, valor]) => {
          const parrafo = document.createElement("p");
          const textoEtiqueta = document.createElement("strong");
          textoEtiqueta.textContent = `${etiqueta}: `;
          parrafo.appendChild(textoEtiqueta);
          parrafo.append(document.createTextNode(String(valor || "")));
          tarjeta.appendChild(parrafo);
        });

        const acciones = document.createElement("div");
        acciones.className = "acciones";

        const aceptar = document.createElement("button");
        aceptar.type = "button";
        aceptar.textContent = idiomaIngles ? "Accept" : "Aceptar";
        aceptar.addEventListener("click", () => {
          interesado.estado = "aceptada";
          interesados[indice] = interesado;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(interesados));

          const asunto = encodeURIComponent("Contratación aceptada");
          const cuerpo = encodeURIComponent(
            `Se aceptó la solicitud de contratación:\n\nNombre: ${interesado.nombre || ""}\nCorreo: ${interesado.email || ""}\nTeléfono: ${interesado.telefono || ""}\nEmpresa: ${interesado.empresa || ""}\nMensaje: ${interesado.mensaje || ""}\nFecha: ${interesado.fecha || ""}`
          );
          window.location.href = `mailto:\nCorreo: ${interesado.email || ""}?subject=${asunto}&body=${cuerpo}`;
        });

        const rechazar = document.createElement("button");
        rechazar.type = "button";
        rechazar.textContent = idiomaIngles ? "Reject" : "Rechazar";
        rechazar.addEventListener("click", () => {
          interesados.splice(indice, 1);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(interesados));
          mostrarInteresados();
        });

        acciones.append(aceptar, rechazar);
        tarjeta.appendChild(acciones);

        lista.appendChild(tarjeta);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", crearFormulario);
  } else {
    crearFormulario();
  }
  
})();