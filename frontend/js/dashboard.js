/**
 * Dashboard module — Products CRUD UI
 */
const Dashboard = (() => {
  let currentPage = 1;
  let totalPages = 1;
  let currentSearch = '';
  let currentCategory = '';
  let allProducts = [];

  const grid = document.getElementById('products-grid');
  const emptyState = document.getElementById('empty-state');
  const pagination = document.getElementById('pagination');
  const searchInput = document.getElementById('search-input');
  const categoryFilter = document.getElementById('category-filter');
  const addBtn = document.getElementById('add-product-btn');
  const prevBtn = document.getElementById('prev-page-btn');
  const nextBtn = document.getElementById('next-page-btn');
  const pageInfo = document.getElementById('page-info');

  // Modal elements
  const productModal = document.getElementById('product-modal');
  const productForm = document.getElementById('product-form');
  const modalTitle = document.getElementById('modal-title');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalCancelBtn = document.getElementById('modal-cancel-btn');

  // Delete modal
  const deleteModal = document.getElementById('delete-modal');
  const deleteConfirmBtn = document.getElementById('delete-confirm-btn');
  const deleteCancelBtn = document.getElementById('delete-cancel-btn');
  const deleteCloseBtn = document.getElementById('delete-modal-close-btn');
  const deleteProductName = document.getElementById('delete-product-name');

  let deleteTargetId = null;

  const init = () => {
    addBtn.addEventListener('click', () => openProductModal());
    modalCloseBtn.addEventListener('click', closeProductModal);
    modalCancelBtn.addEventListener('click', closeProductModal);
    productForm.addEventListener('submit', handleProductSubmit);
    productModal.querySelector('.modal-backdrop').addEventListener('click', closeProductModal);

    deleteConfirmBtn.addEventListener('click', handleDelete);
    deleteCancelBtn.addEventListener('click', closeDeleteModal);
    deleteCloseBtn.addEventListener('click', closeDeleteModal);
    deleteModal.querySelector('.modal-backdrop').addEventListener('click', closeDeleteModal);

    let searchTimeout;
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        currentSearch = searchInput.value.trim();
        currentPage = 1;
        loadProducts();
      }, 400);
    });

    categoryFilter.addEventListener('change', () => {
      currentCategory = categoryFilter.value;
      currentPage = 1;
      loadProducts();
    });

    prevBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage--; loadProducts(); } });
    nextBtn.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; loadProducts(); } });
  };

  const loadProducts = async () => {
    try {
      let url = '/products?page=' + currentPage + '&limit=9';
      if (currentSearch) url += '&search=' + encodeURIComponent(currentSearch);
      if (currentCategory) url += '&category=' + encodeURIComponent(currentCategory);

      const res = await API.get(url);
      allProducts = res.data.products;
      const pg = res.data.pagination;
      totalPages = pg.totalPages || 1;

      updateStats();
      renderProducts();
      updatePagination(pg);
    } catch (err) {
      Toast.error(err.message || 'Failed to load products');
    }
  };

  const updateStats = async () => {
    try {
      const res = await API.get('/products?limit=999');
      const products = res.data.products;
      document.getElementById('stat-total').textContent = res.data.pagination.totalProducts;
      const inStock = products.filter(p => p.inStock).length;
      document.getElementById('stat-instock').textContent = inStock;
      document.getElementById('stat-outstock').textContent = products.length - inStock;
      const cats = new Set(products.map(p => p.category));
      document.getElementById('stat-categories').textContent = cats.size;
    } catch (e) { /* silent */ }
  };

  const renderProducts = () => {
    if (allProducts.length === 0) {
      grid.classList.add('hidden');
      emptyState.classList.remove('hidden');
      pagination.classList.add('hidden');
      return;
    }
    grid.classList.remove('hidden');
    emptyState.classList.add('hidden');

    const user = API.getUser();
    const isAdmin = user && user.role === 'admin';

    grid.innerHTML = allProducts.map(p => {
      const isOwner = user && p.createdBy && (p.createdBy._id === user._id || p.createdBy === user._id);
      const canEdit = isOwner || isAdmin;
      const creator = p.createdBy && p.createdBy.name ? p.createdBy.name : 'Unknown';

      return '<div class="product-card" data-id="' + p._id + '">' +
        '<div class="product-card-header">' +
          '<span class="product-name">' + escapeHtml(p.name) + '</span>' +
          '<span class="product-stock-badge ' + (p.inStock ? 'stock-in' : 'stock-out') + '">' +
            (p.inStock ? 'In Stock' : 'Out of Stock') + '</span>' +
        '</div>' +
        '<p class="product-description">' + escapeHtml(p.description) + '</p>' +
        '<div class="product-meta">' +
          '<span class="product-price">$' + Number(p.price).toFixed(2) + '</span>' +
          '<span class="product-category">' + escapeHtml(p.category) + '</span>' +
        '</div>' +
        '<div class="product-footer">' +
          '<span class="product-creator">by ' + escapeHtml(creator) + '</span>' +
          '<div class="product-actions">' +
            (canEdit ? '<button class="btn btn-sm btn-edit" onclick="Dashboard.editProduct(\'' + p._id + '\')">Edit</button>' : '') +
            (isAdmin ? '<button class="btn btn-sm btn-delete" onclick="Dashboard.confirmDelete(\'' + p._id + '\',\'' + escapeHtml(p.name).replace(/'/g, "\\'") + '\')">Delete</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  };

  const updatePagination = (pg) => {
    if (pg.totalPages <= 1) { pagination.classList.add('hidden'); return; }
    pagination.classList.remove('hidden');
    pageInfo.textContent = 'Page ' + pg.currentPage + ' of ' + pg.totalPages;
    prevBtn.disabled = !pg.hasPrevPage;
    nextBtn.disabled = !pg.hasNextPage;
  };

  const openProductModal = (product) => {
    productForm.reset();
    document.getElementById('product-id').value = '';
    document.getElementById('product-instock').checked = true;

    if (product) {
      modalTitle.textContent = 'Products Management';
      document.getElementById('product-id').value = product._id;
      document.getElementById('product-name').value = product.name;
      document.getElementById('product-description').value = product.description;
      document.getElementById('product-price').value = product.price;
      document.getElementById('product-category').value = product.category;
      document.getElementById('product-instock').checked = product.inStock;
    } else {
      modalTitle.textContent = 'Products Management';
    }
    productModal.classList.remove('hidden');
  };

  const closeProductModal = () => { productModal.classList.add('hidden'); };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const id = document.getElementById('product-id').value;
    const data = {
      name: document.getElementById('product-name').value.trim(),
      description: document.getElementById('product-description').value.trim(),
      price: parseFloat(document.getElementById('product-price').value),
      category: document.getElementById('product-category').value,
      inStock: document.getElementById('product-instock').checked
    };

    Loading.show();
    try {
      if (id) {
        await API.put('/products/' + id, data);
        Toast.success('Product updated!');
      } else {
        await API.post('/products', data);
        Toast.success('Product created!');
      }
      closeProductModal();
      loadProducts();
    } catch (err) {
      if (err.errors) err.errors.forEach(e => Toast.error(e.message));
      else Toast.error(err.message || 'Failed to save product');
    } finally { Loading.hide(); }
  };

  const editProduct = async (id) => {
    Loading.show();
    try {
      const res = await API.get('/products/' + id);
      openProductModal(res.data.product);
    } catch (err) {
      Toast.error(err.message || 'Failed to load product');
    } finally { Loading.hide(); }
  };

  const confirmDelete = (id, name) => {
    deleteTargetId = id;
    deleteProductName.textContent = name;
    deleteModal.classList.remove('hidden');
  };

  const closeDeleteModal = () => {
    deleteModal.classList.add('hidden');
    deleteTargetId = null;
  };

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    Loading.show();
    try {
      await API.del('/products/' + deleteTargetId);
      Toast.success('Product deleted!');
      closeDeleteModal();
      loadProducts();
    } catch (err) {
      Toast.error(err.message || 'Failed to delete product');
    } finally { Loading.hide(); }
  };

  const escapeHtml = (str) => {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  };

  return { init, loadProducts, editProduct, confirmDelete };
})();
