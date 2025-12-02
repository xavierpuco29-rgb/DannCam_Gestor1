/* =========================================
   GESTIÓN DE PRODUCTOS - DANNCAM
   ========================================= */

// Cargar productos del LocalStorage
let products = JSON.parse(localStorage.getItem('products')) || [];
let editingId = null;

// Referencias al DOM (Bootstrap Modal y elementos)
// Asegúrate de que el ID del modal en tu HTML sea 'productModal'
const productModalEl = document.getElementById('productModal');
let productModal; 
if(productModalEl) {
    productModal = new bootstrap.Modal(productModalEl);
}

const tableBody = document.getElementById('inventoryList');
const emptyMsg = document.getElementById('emptyMsg');
const searchInput = document.getElementById('searchInput');

// Inicialización al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    // Solo renderizamos si estamos en la página del panel (que tiene la tabla)
    if(tableBody) {
        renderProducts();
        
        // Listener para el buscador
        if(searchInput) {
            searchInput.addEventListener('keyup', (e) => {
                const term = e.target.value.toLowerCase();
                renderProducts(term);
            });
        }
    }
});

/* --- 1. RENDERIZAR TABLA DE PRODUCTOS --- */
function renderProducts(searchTerm = '') {
    // Limpiamos la tabla
    tableBody.innerHTML = '';

    // Filtramos según búsqueda
    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );

    // Estado: Sin resultados o Sin productos
    if (filteredProducts.length === 0) {
        emptyMsg.style.display = 'block';
        if (products.length > 0 && searchTerm !== '') {
            // Hay productos pero no coinciden con la búsqueda
            emptyMsg.innerHTML = `
                <div class="mb-3 text-muted opacity-50"><i class="fa-solid fa-search fa-3x"></i></div>
                <h5 class="text-muted">No se encontraron resultados</h5>
                <p class="text-muted small">Intenta con otro término de búsqueda.</p>
            `;
        } else {
            // No hay productos en absoluto
            emptyMsg.innerHTML = `
                <div class="mb-3 text-muted opacity-50"><i class="fa-solid fa-box-open fa-3x"></i></div>
                <h5 class="text-muted">No hay productos registrados</h5>
                <p class="text-muted small">Comienza agregando uno nuevo al inventario.</p>
            `;
        }
    } else {
        emptyMsg.style.display = 'none';

        // Dibujamos cada fila
        filteredProducts.forEach((product) => {
            const originalIndex = products.indexOf(product); // Importante para editar/borrar el correcto

            const row = document.createElement('tr');
            row.className = 'animate-fade-in';

            // Lógica de Stock (Badge)
            const isLowStock = product.stock < 5;
            const stockBadge = isLowStock
                ? `<span class="badge badge-stock-low"><i class="fa-solid fa-triangle-exclamation me-1"></i> Bajo (${product.stock})</span>`
                : `<span class="badge badge-stock-ok"><i class="fa-solid fa-check me-1"></i> En Stock (${product.stock})</span>`;

            row.innerHTML = `
                <td class="ps-4">
                    <div class="d-flex align-items-center">
                        <div class="bg-light rounded p-2 me-3" style="color: #3C766B;">
                            <i class="fa-solid fa-box"></i>
                        </div>
                        <span class="fw-bold text-dark">${product.name}</span>
                    </div>
                </td>
                <td><span class="badge badge-category">${product.category}</span></td>
                <td class="fw-bold text-dark">$${parseFloat(product.price).toFixed(2)}</td>
                <td>${stockBadge}</td>
                <td class="text-end pe-4">
                    <div class="d-flex justify-content-end gap-2">
                        <button class="btn btn-action btn-edit" onclick="editProduct(${originalIndex})" title="Editar">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button class="btn btn-action btn-delete" onclick="deleteProduct(${originalIndex})" title="Eliminar">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }
}

/* --- 2. ABRIR MODAL (NUEVO) --- */
function openModal() {
    editingId = null;
    document.getElementById('productForm').reset();
    document.getElementById('modalTitle').innerText = 'Nuevo Producto';
    
    // Limpiar validaciones visuales previas
    document.querySelectorAll('.form-control, .form-select').forEach(el => el.classList.remove('is-invalid'));
    
    productModal.show();
}

/* --- 3. ABRIR MODAL (EDITAR) --- */
function editProduct(index) {
    editingId = index;
    const product = products[index];

    // Llenar formulario con datos existentes
    document.getElementById('name').value = product.name;
    document.getElementById('price').value = product.price;
    document.getElementById('stock').value = product.stock;
    document.getElementById('category').value = product.category;

    document.getElementById('modalTitle').innerText = 'Editar Producto';
    
    // Limpiar validaciones
    document.querySelectorAll('.form-control, .form-select').forEach(el => el.classList.remove('is-invalid'));
    
    productModal.show();
}

/* --- 4. GUARDAR (CON VALIDACIONES) --- */
function saveProduct() {
    // 1. Obtener valores
    const nameInput = document.getElementById('name');
    const priceInput = document.getElementById('price');
    const stockInput = document.getElementById('stock');
    const categoryInput = document.getElementById('category');

    const name = nameInput.value.trim();
    const price = parseFloat(priceInput.value);
    const stock = parseInt(stockInput.value);
    const category = categoryInput.value;

    // 2. Validaciones Lógicas
    let errores = [];

    // Validar Nombre
    if (!name) {
        errores.push("El nombre es obligatorio.");
        nameInput.classList.add('is-invalid');
    } else if (name.length < 3) {
        errores.push("El nombre debe tener al menos 3 caracteres.");
        nameInput.classList.add('is-invalid');
    } else {
        nameInput.classList.remove('is-invalid');
    }

    // Validar Precio
    if (!priceInput.value || isNaN(price)) {
        errores.push("Ingresa un precio válido.");
        priceInput.classList.add('is-invalid');
    } else if (price <= 0) {
        errores.push("El precio debe ser mayor a 0.");
        priceInput.classList.add('is-invalid');
    } else {
        priceInput.classList.remove('is-invalid');
    }

    // Validar Stock
    if (!stockInput.value || isNaN(stock)) {
        errores.push("Ingresa una cantidad de stock válida.");
        stockInput.classList.add('is-invalid');
    } else if (stock < 0) {
        errores.push("El stock no puede ser negativo.");
        stockInput.classList.add('is-invalid');
    } else {
        stockInput.classList.remove('is-invalid');
    }

    // Validar Categoría
    if (!category) {
        errores.push("Selecciona una categoría.");
        categoryInput.classList.add('is-invalid');
    } else {
        categoryInput.classList.remove('is-invalid');
    }

    // 3. Si hay errores, detener
    if (errores.length > 0) {
        const listaErrores = errores.map(e => `<li style="text-align:left">${e}</li>`).join('');
        Swal.fire({
            icon: 'warning',
            title: 'Atención',
            html: `<ul style="list-style:none; padding:0; color:#555">${listaErrores}</ul>`,
            confirmButtonColor: '#2e9a84ff'
        });
        return;
    }

    // 4. Crear objeto
    const productData = {
        name,
        price: parseFloat(price.toFixed(2)),
        stock: stock,
        category
    };

    // 5. Guardar o Actualizar
    if (editingId !== null) {
        products[editingId] = productData;
        Swal.fire({
            icon: 'success',
            title: '¡Actualizado!',
            text: 'Producto editado correctamente.',
            timer: 1500,
            showConfirmButton: false,
            color: '#3C766B'
        });
    } else {
        products.push(productData);
        Swal.fire({
            icon: 'success',
            title: '¡Guardado!',
            text: 'Producto agregado al inventario.',
            timer: 1500,
            showConfirmButton: false,
            color: '#3C766B'
        });
    }

    localStorage.setItem('products', JSON.stringify(products));
    renderProducts();
    productModal.hide();
}

/* --- 5. ELIMINAR --- */
function deleteProduct(index) {
    Swal.fire({
        title: '¿Estás seguro?',
        text: "No podrás revertir esta acción",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#de4848ff',
        cancelButtonColor: '#85C7DF',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            products.splice(index, 1);
            localStorage.setItem('products', JSON.stringify(products));
            renderProducts();

            Swal.fire({
                title: '¡Eliminado!',
                text: 'El producto ha sido eliminado.',
                icon: 'success',
                confirmButtonColor: '#58B4A6',
                timer: 1500,
                showConfirmButton: false
            });
        }
    });
}

/* --- 6. CERRAR SESIÓN (LOGOUT) --- */
function logout() {
    Swal.fire({
        title: '¿Cerrar sesión?',
        text: "Volverás a la pantalla de inicio",
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#3C766B',
        cancelButtonColor: '#85C7DF',
        confirmButtonText: 'Sí, salir',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            // NOTA: Si renombraste login.html a index.html para GitHub, usa 'index.html'.
            // Si no lo renombraste, cambia esto a 'login.html'.
            window.location.href = 'index.html'; 
        }
    });
}