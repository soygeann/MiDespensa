// ==========================================================================
// 🗃️ ESTADO DE LA APLICACIÓN
// ==========================================================================
const categoriasIniciales = {
    despensa: { nombre: "🍞 Despensa", icono: "fa-box-open" },
    frescos: { nombre: "🥦 Frescos", icono: "fa-apple-whole" },
    carnes: { nombre: "🥩 Carnes", icono: "fa-drumstick-bite" },
    higiene: { nombre: "🧼 Higiene", icono: "fa-soap" },
    limpieza: { fontA: "fa-broom", nombre: "🧽 Limpieza", icono: "fa-broom" },
    otros: { nombre: "✨ Otros", icono: "fa-star" }
};

let categorias = JSON.parse(localStorage.getItem('categorias')) || categoriasIniciales;

let productos = JSON.parse(localStorage.getItem('productos')) || [
    { id: 1, nombre: "Leche Entera", cantidad_actual: 3, precio_estimado: 1.50, categoria: "despensa", en_carrito: 0, cantidad_a_comprar: 0 },
    { id: 2, nombre: "Café Molido", cantidad_actual: 1, precio_estimado: 4.20, categoria: "despensa", en_carrito: 0, cantidad_a_comprar: 0 }
];

let filtroCategoria = "todos";

// ==========================================================================
// 🔌 SELECTORES DOM
// ==========================================================================
const vistaInventario = document.getElementById('vista-inventario');
const vistaCarrito = document.getElementById('vista-carrito');
const tabInventario = document.getElementById('tab-inventario');
const tabCarrito = document.getElementById('tab-carrito');
const listaInventario = document.getElementById('lista-inventario');
const listaCarritoItems = document.getElementById('lista-carrito-items');
const barraFiltros = document.getElementById('barra-filtros');
const bannerTotal = document.getElementById('banner-total');
const montoTotal = document.getElementById('monto-total');

// Modales y Formularios
const modalProducto = document.getElementById('modal-producto');
const modalTitulo = document.getElementById('modal-titulo');
const btnGuardarTexto = document.getElementById('btn-guardar-texto');
const formProducto = document.getElementById('form-producto');
const prodIdEdicion = document.getElementById('prod-id-edicion');
const selectCategoria = document.getElementById('prod-categoria');
const btnEliminarProd = document.getElementById('btn-eliminar-prod');

const modalAjustes = document.getElementById('modal-ajustes');
const formCategoria = document.getElementById('form-categoria');

// Botones disparadores
const btnAbrirModal = document.getElementById('btn-abrir-modal');
const btnCerrarModal = document.getElementById('btn-cerrar-modal');
const btnAbrirAjustes = document.getElementById('btn-abrir-ajustes');
const btnCerrarAjustes = document.getElementById('btn-cerrar-ajustes');
const btnFinalizarCompra = document.getElementById('btn-finalizar-compra');

// ==========================================================================
// 🔄 FUNCIONES DE PERSISTENCIA Y RENDERIZADO
// ==========================================================================

function guardarEnStorage() {
    localStorage.setItem('productos', JSON.stringify(productos));
    localStorage.setItem('categorias', JSON.stringify(categorias));
}

function renderizarApp() {
    actualizarSelectCategorias();
    renderizarFiltros();
    renderizarInventario();
    renderizarCarrito();
    calcularTotalCarrito();
}

function actualizarSelectCategorias() {
    if(!selectCategoria) return;
    selectCategoria.innerHTML = '<option value="" disabled selected>Selecciona una categoría</option>';
    Object.keys(categorias).forEach(key => {
        selectCategoria.innerHTML += `<option value="${key}">${categorias[key].nombre}</option>`;
    });
}

function renderizarFiltros() {
    if(!barraFiltros) return;
    barraFiltros.innerHTML = `
        <button class="filtro-btn ${filtroCategoria === 'todos' ? 'active' : ''}" onclick="cambiarFiltro('todos')">🔥 Todos</button>
    `;
    Object.keys(categorias).forEach(key => {
        barraFiltros.innerHTML += `
            <button class="filtro-btn ${filtroCategoria === key ? 'active' : ''}" onclick="cambiarFiltro('${key}')">
                ${categorias[key].nombre}
            </button>
        `;
    });
}

function renderizarInventario() {
    if(!listaInventario) return;
    listaInventario.innerHTML = '';
    
    const productosFiltrados = productos.filter(p => filtroCategoria === 'todos' || p.categoria === filtroCategoria);

    if (productosFiltrados.length === 0) {
        listaInventario.innerHTML = '<p style="color: var(--texto-mutado); grid-column: 1/-1; text-align: center; padding: 20px;">No hay productos en esta categoría.</p>';
        return;
    }

    productosFiltrados.forEach(prod => {
        const tarjeta = document.createElement('div');
        tarjeta.className = 'tarjeta-producto';
        
        const catInfo = categorias[prod.categoria] || { icono: "fa-star", nombre: "Otros" };
        
        tarjeta.innerHTML = `
            <button class="btn-editar-prod" onclick="abrirModalEdicion(${prod.id})"><i class="fa-solid fa-pen"></i></button>
            <div class="producto-categoria-badge badge-${prod.categoria || 'otros'}">
                <i class="fa-solid ${catInfo.icono}"></i>
            </div>
            <div class="producto-info">
                <h3>${prod.nombre}</h3>
                <p class="precio">$${prod.precio_estimado.toFixed(2)}</p>
                <div class="control-stock">
                    <button class="btn-qty" onclick="cambiarStock(${prod.id}, -1)"><i class="fa-solid fa-minus"></i></button>
                    <span class="cantidad">${prod.cantidad_actual}</span>
                    <button class="btn-qty" onclick="cambiarStock(${prod.id}, 1)"><i class="fa-solid fa-plus"></i></button>
                </div>
            </div>
            <button class="btn-al-carrito" style="${prod.en_carrito ? 'background-color: #bae6fd; color: #0369a1;' : ''}" onclick="toggleCarrito(${prod.id})">
                <i class="${prod.en_carrito ? 'fa-solid fa-circle-check' : 'fa-solid fa-cart-plus'}"></i> 
                ${prod.en_carrito ? 'En Carrito' : 'Comprar'}
            </button>
        `;
        listaInventario.appendChild(tarjeta);
    });
}

function renderizarCarrito() {
    if(!listaCarritoItems) return;
    listaCarritoItems.innerHTML = '';
    const itemsEnCarrito = productos.filter(p => p.en_carrito === 1);
    
    if (itemsEnCarrito.length === 0) {
        listaCarritoItems.innerHTML = '<p style="color: var(--texto-mutado); text-align: center; padding: 20px;">Tu lista de compras está vacía.</p>';
        return;
    }

    itemsEnCarrito.forEach(prod => {
        const item = document.createElement('div');
        item.className = 'tarjeta-producto'; 
        item.style.flexDirection = 'row';
        item.style.height = '90px';
        item.style.alignItems = 'center';
        item.style.paddingRight = '12px';
        
        const catInfo = categorias[prod.categoria] || { icono: "fa-star" };

        item.innerHTML = `
            <div class="producto-categoria-badge badge-${prod.categoria || 'otros'}" style="width: 60px; height: 100%; font-size: 1.5rem; border-radius: 12px 0 0 12px; margin-bottom: 0;">
                <i class="fa-solid ${catInfo.icono}"></i>
            </div>
            <div class="producto-info" style="padding: 8px 12px; margin-bottom: 0;">
                <h3 style="margin-bottom: 2px;">${prod.nombre}</h3>
                <div style="display: flex; gap: 10px; align-items: center;">
                    <input type="number" value="${prod.precio_estimado.toFixed(2)}" step="0.01" 
                        style="width: 70px; padding: 2px 4px; border: 1px solid #ddd; border-radius: 4px; font-weight: bold; color: var(--color-primario);"
                        onchange="actualizarPrecioCarrito(${prod.id}, this.value)">
                    <div class="control-stock" style="margin-bottom: 0; width: 100px;">
                        <button class="btn-qty" onclick="cambiarCantidadCompra(${prod.id}, -1)"><i class="fa-solid fa-minus"></i></button>
                        <span class="cantidad">${prod.cantidad_a_comprar}</span>
                        <button class="btn-qty" onclick="cambiarCantidadCompra(${prod.id}, 1)"><i class="fa-solid fa-plus"></i></button>
                    </div>
                </div>
            </div>
            <button onclick="toggleCarrito(${prod.id})" style="background: none; border: none; color: var(--color-peligro); font-size: 1.2rem; cursor: pointer; margin-left: auto;">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        `;
        listaCarritoItems.appendChild(item);
    });
}

// ==========================================================================
// ⚡ ACCIONES
// ==========================================================================

function cambiarFiltro(catKey) {
    filtroCategoria = catKey;
    renderizarFiltros();
    renderizarInventario();
}

function cambiarStock(id, cambio) {
    const prod = productos.find(p => p.id === id);
    if (prod) {
        prod.cantidad_actual = Math.max(0, prod.cantidad_actual + cambio);
        guardarEnStorage();
        renderizarInventario();
    }
}

function toggleCarrito(id) {
    const prod = productos.find(p => p.id === id);
    if (prod) {
        prod.en_carrito = prod.en_carrito === 1 ? 0 : 1;
        if (prod.en_carrito === 1 && prod.cantidad_a_comprar === 0) {
            prod.cantidad_a_comprar = 1;
        }
        guardarEnStorage();
        renderizarApp();
    }
}

function cambiarCantidadCompra(id, cambio) {
    const prod = productos.find(p => p.id === id);
    if (prod) {
        prod.cantidad_a_comprar = Math.max(1, prod.cantidad_a_comprar + cambio);
        guardarEnStorage();
        renderizarCarrito();
        calcularTotalCarrito();
    }
}

function actualizarPrecioCarrito(id, nuevoPrecio) {
    const prod = productos.find(p => p.id === id);
    if (prod && !isNaN(nuevoPrecio)) {
        prod.precio_estimado = parseFloat(nuevoPrecio);
        guardarEnStorage();
        calcularTotalCarrito();
    }
}

function calcularTotalCarrito() {
    if(!montoTotal) return;
    const total = productos
        .filter(p => p.en_carrito === 1)
        .reduce((sum, p) => sum + (p.precio_estimado * p.cantidad_a_comprar), 0);
    montoTotal.textContent = `$${total.toFixed(2)}`;
}

if(btnFinalizarCompra) {
    btnFinalizarCompra.addEventListener('click', () => {
        const itemsEnCarrito = productos.filter(p => p.en_carrito === 1);
        if (itemsEnCarrito.length === 0) return;

        productos = productos.map(prod => {
            if (prod.en_carrito === 1) {
                return {
                    ...prod,
                    cantidad_actual: prod.cantidad_actual + prod.cantidad_a_comprar,
                    en_carrito: 0,
                    cantidad_a_comprar: 0
                };
            }
            return prod;
        });

        guardarEnStorage();
        renderizarApp();
        tabInventario.click();
        alert("¡Inventario actualizado!");
    });
}

// ==========================================================================
// 🎛️ NAVEGACIÓN LIMPIA (TABS)
// ==========================================================================

if(tabInventario && tabCarrito) {
    tabInventario.addEventListener('click', () => {
        tabInventario.classList.add('active');
        tabCarrito.classList.remove('active');
        vistaInventario.classList.remove('hidden');
        vistaCarrito.classList.add('hidden');
        if(bannerTotal) bannerTotal.style.display = 'flex'; 
    });

    tabCarrito.addEventListener('click', () => {
        tabCarrito.classList.add('active');
        tabInventario.classList.remove('active');
        vistaCarrito.classList.remove('hidden');
        vistaInventario.classList.add('hidden');
        renderizarCarrito();
    });
}

// ==========================================================================
// 🛠️ CONTROL DE MODALES (CREAR / EDITAR / AJUSTES)
// ==========================================================================

if(btnAbrirModal) {
    btnAbrirModal.addEventListener('click', () => {
        modalTitulo.textContent = "Añadir Producto";
        btnGuardarTexto.textContent = "Guardar";
        prodIdEdicion.value = ""; 
        if(btnEliminarProd) btnEliminarProd.classList.add('hidden');
        formProducto.reset();
        modalProducto.classList.remove('hidden');
    });
}

if(btnCerrarModal) btnCerrarModal.addEventListener('click', () => modalProducto.classList.add('hidden'));

function abrirModalEdicion(id) {
    const prod = productos.find(p => p.id === id);
    if (!prod) return;

    modalTitulo.textContent = "Editar Producto";
    btnGuardarTexto.textContent = "Actualizar Cambios";
    prodIdEdicion.value = prod.id;
    
    document.getElementById('prod-nombre').value = prod.nombre;
    document.getElementById('prod-precio').value = prod.precio_estimado;
    document.getElementById('prod-cantidad').value = prod.cantidad_actual;
    document.getElementById('prod-categoria').value = prod.categoria;

    if(btnEliminarProd) {
        btnEliminarProd.classList.remove('hidden');
        btnEliminarProd.onclick = function() {
            const confirmar = confirm(`¿Estás seguro de que quieres eliminar "${prod.nombre}"?`);
            if (confirmar) {
                productos = productos.filter(p => p.id !== id);
                guardarEnStorage();
                renderizarApp();
                modalProducto.classList.add('hidden');
            }
        };
    }

    modalProducto.classList.remove('hidden');
}

if(formProducto) {
    formProducto.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const idEdicion = prodIdEdicion.value;
        const nombre = document.getElementById('prod-nombre').value;
        const precio = parseFloat(document.getElementById('prod-precio').value);
        const cantidad = parseInt(document.getElementById('prod-cantidad').value) || 0;
        const categoria = document.getElementById('prod-categoria').value;

        if (idEdicion) {
            productos = productos.map(p => {
                if (p.id === parseInt(idEdicion)) {
                    return { ...p, nombre, precio_estimado: precio, cantidad_actual: cantidad, categoria };
                }
                return p;
            });
        } else {
            productos.push({
                id: Date.now(),
                nombre,
                precio_estimado: precio,
                cantidad_actual: cantidad,
                categoria,
                en_carrito: 0,
                cantidad_a_comprar: 0
            });
        }

        guardarEnStorage();
        renderizarApp();
        formProducto.reset();
        modalProducto.classList.add('hidden');
    });
}

// Ajustes
if(btnAbrirAjustes) btnAbrirAjustes.addEventListener('click', () => modalAjustes.classList.remove('hidden'));
if(btnCerrarAjustes) btnCerrarAjustes.addEventListener('click', () => modalAjustes.classList.add('hidden'));

if(formCategoria) {
    formCategoria.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('cat-id').value.trim().toLowerCase();
        const nombre = document.getElementById('cat-nombre').value.trim();

        if (categorias[id]) {
            alert("Esta categoría ya existe.");
            return;
        }

        categorias[id] = { nombre: nombre, icono: "fa-star" };
        
        guardarEnStorage();
        renderizarApp();
        formCategoria.reset();
        modalAjustes.classList.add('hidden');
    });
}

// Inicializar
renderizarApp();