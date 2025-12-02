let products = JSON.parse(localStorage.getItem('products')) || [];
let editingId = null;

const productModal = new bootstrap.Modal(document.getElementById('productModal'));
const tableBody = document.getElementById('inventoryList');
const emptyMsg = document.getElementById('emptyMsg');
const searchInput = document.getElementById('searchInput');

document.addEventListener('DOMContentLoaded', () => {
    renderProducts();

    searchInput.addEventListener('keyup', (e) => {
        const term = e.target.value.toLowerCase();
        renderProducts(term);
    });
});

function renderProducts(searchTerm = '') {
    tableBody.innerHTML = '';

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );

    if (filteredProducts.length === 0) {
        emptyMsg.style.display = 'block';
        if (products.length > 0 && searchTerm !== '') {
            emptyMsg.innerHTML = `
                <div class="mb-3 text-muted opacity-50"><i class="fa-solid fa-search fa-3x"></i></div>
                <h5 class="text-muted">No se encontraron resultados</h5>
                <p class="text-muted small">Intenta con otro término de búsqueda.</p>
            `;
        } else {
            emptyMsg.innerHTML = `
                <div class="mb-3 text-muted opacity-50"><i class="fa-solid fa-box-open fa-3x"></i></div>
                <h5 class="text-muted">No hay productos registrados</h5>
                <p class="text-muted small">Comienza agregando uno nuevo al inventario.</p>
            `;
        }
    } else {
        emptyMsg.style.display = 'none';

        filteredProducts.forEach((product, index) => {
            const originalIndex = products.indexOf(product);

            const row = document.createElement('tr');
            row.className = 'animate-fade-in';
            row.style.animationDelay = `${index * 0.05}s`;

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

function openModal() {
    editingId = null;
    document.getElementById('productForm').reset();
    document.getElementById('modalTitle').innerText = 'Nuevo Producto';
    productModal.show();
}

function editProduct(index) {
    editingId = index;
    const product = products[index];

    document.getElementById('name').value = product.name;
    document.getElementById('price').value = product.price;
    document.getElementById('stock').value = product.stock;
    document.getElementById('category').value = product.category;

    document.getElementById('modalTitle').innerText = 'Editar Producto';
    productModal.show();
}

function saveProduct() {
    const name = document.getElementById('name').value;
    const price = document.getElementById('price').value;
    const stock = document.getElementById('stock').value;
    const category = document.getElementById('category').value;

    if (!name || !price || !stock || !category) {
        Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'Por favor completa todos los campos',
            confirmButtonColor: '#2e9a84ff'
        });
        return;
    }

    const productData = {
        name,
        price: parseFloat(price),
        stock: parseInt(stock),
        category
    };

    if (editingId !== null) {

        products[editingId] = productData;
        Swal.fire({
            icon: 'success',
            title: '¡Actualizado!',
            text: 'El producto ha sido actualizado correctamente.',
            timer: 1500,
            showConfirmButton: false
        });
    } else {
        products.push(productData);
        Swal.fire({
            icon: 'success',
            title: '¡Guardado!',
            text: 'El producto ha sido agregado correctamente.',
            timer: 1500,
            showConfirmButton: false
        });
    }

    localStorage.setItem('products', JSON.stringify(products));
    renderProducts();
    productModal.hide();
}

function deleteProduct(index) {
    Swal.fire({
        title: '¿Estás seguro?',
        text: "No podrás revertir esta acción",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#de4848ff',
        cancelButtonColor: '#cacaceff',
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
                confirmButtonColor: '#638d78ff'
            });
        }
    });
}
/* --- FUNCIÓN CERRAR SESIÓN --- */
function logout() {
    Swal.fire({
        title: '¿Cerrar sesión?',
        text: "Volverás a la pantalla de inicio de sesión",
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#3C766B', // Tu color oscuro
        cancelButtonColor: '#85C7DF',  // Tu color claro
        confirmButtonText: 'Sí, salir',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            // Redirige al login
            window.location.href = 'login.html';
        }
    });
}
