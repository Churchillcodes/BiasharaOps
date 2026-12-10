import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import FormField from '../../components/common/FormField.jsx';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { salesService } from '../../services/salesService.js';
import { customersService } from '../../services/customersService.js';
import { productsService } from '../../services/productsService.js';
import { SALE_STATUSES } from '../../constants/statuses.js';
import { formatKES } from '../../utils/format.js';

export default function SaleFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { data: custData } = useFetch(() => customersService.list({ limit: 100 }), []);
  const { data: prodData } = useFetch(
    () => productsService.list({ isActive: 'true', limit: 100 }),
    []
  );
  const {
    data: existingSale,
    loading: loadingSale,
    error: loadError,
    refetch,
  } = useFetch(() => (isEdit ? salesService.get(id) : Promise.resolve(null)), [id, isEdit]);

  const customers = custData?.items || [];
  const products = prodData?.items || [];

  const productMap = useMemo(() => {
    const map = new Map();
    for (const p of products) map.set(p._id, p);
    return map;
  }, [products]);

  const [customerId, setCustomerId] = useState('');
  const [lines, setLines] = useState([{ productId: '', quantity: 1 }]);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    if (existingSale) {
      if (existingSale.status !== SALE_STATUSES.DRAFT) {
        navigate(`/app/sales/${existingSale._id}`, { replace: true });
        return;
      }
      setCustomerId(existingSale.customerId?._id || '');
      if (existingSale.items?.length > 0) {
        setLines(
          existingSale.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          }))
        );
      } else {
        setLines([{ productId: '', quantity: 1 }]);
      }
    }
  }, [existingSale, navigate]);

  const addLine = () => {
    setLines((prev) => [...prev, { productId: '', quantity: 1 }]);
  };

  const removeLine = (index) => {
    setLines((prev) => prev.filter((_, i) => i !== index));
  };

  const updateLine = (index, field, value) => {
    setServerError('');
    setLines((prev) =>
      prev.map((line, i) => (i === index ? { ...line, [field]: value } : line))
    );
  };

  const validItemsPayload = () => {
    const cleaned = lines
      .filter((l) => l.productId)
      .map((l) => ({
        productId: l.productId,
        quantity: Math.max(1, Number.parseInt(l.quantity, 10) || 1),
      }));
    if (cleaned.length === 0) {
      throw new Error('Add at least one product line item');
    }
    return cleaned;
  };

  const computedTotal = useMemo(() => {
    return lines.reduce((sum, line) => {
      const product = productMap.get(line.productId);
      if (!product) return sum;
      const qty = Math.max(0, Number.parseInt(line.quantity, 10) || 0);
      return sum + Number(product.sellingPrice) * qty;
    }, 0);
  }, [lines, productMap]);

  const saveDraft = async () => {
    setServerError('');
    const items = validItemsPayload();
    const payload = {
      customerId: customerId || null,
      items,
    };
    if (isEdit) {
      return salesService.update(id, payload);
    }
    return salesService.create(payload);
  };

  const handleSaveDraft = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const saved = await saveDraft();
      toast.success('Draft sale saved');
      if (!isEdit) {
        navigate(`/app/sales/${saved._id}/edit`, { replace: true });
      }
    } catch (err) {
      const msg = err?.message || 'Unable to save draft';
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplete = async () => {
    setConfirmAction(null);
    setSubmitting(true);
    setServerError('');
    try {
      const saved = await saveDraft();
      const completed = await salesService.complete(saved._id);
      toast.success('Sale completed and inventory updated');
      navigate(`/app/sales/${completed._id}`, { replace: true });
    } catch (err) {
      const msg = err?.message || 'Unable to complete sale';
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelDraft = async () => {
    setConfirmAction(null);
    setSubmitting(true);
    try {
      await salesService.cancel(id);
      toast.success('Draft sale cancelled');
      navigate(`/app/sales/${id}`, { replace: true });
    } catch (err) {
      toast.error(err?.message || 'Unable to cancel sale');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingSale) {
    return (
      <div className="py-12 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (loadError) {
    return <ErrorState message={loadError} onRetry={refetch} />;
  }

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb={
          <Link to="/app/sales" className="text-primary-700 hover:underline">
            Sales
          </Link>
        }
        title={isEdit ? 'Edit draft sale' : 'New sale'}
        subtitle={
          existingSale?.inquiryId
            ? `Linked to inquiry: ${existingSale.inquiryId.description}`
            : 'Select products and complete sale to deduct stock'
        }
      />

      <Card>
        <form onSubmit={handleSaveDraft} className="space-y-5" noValidate>
          {serverError && (
            <div className="rounded border border-danger-600/30 bg-danger-50 px-3 py-2.5 text-[13px] font-medium text-danger-700">
              {serverError}
            </div>
          )}

          <div className="max-w-md">
            <FormField label="Customer (optional)" htmlFor="sale-customer">
              <Select
                id="sale-customer"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
              >
                <option value="">Walk-in customer</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3>Line items</h3>
              <Button type="button" variant="secondary" size="sm" onClick={addLine}>
                <Plus className="h-4 w-4" />
                Add item
              </Button>
            </div>

            <div className="overflow-x-auto rounded border border-neutral-200">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead className="border-b border-neutral-200 bg-neutral-50 text-[12px] font-medium text-neutral-600">
                  <tr>
                    <th className="px-3 py-2">Product</th>
                    <th className="px-3 py-2 w-28 text-right">Unit price</th>
                    <th className="px-3 py-2 w-28 text-right">Quantity</th>
                    <th className="px-3 py-2 w-32 text-right">Line total</th>
                    <th className="px-3 py-2 w-12" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {lines.map((line, idx) => {
                    const product = productMap.get(line.productId);
                    const unitPrice = product ? Number(product.sellingPrice) : 0;
                    const qty = Math.max(0, Number.parseInt(line.quantity, 10) || 0);
                    const lineTotal = unitPrice * qty;

                    return (
                      <tr key={idx}>
                        <td className="px-3 py-2">
                          <Select
                            value={line.productId}
                            onChange={(e) => updateLine(idx, 'productId', e.target.value)}
                            aria-label={`Product row ${idx + 1}`}
                          >
                            <option value="">Select product</option>
                            {products.map((p) => (
                              <option key={p._id} value={p._id}>
                                {p.name} — {formatKES(p.sellingPrice)} (Stock: {p.quantity})
                              </option>
                            ))}
                          </Select>
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums text-neutral-700">
                          {product ? formatKES(unitPrice) : '—'}
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            type="number"
                            min="1"
                            step="1"
                            value={line.quantity}
                            onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
                            className="text-right tabular-nums"
                            aria-label={`Quantity row ${idx + 1}`}
                          />
                        </td>
                        <td className="px-3 py-2 text-right font-medium tabular-nums">
                          {product ? formatKES(lineTotal) : '—'}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {lines.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeLine(idx)}
                              aria-label="Remove line"
                              className="rounded p-1 text-neutral-500 hover:bg-neutral-100 hover:text-danger-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end border-t border-neutral-200 pt-3">
              <div className="text-right">
                <div className="text-[12px] text-neutral-600">Estimated total</div>
                <div className="text-[20px] font-semibold text-neutral-900 tabular-nums">
                  {formatKES(computedTotal)}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-4">
            <div>
              {isEdit && (
                <Button
                  type="button"
                  variant="danger"
                  disabled={submitting}
                  onClick={() => setConfirmAction('cancel')}
                >
                  Cancel draft
                </Button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button type="submit" variant="secondary" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save draft'}
              </Button>
              <Button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmAction('complete')}
              >
                {submitting ? 'Processing...' : 'Complete sale'}
              </Button>
            </div>
          </div>
        </form>
      </Card>

      <ConfirmDialog
        open={confirmAction === 'complete'}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleComplete}
        loading={submitting}
        variant="primary"
        title="Complete sale"
        message={`Complete this sale for ${formatKES(computedTotal)} and deduct sold quantities from inventory?`}
        confirmLabel="Complete sale"
      />

      <ConfirmDialog
        open={confirmAction === 'cancel'}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleCancelDraft}
        loading={submitting}
        variant="danger"
        title="Cancel draft sale"
        message="Cancel this draft sale? No stock has been deducted."
        confirmLabel="Cancel draft"
      />
    </div>
  );
}
