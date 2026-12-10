import { useState } from 'react';
import { Plus, Tags } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader.jsx';
import SearchInput from '../../components/common/SearchInput.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import FormField from '../../components/common/FormField.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import Textarea from '../../components/ui/Textarea.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { useForm } from '../../hooks/useForm.js';
import { productsService } from '../../services/productsService.js';
import { formatKES } from '../../utils/format.js';

const EMPTY_PRODUCT = {
  name: '',
  sku: '',
  categoryId: '',
  sellingPrice: '',
  openingStock: '0',
  reorderThreshold: '5',
  description: '',
  isActive: true,
};

function validateProduct(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Product name is required';
  if (!values.categoryId) errors.categoryId = 'Category is required';
  if (values.sellingPrice === '' || Number(values.sellingPrice) < 0) {
    errors.sellingPrice = 'Selling price must be 0 or greater';
  }
  if (Number(values.reorderThreshold) < 0) {
    errors.reorderThreshold = 'Reorder threshold cannot be negative';
  }
  return errors;
}

export default function ProductsPage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const { data: catData, refetch: refetchCategories } = useFetch(
    () => productsService.listCategories({ limit: 100 }),
    []
  );

  const { data, loading, error, refetch } = useFetch(
    () =>
      productsService.list({
        search: debouncedSearch || undefined,
        categoryId: categoryFilter || undefined,
        page,
      }),
    [debouncedSearch, categoryFilter, page]
  );

  const categories = catData?.items || [];

  const productForm = useForm(EMPTY_PRODUCT, validateProduct);
  const categoryForm = useForm({ name: '', description: '' }, (values) =>
    !values.name.trim() ? { name: 'Category name is required' } : {}
  );

  const openCreateProduct = () => {
    setEditingProduct(null);
    productForm.reset({
      ...EMPTY_PRODUCT,
      categoryId: categories[0]?._id || '',
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);
    productForm.reset({
      name: product.name || '',
      sku: product.sku || '',
      categoryId: product.categoryId?._id || product.categoryId || '',
      sellingPrice: String(product.sellingPrice ?? ''),
      openingStock: '0',
      reorderThreshold: String(product.reorderThreshold ?? 0),
      description: product.description || '',
      isActive: Boolean(product.isActive),
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = productForm.handleSubmit(async (values) => {
    const payload = {
      name: values.name.trim(),
      sku: values.sku.trim(),
      categoryId: values.categoryId,
      sellingPrice: Number(values.sellingPrice),
      reorderThreshold: Number(values.reorderThreshold || 0),
      description: values.description.trim(),
      isActive: Boolean(values.isActive),
    };

    if (editingProduct) {
      await productsService.update(editingProduct._id, payload);
      toast.success('Product updated');
    } else {
      await productsService.create({
        ...payload,
        openingStock: Number(values.openingStock || 0),
      });
      toast.success('Product created');
    }
    setProductModalOpen(false);
    refetch();
  });

  const handleCreateCategory = categoryForm.handleSubmit(async (values) => {
    await productsService.createCategory({
      name: values.name.trim(),
      description: values.description.trim(),
    });
    toast.success('Category added');
    categoryForm.reset({ name: '', description: '' });
    refetchCategories();
  });

  const columns = [
    { key: 'name', label: 'Product' },
    { key: 'sku', label: 'SKU', render: (row) => row.sku || '—' },
    {
      key: 'category',
      label: 'Category',
      render: (row) => row.categoryId?.name || '—',
    },
    {
      key: 'sellingPrice',
      label: 'Price',
      align: 'right',
      render: (row) => formatKES(row.sellingPrice),
    },
    {
      key: 'quantity',
      label: 'Stock',
      align: 'right',
      render: (row) => row.quantity,
    },
    {
      key: 'reorderThreshold',
      label: 'Threshold',
      align: 'right',
      render: (row) => row.reorderThreshold,
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (row) => <Badge status={row.isActive ? 'active' : 'inactive'} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <Button variant="secondary" size="sm" onClick={() => openEditProduct(row)}>
          Edit
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Products & categories"
        subtitle="Manage catalog pricing, categories, and reorder thresholds"
        action={
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => setCategoriesModalOpen(true)}>
              <Tags className="h-4 w-4" />
              Categories
            </Button>
            <Button onClick={openCreateProduct} disabled={categories.length === 0}>
              <Plus className="h-4 w-4" />
              Add product
            </Button>
          </div>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search product name or SKU..."
        />
        <div className="w-full sm:w-52">
          <Select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data?.items || []}
            loading={loading}
            emptyTitle="No products yet"
            emptyDescription={
              categories.length === 0
                ? 'Create a product category first, then add products.'
                : 'Add your first product to manage prices and stock.'
            }
            emptyAction={
              categories.length === 0 ? (
                <Button size="sm" onClick={() => setCategoriesModalOpen(true)}>
                  Add category
                </Button>
              ) : (
                <Button size="sm" onClick={openCreateProduct}>
                  Add product
                </Button>
              )
            }
          />
          <Pagination meta={data?.meta} onPageChange={setPage} />
        </>
      )}

      <Modal
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProduct ? 'Edit product' : 'Add product'}
      >
        <form onSubmit={handleSaveProduct} className="space-y-3" noValidate>
          {productForm.serverError && (
            <div className="rounded border border-danger-600/30 bg-danger-50 px-3 py-2 text-[13px] text-danger-700">
              {productForm.serverError}
            </div>
          )}

          <FormField
            label="Product name"
            htmlFor="prod-name"
            error={productForm.errors.name}
            required
          >
            <Input
              id="prod-name"
              name="name"
              value={productForm.values.name}
              onChange={productForm.handleChange}
              hasError={Boolean(productForm.errors.name)}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField
              label="Category"
              htmlFor="prod-category"
              error={productForm.errors.categoryId}
              required
            >
              <Select
                id="prod-category"
                name="categoryId"
                value={productForm.values.categoryId}
                onChange={productForm.handleChange}
                hasError={Boolean(productForm.errors.categoryId)}
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField label="SKU (optional)" htmlFor="prod-sku">
              <Input
                id="prod-sku"
                name="sku"
                value={productForm.values.sku}
                onChange={productForm.handleChange}
                placeholder="e.g. CEM-50"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormField
              label="Selling price (KES)"
              htmlFor="prod-price"
              error={productForm.errors.sellingPrice}
              required
            >
              <Input
                id="prod-price"
                name="sellingPrice"
                type="number"
                min="0"
                step="0.01"
                value={productForm.values.sellingPrice}
                onChange={productForm.handleChange}
                hasError={Boolean(productForm.errors.sellingPrice)}
              />
            </FormField>

            {!editingProduct && (
              <FormField label="Opening stock" htmlFor="prod-opening">
                <Input
                  id="prod-opening"
                  name="openingStock"
                  type="number"
                  min="0"
                  step="1"
                  value={productForm.values.openingStock}
                  onChange={productForm.handleChange}
                />
              </FormField>
            )}

            <FormField
              label="Reorder threshold"
              htmlFor="prod-threshold"
              error={productForm.errors.reorderThreshold}
            >
              <Input
                id="prod-threshold"
                name="reorderThreshold"
                type="number"
                min="0"
                step="1"
                value={productForm.values.reorderThreshold}
                onChange={productForm.handleChange}
              />
            </FormField>
          </div>

          <FormField label="Description" htmlFor="prod-desc">
            <Textarea
              id="prod-desc"
              name="description"
              value={productForm.values.description}
              onChange={productForm.handleChange}
              rows={2}
            />
          </FormField>

          {editingProduct && (
            <label className="flex items-center gap-2 text-[13px] text-neutral-700">
              <input
                type="checkbox"
                name="isActive"
                checked={productForm.values.isActive}
                onChange={productForm.handleChange}
              />
              Product is active for sale
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setProductModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={productForm.submitting}>
              {productForm.submitting
                ? 'Saving...'
                : editingProduct
                  ? 'Save changes'
                  : 'Create product'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={categoriesModalOpen}
        onClose={() => setCategoriesModalOpen(false)}
        title="Product categories"
      >
        <div className="space-y-4">
          <form onSubmit={handleCreateCategory} className="space-y-3" noValidate>
            {categoryForm.serverError && (
              <div className="rounded border border-danger-600/30 bg-danger-50 px-3 py-2 text-[13px] text-danger-700">
                {categoryForm.serverError}
              </div>
            )}
            <FormField
              label="New category name"
              htmlFor="cat-name"
              error={categoryForm.errors.name}
              required
            >
              <Input
                id="cat-name"
                name="name"
                value={categoryForm.values.name}
                onChange={categoryForm.handleChange}
                placeholder="e.g. Cement & Masonry"
              />
            </FormField>
            <FormField label="Description" htmlFor="cat-desc">
              <Input
                id="cat-desc"
                name="description"
                value={categoryForm.values.description}
                onChange={categoryForm.handleChange}
                placeholder="Optional"
              />
            </FormField>
            <Button type="submit" size="sm" disabled={categoryForm.submitting}>
              {categoryForm.submitting ? 'Adding...' : 'Add category'}
            </Button>
          </form>

          <div className="border-t border-neutral-200 pt-3">
            <div className="mb-2 text-[12px] font-medium text-neutral-600">
              Existing categories ({categories.length})
            </div>
            {categories.length === 0 ? (
              <p className="text-[13px] text-neutral-500">No categories added yet.</p>
            ) : (
              <ul className="max-h-48 divide-y divide-neutral-200 overflow-y-auto text-[13px]">
                {categories.map((c) => (
                  <li key={c._id} className="py-2">
                    <div className="font-medium text-neutral-900">{c.name}</div>
                    {c.description && (
                      <div className="text-[12px] text-neutral-600">{c.description}</div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
