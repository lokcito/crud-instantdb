const { init, id } = window.instant;

const instantdb_app_id = "xxxx-xxxxx-yyyy-yyyyy";
let globalDB; // el valor de globalDB se inicializa en null

const formNuevoProducto = document.getElementById("form-nuevo-producto"); // capturar al formulario

formNuevoProducto.addEventListener("submit", (e) => {
    // La asignacion del evento se ejecuta inmediatamente

    e.preventDefault(); // evita que la pagina se recargue
    const nombre = e.target.nombre.value;
    const precio = e.target.precio.value;
    insertarProducto(nombre, precio);
});

const formEditarProducto = document.getElementById("form-editar-producto"); // capturar al formulario
formEditarProducto.addEventListener("submit", (e) => {
    e.preventDefault(); // evita que la pagina se recargue
    
    const id = e.target.id.value;
    const nombre = e.target.nombre.value;
    const precio = e.target.precio.value;
    
    actualizarProducto(id, nombre, precio);
});

function insertarProducto(nombre, precio) {
    // insertar el producto en la base de datos
    globalDB.transact(globalDB.tx.tbl_productos[id()].create({
        nombre: nombre,
        precio: precio
    }));    
}

async function actualizarProducto(id, nombre, precio) {
    // actualizar el producto en la base de datos
    await globalDB.transact(globalDB.tx.tbl_productos[id].update({
        nombre: nombre,
        precio: precio
    }));    
}

function obtenerProductos() {
    // obtener los productos de la base de datos
    globalDB.subscribeQuery({ tbl_productos: {} }, (resp) => {
        if (resp.error) {
            console.error(resp.error.message);
            return;
        }
        if (resp.data) {
            renderizarProductos(resp.data.tbl_productos);
        }
    });
}

function renderizarProductos(productos) {
    // productos es un Array de diccionarios

    const tbody = document.getElementById("tbody-content");
    tbody.innerHTML = "";

    productos.forEach((item) => {
        const registro = document.createElement("tr");
        registro.innerHTML = `
            <td>${item.id}</td>
            <td>${item.nombre}</td>
            <td>${item.precio}</td>
            <td>
                <button type="button" onclick="eliminarProducto('${item.id}')" class="btn btn-danger">Eliminar</button>
                <button type="button" onclick="editarProducto('${item.id}', '${item.nombre}', '${item.precio}')" class="btn btn-warning">Editar</button>
            </td>
        `;
        tbody.appendChild(registro);
    });
}

function eliminarProducto(id) {
    var ok = confirm("¿Estas seguro de eliminar el producto? " + id);
    if (ok) {
        globalDB.transact(globalDB.tx.tbl_productos[id].delete());
    }
}

function editarProducto(id, nombre, precio) {
    document.getElementById("nombre-editar").value = nombre;
    document.getElementById("precio-editar").value = precio;
    document.getElementById("id-editar").value = id;
    document.getElementById("div-editar").style.display = "block";
    document.getElementById("div-nuevo").style.display = "none";
}

function cancelarEdicion() {
    document.getElementById("div-editar").style.display = "none";
    document.getElementById("div-nuevo").style.display = "block";
}

async function iniciarDb() {
    // se crea la instancia de la base de datos
    globalDB = await init({ appId: instantdb_app_id });
    obtenerProductos();
}

setTimeout(() => {
    iniciarDb(); // inicia la base de datos
}, 100);