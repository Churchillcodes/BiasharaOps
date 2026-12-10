import { useState } from 'react';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader.jsx';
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
import { useAuth } from '../../context/AuthContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useForm } from '../../hooks/useForm.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { MOVEMENT_TYPES } from '../../constants/statuses.js';
import { inventoryService } from '../../services/inventoryService.js';
import { productsService } from '../../services/productsService.js';
import { formatDateTime } from '../../utils/format.js';

function validateMovement(values) {
  const errors = {};
  if (!values.productId) errors.productId = 'Product is required';
  const qty = Number(values.quantityChange);
  if (!Number.isInteger(qty)) {
    errors.quantityChange = 'Quantity must be a whole number';
  } else if (values.type === MOVEMENT_TYPES.STOCK_IN && qty <= 0) {
    errors.quantityChange = 'Stock-in quantity must be positive';
  } else if (values.type === MOVEMENT_TYPES.ADJUSTMENT && qty === 0) {
    errors.quantityChange = 'Adjustment quantity cannot be zero';
  }
  if (values.type === MOVEMENT_TYPES.ADJUSTMENT && !values.note.trim()) {
    errors.note = 'A note is required for stock adjustments';
  }
  return errors;
}

export default function InventoryPage() {
  const { can } = useAuth();
  const canRecord = can(PERMISSIONS.INVENTORY_RECORD);

  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [movementsPage, setMovementsPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);

  const {
    data: stockData,
    loading: stockLoading,
    error: stockError,
    refetch: refetchStock,
  } = useFetch(
    () =>
      lowStockOnly
        ? inventoryService.listLowStock({ limit: 100 })
        : productsService.list({ limit: 100 }),
    [lowStockOnly]
  );

  const {
    data: movementsData,
    loading: movementsLoading,
    error: movementsError,
    refetch: refetchMovements,
  } = useFetch(
    () =>
      inventoryService.listMovements({
        productId: selectedProductId || undefined,
        page: movementsPage,
      }),
    [selectedProductId, movementsPage]
  );

  const products = stockData?.items || [];

  const form = useForm(
    {
      productId: '',
      type: MOVEMENT_TYPES.STOCK_IN,
      quantityChange: '',
      note: '',
    },
    validateMovement
  );

  const openModal = () => {
    form.reset({
      productId: selectedProductId || products[0]?._id || '',
      type: MOVEMENT_TYPES.STOCK_IN,
      quantityChange: '',
      note: '',
    });
    setModalOpen(true);
  };

  const handleRecord = form.handleSubmit(async (values) => {
    await inventoryService.recordMovement({
      productId: values.productId,
      type: values.type,
      quantityChange: Number(values.quantityChange),
      note: values.note.trim(),
    });
    toast.success('Stock movement recorded');
    setModalOpen(false);
    refetchStock();
    refetchMovements();
  });

  const stockColumns = [
    { key: 'name', label: 'Product' },
    { key: 'sku', label: 'SKU', render: (row) => row.sku || '—' },
    { key: 'quantity', label: 'In stock', align: 'right', render: (row) => row.quantity },
    {
      key: 'reorderThreshold',
      label: 'Threshold',
      align: 'right',
      render: (row) => row.reorderThreshold,
    },
    {
      key: 'stockStatus',
      label: 'Stock status',
      render: (row) =>
        row.quantity <= row.reorderThreshold ? (
          <Badge status="low_stock" />
        ) : (
          <Badge status="in_stock" />
        ),
    },
  ];

  const movementColumns = [
    {
      key: 'createdAt',
      label: 'Date',
      render: (row) => formatDateTime(row.createdAt),
    },
    {
      key: 'product',
      label: 'Product',
      render: (row) => row.productId?.name || '—',
    },
    {
      key: 'type',
      label: 'Type',
      render: (row) => <Badge status={row.type} />,
    },
    {
      key: 'quantityChange',
      label: 'Change',
      align: 'right',
      render: (row) => (row.quantityChange > 0 ? `+${row.quantityChange}` : row.quantityChange),
    },
    {
      key: 'balanceAfter',
      label: 'Balance after',
      align: 'right',
      render: (row) => row.balanceAfter,
    },
    {
      key: 'performedBy',
      label: 'By',
      render: (row) => row.performedBy?.fullName || '—',
    },
    { key: 'note', label: 'Note', render: (row) => row.note || '—' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        subtitle="Monitor stock balances, low-stock alerts, and movement history"
        action={
          canRecord && (
            <Button onClick={openModal} disabled={products.length === 0}>
              <Plus className="h-4 w-4" />
              Record stock
            </Button>
          )
        }
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2>Stock balances</h2>
          <label className="flex items-center gap-2 text-[13px] text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => setLowStockOnly(e.target.checked)}
            />
            Show low-stock items only
          </label>
        </div>

        {stockError ? (
          <ErrorState message={stockError} onRetry={refetchStock} />
        ) : (
          <DataTable
            columns={stockColumns}
            rows={products}
            loading={stockLoading}
            emptyTitle={lowStockOnly ? 'No low-stock products' : 'No products in inventory'}
            onRowClick={(row) => {
              setSelectedProductId(row._id);
              setMovementsPage(1);
            }}
          />
        )}
      </div>

      <div className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2>Movement history</h2>
          <div className="w-full sm:w-64">
            <Select
              value={selectedProductId}
              onChange={(e) => {
                setSelectedProductId(e.target.value);
                setMovementsPage(1);
              }}
              aria-label="Filter movements by product"
            >
              <option value="">All products</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {movementsError ? (
          <ErrorState message={movementsError} onRetry={refetchMovements} />
        ) : (
          <>
            <DataTable
              columns={movementColumns}
              rows={movementsData?.items || []}
              loading={movementsLoading}
              emptyTitle="No inventory movements recorded yet"
            />
            <Pagination meta={movementsData?.meta} onPageChange={setMovementsPage} />
          </>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record stock movement">
        <form onSubmit={handleRecord} className="space-y-3" noValidate>
          {form.serverError && (
            <div className="rounded border border-danger-600/30 bg-danger-50 px-3 py-2 text-[13px] text-danger-700">
              {form.serverError}
            </div>
          )}

          <FormField
            label="Product"
            htmlFor="mov-product"
            error={form.errors.productId}
            required
          >
            <Select
              id="mov-product"
              name="productId"
              value={form.values.productId}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.productId)}
            >
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} (Stock: {p.quantity})
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Movement type" htmlFor="mov-type" required>
            <Select
              id="mov-type"
              name="type"
              value={form.values.type}
              onChange={form.handleChange}
            >
              <option value={MOVEMENT_TYPES.STOCK_IN}>Stock in (+)</option>
              <option value={MOVEMENT_TYPES.ADJUSTMENT}>Adjustment (+/-)</option>
            </Select>
          </FormField>

          <FormField
            label="Quantity change"
            htmlFor="mov-qty"
            error={form.errors.quantityChange}
            hint={
              form.values.type === MOVEMENT_TYPES.ADJUSTMENT
                ? 'Use a negative number to reduce stock or positive to increase.'
                : 'Positive whole number to add to stock.'
            }
            required
          >
            <Input
              id="mov-qty"
              name="quantityChange"
              type="number"
              step="1"
              value={form.values.quantityChange}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.quantityChange)}
            />
          </FormField>

          <FormField
            label="Note"
            htmlFor="mov-note"
            error={form.errors.note}
            required={form.values.type === MOVEMENT_TYPES.ADJUSTMENT}
          >
            <Textarea
              id="mov-note"
              name="note"
              value={form.values.note}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.note)}
              rows={2}
              placeholder="Reason or supplier reference"
            />
          </FormField>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.submitting}>
              {form.submitting ? 'Saving...' : 'Save movement'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
