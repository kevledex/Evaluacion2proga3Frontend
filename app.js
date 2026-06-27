const CORE_URL = "http://localhost:8080/api";

document.addEventListener("DOMContentLoaded", () => {
    sincronizarTodo();
});

function sincronizarTodo() {
    cargarPonentes();
    cargarEventos();
}

async function cargarPonentes() {
    try {
        const response = await fetch(`${CORE_URL}/ponentes`);
        const ponentes = await response.json();
        const select = document.getElementById("f-evento-ponente");
        select.innerHTML = '<option value="">Seleccione un ponente</option>';
        ponentes.forEach(p => {
            const option = document.createElement("option");
            option.value = p.id;
            option.textContent = p.nombre;
            select.appendChild(option);
        });
    } catch (e) {
        console.error(e);
    }
}

async function cargarEventos() {
    try {
        const response = await fetch(`${CORE_URL}/eventos`);
        const eventos = await response.json();
        renderizarEventos(eventos);
    } catch (e) {
        renderizarEventos([]);
    }
}

function renderizarEventos(data) {
    const contenedor = document.getElementById("grid-eventos");
    contenedor.innerHTML = "";

    if (!data || data.length === 0 || data.error) {
        contenedor.innerHTML = `<div class="col-span-full border border-slate-700 bg-slate-800/40 rounded-xl p-6 text-center text-xs text-slate-500 font-medium">No hay eventos registrados.</div>`;
        return;
    }

    const lista = Array.isArray(data) ? data : [data];
    lista.forEach(e => {
        const ponenteNombre = e.ponente ? e.ponente.nombre : 'Sin asignar';
        const div = document.createElement("div");
        div.className = "bg-slate-800 border border-slate-700 rounded-xl p-4 flex flex-col justify-between hover:bg-slate-700 transition-colors";
        div.innerHTML = `
            <div>
                <div class="flex justify-between items-center mb-3">
                    <span class="text-[10px] text-sky-400 bg-sky-950/40 border border-sky-800/40 px-2 py-0.5 rounded font-bold">ID: ${e.id}</span>
                    <span class="text-[10px] uppercase font-bold text-emerald-400">${e.tipo}</span>
                </div>
                <h4 class="text-sm font-bold text-white">${e.nombre}</h4>
                <p class="text-xs text-slate-400 mt-1">Fecha: ${e.fecha} | Capacidad: ${e.capacidad}</p>
                <p class="text-xs text-indigo-400 mt-2 font-semibold">Ponente: ${ponenteNombre}</p>
            </div>
            <button onclick="eliminarEvento(${e.id})" class="mt-4 bg-red-600/20 text-red-400 border border-red-600/50 hover:bg-red-600 hover:text-white transition-colors text-xs py-1.5 rounded w-full font-bold">Eliminar</button>
        `;
        contenedor.appendChild(div);
    });
}

async function ejecutarAccion() {
    const feedback = document.getElementById("form-feedback");
    feedback.textContent = "";

    const payload = {
        nombre: document.getElementById("f-evento-nombre").value,
        tipo: document.getElementById("f-evento-tipo").value,
        fecha: document.getElementById("f-evento-fecha").value,
        capacidad: parseInt(document.getElementById("f-evento-capacidad").value) || 0,
        ponente: { id: parseInt(document.getElementById("f-evento-ponente").value) }
    };

    if (!payload.ponente.id) {
        feedback.className = "text-amber-400";
        feedback.textContent = "Debe seleccionar un ponente válido.";
        return;
    }

    try {
        const response = await fetch(`${CORE_URL}/eventos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            feedback.className = "text-emerald-400";
            feedback.textContent = "Evento registrado exitosamente.";
            sincronizarTodo();
            document.querySelectorAll('#form-evento input').forEach(i => i.value = '');
            document.getElementById("f-evento-ponente").value = '';
        } else {
            feedback.className = "text-red-400";
            feedback.textContent = "Falló la validación. Revise los datos.";
        }
    } catch (e) {
        feedback.className = "text-red-500";
        feedback.textContent = "Error de conexión con el servidor.";
    }
}

async function eliminarEvento(id) {
    if (!confirm(`¿Estás seguro que deseas eliminar el evento con ID ${id}?`)) return;

    try {
        const response = await fetch(`${CORE_URL}/eventos/${id}`, { method: "DELETE" });
        if (response.ok) {
            sincronizarTodo();
        } else {
            alert("No se pudo eliminar el evento.");
        }
    } catch (e) {
        alert("Error al conectar con la base de datos.");
    }
}