import { useState, useEffect, useMemo } from 'react';
import { Factory, Truck, Building2, Plus, Calendar, CheckCircle2, XCircle, Edit2, Trash2 } from 'lucide-react';
import api from '../config/api';
import { useSettings } from '../hooks/useSettings';
import { formatCurrency } from '../utils/currency';
import { getBankAccounts, adjustBankAccountBalance } from '../utils/bankAccounts';

const DIVISIONS = [
  { id: 'sofa', label: 'Sofa Manufacturing' },
  { id: 'particle_board', label: 'Particle Board' },
  { id: 'electronics', label: 'Electronics' },
];

const STORAGE_ORDERS_KEY = 'uf_manufacturing_orders';
const STORAGE_COMPANIES_KEY = 'uf_manufacturing_companies';

export default function ManufacturingDelivery() {
  const { settings } = useSettings();
  const currency = settings?.currency_symbol || '₹';

  const [activeDivision, setActiveDivision] = useState('sofa');
  const [products, setProducts] = useState([]);

  const [companies, setCompanies] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_COMPANIES_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_ORDERS_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [companyForm, setCompanyForm] = useState({ name: '', phone: '', address: '' });
  const [deliveringOrder, setDeliveringOrder] = useState(null);
  const [deliveryPayForm, setDeliveryPayForm] = useState({
    payment_method: 'office_cash',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
  });
  const [accounts] = useState(() => getBankAccounts());

  const [editingOrderId, setEditingOrderId] = useState(null);
  const [orderForm, setOrderForm] = useState({
    company_id: '',
    product_name: '',
    qty: '1',
    unit_price: '',
    paid_amount: '',
    delivery_date: new Date().toISOString().slice(0, 10),
    status: 'pending',
    notes: '',
  });

  useEffect(() => {
    api.get('/products?business_type=furniture').then(({ data }) => {
      setProducts(Array.isArray(data) ? data : []);
    }).catch(() => {});
  }, []);

  const saveCompanies = (next) => {
    setCompanies(next);
    try {
      localStorage.setItem(STORAGE_COMPANIES_KEY, JSON.stringify(next));
    } catch {}
  };

  const saveOrders = (next) => {
    setOrders(next);
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleAddCompany = (e) => {
    e.preventDefault();
    if (!companyForm.name.trim()) return;
    const newComp = {
      id: Date.now(),
      name: companyForm.name.trim(),
      phone: companyForm.phone.trim(),
      address: companyForm.address.trim(),
    };
    const next = [newComp, ...companies];
    saveCompanies(next);
    setOrderForm((f) => ({ ...f, company_id: String(newComp.id) }));
    setCompanyForm({ name: '', phone: '', address: '' });
    setShowCompanyModal(false);
  };

  const totalAmount = Math.max(0, (Number(orderForm.qty) || 0) * (Number(orderForm.unit_price) || 0));
  const paidAmt = Number(orderForm.paid_amount || 0);
  const balanceDiff = totalAmount - paidAmt; // > 0 means Credit due from company; < 0 means Advance/Excess paid

  const handleSaveOrder = (e) => {
    e.preventDefault();
    if (!orderForm.company_id || !orderForm.product_name.trim()) {
      alert('Please select a Company and enter Product Name.');
      return;
    }
    const comp = companies.find((c) => String(c.id) === String(orderForm.company_id));
    const entry = {
      id: editingOrderId || Date.now(),
      division: activeDivision,
      company_id: orderForm.company_id,
      company_name: comp?.name || 'Company',
      product_name: orderForm.product_name.trim(),
      qty: Number(orderForm.qty || 1),
      unit_price: Number(orderForm.unit_price || 0),
      total_amount: totalAmount,
      paid_amount: paidAmt,
      balance_amount: balanceDiff,
      delivery_date: orderForm.delivery_date,
      status: orderForm.status,
      notes: orderForm.notes,
      created_at: new Date().toISOString(),
    };

    if (editingOrderId) {
      saveOrders(orders.map((o) => (o.id === editingOrderId ? entry : o)));
      setEditingOrderId(null);
    } else {
      saveOrders([entry, ...orders]);
    }

    setOrderForm({
      company_id: orderForm.company_id,
      product_name: '',
      qty: '1',
      unit_price: '',
      paid_amount: '',
      delivery_date: new Date().toISOString().slice(0, 10),
      status: 'pending',
      notes: '',
    });
  };

  const startEdit = (o) => {
    setActiveDivision(o.division);
    setEditingOrderId(o.id);
    setOrderForm({
      company_id: String(o.company_id),
      product_name: o.product_name,
      qty: String(o.qty),
      unit_price: String(o.unit_price),
      paid_amount: String(o.paid_amount),
      delivery_date: o.delivery_date,
      status: o.status,
      notes: o.notes || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateStatus = (id, status) => {
    saveOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const deleteOrder = (id) => {
    if (!window.confirm('Delete this manufacturing/delivery order?')) return;
    saveOrders(orders.filter((o) => o.id !== id));
  };

  const divisionOrders = useMemo(
    () => orders.filter((o) => o.division === activeDivision),
    [orders, activeDivision]
  );

  return (
    <div className="space-y-5">
      {/* Header & 3 Division Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-[#0B3D2E] dark:text-[#F5E18E] flex items-center gap-2">
            <Factory className="w-5 h-5" />
            <span>Manufacturing &amp; B2B Delivery</span>
          </h1>
          <p className="text-xs text-[#5A6B82] dark:text-[#94A3B8]">
            Manage Sofa Manufacturing, Particle Board &amp; Electronics company supplies and delivery schedules
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {DIVISIONS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setActiveDivision(d.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeDivision === d.id
                  ? 'bg-[#0B3D2E] text-[#F5E18E] border border-[#D4AF37] shadow-sm'
                  : 'bg-white dark:bg-[#121E2C] text-[#5A6B82] border border-[#DCE5EF] dark:border-[#22354B]'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Create / Edit Manufacturing & Delivery Order */}
        <form onSubmit={handleSaveOrder} className="water-glass-card p-4 rounded-3xl space-y-3 self-start">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-[#0B3D2E] dark:text-[#F5E18E] flex items-center gap-1.5">
              <Truck className="w-4 h-4" />
              <span>{editingOrderId ? 'Edit Delivery Order' : 'New Delivery Order'}</span>
            </h2>
            <button
              type="button"
              onClick={() => setShowCompanyModal(true)}
              className="px-2.5 py-1 rounded-lg bg-[#0B3D2E] text-[#F5E18E] text-[10px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Building2 className="w-3 h-3" /> + Add Company
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#5A6B82] mb-1">Company *</label>
            <select
              required
              value={orderForm.company_id}
              onChange={(e) => setOrderForm({ ...orderForm, company_id: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DCE5EF] dark:border-[#22354B] bg-white dark:bg-[#0B131E] text-xs font-semibold"
            >
              <option value="">-- Select Company --</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name} {c.phone ? `(${c.phone})` : ''}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#5A6B82] mb-1">Product / Item *</label>
            <input
              required
              list="uf-products-list"
              value={orderForm.product_name}
              onChange={(e) => {
                const val = e.target.value;
                const found = products.find((p) => p.name.toLowerCase() === val.toLowerCase());
                setOrderForm({
                  ...orderForm,
                  product_name: val,
                  unit_price: found ? String(found.selling_price || 0) : orderForm.unit_price,
                });
              }}
              placeholder="Select or type product name"
              className="w-full px-3 py-2 rounded-xl border border-[#DCE5EF] dark:border-[#22354B] bg-white dark:bg-[#0B131E] text-xs font-semibold"
            />
            <datalist id="uf-products-list">
              {products.map((p) => (
                <option key={p.id} value={p.name} />
              ))}
            </datalist>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-[#5A6B82] mb-1">Qty</label>
              <input
                type="number"
                min="1"
                required
                value={orderForm.qty}
                onChange={(e) => setOrderForm({ ...orderForm, qty: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border bg-white dark:bg-[#0B131E] text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#5A6B82] mb-1">Unit Price ({currency})</label>
              <input
                type="number"
                step="any"
                required
                value={orderForm.unit_price}
                onChange={(e) => setOrderForm({ ...orderForm, unit_price: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border bg-white dark:bg-[#0B131E] text-xs font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-[#5A6B82] mb-1">Paid Amount ({currency})</label>
              <input
                type="number"
                step="any"
                value={orderForm.paid_amount}
                onChange={(e) => setOrderForm({ ...orderForm, paid_amount: e.target.value })}
                placeholder="0"
                className="w-full px-3 py-2 rounded-xl border bg-white dark:bg-[#0B131E] text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#5A6B82] mb-1">Delivery Date *</label>
              <input
                type="date"
                required
                value={orderForm.delivery_date}
                onChange={(e) => setOrderForm({ ...orderForm, delivery_date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border bg-white dark:bg-[#0B131E] text-xs font-semibold"
              />
            </div>
          </div>

          {/* Live Amount & Credit/Advance Summary */}
          <div className="p-2.5 rounded-xl bg-[#F4F7FB] dark:bg-[#0B131E] border border-[#DCE5EF] dark:border-[#22354B] text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-[#5A6B82]">Total Value:</span>
              <span className="font-black text-[#0B3D2E] dark:text-[#F5E18E]">{formatCurrency(totalAmount, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A6B82]">{balanceDiff >= 0 ? 'Credit Due:' : 'Advance / Excess:'}</span>
              <span className={`font-black ${balanceDiff > 0 ? 'text-amber-600' : balanceDiff < 0 ? 'text-emerald-600' : 'text-[#5A6B82]'}`}>
                {formatCurrency(Math.abs(balanceDiff), currency)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#F1D27A] to-[#D4AF37] text-[#0B3D2E] font-black text-xs shadow-md cursor-pointer"
          >
            {editingOrderId ? 'Update Delivery Order' : 'Create Delivery Order'}
          </button>
        </form>

        {/* Right: Delivery History & Stock/Amount Management */}
        <div className="lg:col-span-2 water-glass-card p-4 rounded-3xl space-y-3">
          <h2 className="text-sm font-black text-[#0B3D2E] dark:text-[#F5E18E] flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>{DIVISIONS.find((d) => d.id === activeDivision)?.label} — Delivery History ({divisionOrders.length})</span>
          </h2>

          <div className="space-y-2.5">
            {divisionOrders.map((o) => (
              <div key={o.id} className="p-3.5 rounded-2xl bg-white dark:bg-[#121E2C] border border-[#DCE5EF] dark:border-[#22354B] flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-xs text-[#0B3D2E] dark:text-[#F5E18E]">{o.company_name}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      o.status === 'delivered'
                        ? 'bg-emerald-100 text-emerald-800'
                        : o.status === 'cancelled'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {o.status}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#1C2736] dark:text-[#F1F5F9]">
                    {o.product_name} × {o.qty}
                  </div>
                  <div className="text-[11px] text-[#5A6B82]">
                    Delivery Date: <strong>{o.delivery_date}</strong>
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <div className="text-xs font-black text-[#0B3D2E] dark:text-[#D4AF37]">
                    Total: {formatCurrency(o.total_amount, currency)} | Paid: {formatCurrency(o.paid_amount, currency)}
                  </div>
                  {o.balance_amount !== 0 && (
                    <div className={`text-[11px] font-bold ${o.balance_amount > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {o.balance_amount > 0
                        ? `Credit Due: ${formatCurrency(o.balance_amount, currency)}`
                        : `Advance Given: ${formatCurrency(Math.abs(o.balance_amount), currency)}`}
                    </div>
                  )}
                  <div className="flex items-center justify-end gap-1.5 pt-1">
                    {o.status !== 'delivered' && (
                      <button
                        type="button"
                        onClick={() => {
                          setDeliveringOrder(o);
                          setDeliveryPayForm({
                            payment_method: 'office_cash',
                            amount: String(Math.max(0, o.balance_amount || 0)),
                            date: new Date().toISOString().slice(0, 10),
                          });
                        }}
                        className="px-2 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Delivered
                      </button>
                    )}
                    {o.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(o.id, 'cancelled')}
                        className="px-2 py-1 rounded-lg bg-amber-600 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3 h-3" /> Cancel
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => startEdit(o)}
                      className="p-1 text-[#0B3D2E] dark:text-[#D4AF37] hover:bg-[#E6F2EB] rounded cursor-pointer"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteOrder(o.id)}
                      className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {divisionOrders.length === 0 && (
              <div className="text-center py-10 text-xs text-[#5A6B82]">
                No delivery orders in this division yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delivery & Payment Modal */}
      {deliveringOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const amt = Number(deliveryPayForm.amount || 0);
              const newPaid = Number(deliveringOrder.paid_amount || 0) + amt;
              const newBal = Number(deliveringOrder.total_amount || 0) - newPaid;
              saveOrders(
                orders.map((o) =>
                  o.id === deliveringOrder.id
                    ? {
                        ...o,
                        status: 'delivered',
                        paid_amount: newPaid,
                        balance_amount: newBal,
                        delivery_date: deliveryPayForm.date,
                        payment_method: deliveryPayForm.payment_method,
                      }
                    : o
                )
              );
              if (amt > 0) {
                adjustBankAccountBalance(deliveryPayForm.payment_method, amt);
              }
              setDeliveringOrder(null);
            }}
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#121E2C] p-6 space-y-3 border-2 border-[#5D4037]"
          >
            <h3 className="text-base font-black text-[#0B3D2E] dark:text-[#F5E18E]">
              Confirm Delivery &amp; Payment
            </h3>
            <div className="text-xs text-[#5A6B82]">
              {deliveringOrder.company_name} — {deliveringOrder.product_name} × {deliveringOrder.qty}
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#5A6B82] mb-1">Payment Account / Method</label>
              <select
                value={deliveryPayForm.payment_method}
                onChange={(e) => setDeliveryPayForm({ ...deliveryPayForm, payment_method: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border text-xs font-semibold"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>{acc.account_name} ({acc.bank_name})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#5A6B82] mb-1">Amount Received ({currency})</label>
              <input
                type="number"
                step="any"
                value={deliveryPayForm.amount}
                onChange={(e) => setDeliveryPayForm({ ...deliveryPayForm, amount: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#5A6B82] mb-1">Delivery Date</label>
              <input
                type="date"
                required
                value={deliveryPayForm.date}
                onChange={(e) => setDeliveryPayForm({ ...deliveryPayForm, date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border text-xs font-semibold"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#0B3D2E] text-[#F5E18E] font-bold text-xs cursor-pointer">
                Confirm Delivered
              </button>
              <button type="button" onClick={() => setDeliveringOrder(null)} className="px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Company Modal */}
      {showCompanyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={handleAddCompany} className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#121E2C] p-6 space-y-3 border-2 border-[#5D4037]">
            <h3 className="text-base font-black text-[#0B3D2E] dark:text-[#F5E18E]">Add B2B Company</h3>
            <input
              required
              value={companyForm.name}
              onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
              placeholder="Company Name *"
              className="w-full px-3 py-2 rounded-xl border text-xs"
            />
            <input
              value={companyForm.phone}
              onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })}
              placeholder="Phone Number"
              className="w-full px-3 py-2 rounded-xl border text-xs"
            />
            <input
              value={companyForm.address}
              onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })}
              placeholder="Address"
              className="w-full px-3 py-2 rounded-xl border text-xs"
            />
            <div className="flex gap-2 pt-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-[#0B3D2E] text-[#F5E18E] font-bold text-xs cursor-pointer">
                Save Company
              </button>
              <button type="button" onClick={() => setShowCompanyModal(false)} className="px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
