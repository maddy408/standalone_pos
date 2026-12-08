import { useState, useEffect, useMemo } from 'react';
import { Printer, Plus, Trash2, Barcode, Search } from 'lucide-react';

function renderBarcodeSvgBars(code) {
  return Array.from(String(code || '000000'))
    .map((ch, i) => {
      const w = (ch.charCodeAt(0) % 3) + 1;
      const x = i * 7 + 4;
      return `<rect x="${x}" y="2" width="${w}" height="34" fill="#000" /><rect x="${x + w + 1}" y="2" width="1" height="34" fill="#000" />`;
    })
    .join('');
}

export default function BarcodeLabelPrint({ products = [], companyName = 'UMAR FURNITURE' }) {
  const [prodSearch, setProdSearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedProd, setSelectedProd] = useState(null);

  const [printName, setPrintName] = useState('');
  const [barcode, setBarcode] = useState('');
  const [rate, setRate] = useState('0');
  const [qty, setQty] = useState('1');
  const [headerText, setHeaderText] = useState(companyName || 'UMAR FURNITURE');
  const [priceCaption, setPriceCaption] = useState('Rs.');

  const [queue, setQueue] = useState([]);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    if (!q) return products.slice(0, 30);
    return products.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.barcode || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q)
    );
  }, [products, prodSearch]);

  const selectProduct = (p) => {
    setSelectedProd(p);
    setProdSearch(p.name);
    setPrintName((p.name || '').toUpperCase());
    setBarcode(p.barcode || p.sku || `UF${Math.floor(10000000 + Math.random() * 90000000)}`);
    setRate(String(Number(p.selling_price || p.retail_price || 0)));
    setDropdownOpen(false);
  };

  const addToQueue = () => {
    if (!printName.trim() || !barcode.trim()) {
      alert('Please select a product or enter Print Name and Barcode.');
      return;
    }
    const count = Math.max(1, parseInt(qty, 10) || 1);
    setQueue((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        productName: selectedProd?.name || printName,
        printName: printName.trim(),
        barcode: barcode.trim(),
        rate: Number(rate || 0),
        qty: count,
        headerText: headerText.trim() || 'UMAR FURNITURE',
        priceCaption: priceCaption.trim() || 'Rs.',
      },
    ]);
    setSelectedProd(null);
    setProdSearch('');
    setPrintName('');
    setBarcode('');
    setRate('0');
    setQty('1');
  };

  const totalStickers = queue.reduce((s, item) => s + item.qty, 0);

  const handlePrintAll = () => {
    if (queue.length === 0) return;
    const stickersHtml = [];
    for (const item of queue) {
      const bars = renderBarcodeSvgBars(item.barcode);
      const svgW = Math.max(150, item.barcode.length * 7 + 12);
      for (let i = 0; i < item.qty; i++) {
        stickersHtml.push(`
          <div class="sticker">
            <div class="hdr">${item.headerText}</div>
            <div class="pname">${item.printName}</div>
            <div class="price">${item.priceCaption}${item.rate.toFixed(0)}</div>
            <svg width="${svgW}" height="38" viewBox="0 0 ${svgW} 38">${bars}</svg>
            <div class="bcode">${item.barcode}</div>
          </div>
        `);
      }
    }

    const win = window.open('', '_blank', 'width=500,height=600');
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>Barcode Labels (${totalStickers})</title>
          <style>
            @page { margin: 2mm; }
            body { font-family: Arial, sans-serif; margin: 0; padding: 6px; }
            .sticker {
              width: 50mm; height: 28mm; padding: 4px; box-sizing: border-box;
              text-align: center; display: inline-flex; flex-direction: column;
              align-items: center; justify-content: center; page-break-inside: avoid;
              border: 1px dashed #ddd; margin: 2px;
            }
            @media print { .sticker { border: none; margin: 0; page-break-after: always; } }
            .hdr { font-size: 8px; font-weight: 800; letter-spacing: 0.8px; }
            .pname { font-size: 10px; font-weight: 700; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin: 1px 0; }
            .price { font-size: 11px; font-weight: 900; margin-bottom: 2px; }
            .bcode { font-family: monospace; font-size: 9px; letter-spacing: 1.5px; }
          </style>
        </head>
        <body>
          ${stickersHtml.join('')}
          <script>window.onload = () => { window.print(); };</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'F2') {
        e.preventDefault();
        handlePrintAll();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Preview first 3 stickers
  const previewStickers = [];
  for (const item of queue) {
    for (let i = 0; i < item.qty && previewStickers.length < 3; i++) {
      previewStickers.push(item);
    }
  }

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      {/* Top Header Card */}
      <div className="rounded-2xl border border-[#DCE5EF] dark:border-[#22354B] bg-white dark:bg-[#121E2C] p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <h2 className="text-base font-black text-[#1C2736] dark:text-[#F1F5F9] flex items-center gap-2">
            <Barcode className="w-5 h-5 text-[#0B4228] dark:text-[#D4AF37]" />
            <span>Barcode Label Generator & Printing</span>
          </h2>
          <p className="text-xs text-[#5A6B82] dark:text-[#94A3B8]">
            Select product, configure label details and print sticker barcodes. Press <kbd className="px-1.5 py-0.5 rounded bg-[#F4F7FB] dark:bg-[#1A2A3D] border text-[10px] font-mono">F2</kbd> or click Print.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 rounded-xl bg-[#E6F2EB] dark:bg-[#1A2A3D] text-[#0B4228] dark:text-[#D4AF37] text-xs font-bold">
            Total Labels: {totalStickers}
          </span>
          <button
            type="button"
            onClick={handlePrintAll}
            disabled={totalStickers === 0}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#062115] to-[#0E4D31] text-[#F5E18E] border border-[#D4AF37]/50 text-xs font-bold flex items-center gap-1.5 shadow-md disabled:opacity-40 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Labels (F2)</span>
          </button>
        </div>
      </div>

      {/* Configurator Form */}
      <div className="rounded-2xl border border-[#DCE5EF] dark:border-[#22354B] bg-white dark:bg-[#121E2C] p-4 space-y-3 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {/* Select Product */}
          <div className="md:col-span-2 relative">
            <label className="block text-[11px] font-bold text-[#1C2736] dark:text-[#94A3B8] mb-1">
              Select Product *
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#5A6B82] absolute left-3 top-2.5" />
              <input
                value={prodSearch}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  setProdSearch(e.target.value);
                  setDropdownOpen(true);
                }}
                placeholder="Search Product Name, SKU or Barcode..."
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#DCE5EF] dark:border-[#22354B] bg-[#F4F7FB] dark:bg-[#0B131E] text-xs focus:outline-none focus:ring-1 focus:ring-[#0B4228]"
              />
            </div>
            {dropdownOpen && filteredProducts.length > 0 && (
              <div className="absolute z-30 mt-1 w-full max-h-56 overflow-y-auto rounded-xl border border-[#DCE5EF] dark:border-[#22354B] bg-white dark:bg-[#121E2C] shadow-xl">
                {filteredProducts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectProduct(p)}
                    className="w-full text-left px-3 py-2 hover:bg-[#E6F2EB] dark:hover:bg-[#1A2A3D] border-b border-[#DCE5EF]/50 dark:border-[#22354B]/50 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#1C2736] dark:text-[#F1F5F9]">{p.name}</div>
                      <div className="text-[10px] text-[#5A6B82]">
                        {p.barcode ? `Barcode: ${p.barcode}` : 'No barcode'}
                      </div>
                    </div>
                    <span className="font-bold text-[#0B4228] dark:text-[#D4AF37]">
                      ₹{Number(p.selling_price || 0).toFixed(2)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#1C2736] dark:text-[#94A3B8] mb-1">Print Name</label>
            <input
              value={printName}
              onChange={(e) => setPrintName(e.target.value)}
              placeholder="e.g. WOODEN SOFA"
              className="w-full px-3 py-2 rounded-xl border border-[#DCE5EF] dark:border-[#22354B] bg-[#F4F7FB] dark:bg-[#0B131E] text-xs focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#1C2736] dark:text-[#94A3B8] mb-1">Barcode</label>
            <input
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="Barcode"
              className="w-full px-3 py-2 rounded-xl border border-[#DCE5EF] dark:border-[#22354B] bg-[#F4F7FB] dark:bg-[#0B131E] text-xs font-mono focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-[#1C2736] dark:text-[#94A3B8] mb-1">Rate (₹)</label>
              <input
                type="number"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-[#DCE5EF] dark:border-[#22354B] bg-[#F4F7FB] dark:bg-[#0B131E] text-xs font-bold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#1C2736] dark:text-[#94A3B8] mb-1">Qty</label>
              <input
                type="number"
                min="1"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-[#DCE5EF] dark:border-[#22354B] bg-[#F4F7FB] dark:bg-[#0B131E] text-xs font-bold focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-bold text-[#1C2736] dark:text-[#94A3B8] mb-1">Header Text</label>
            <input
              value={headerText}
              onChange={(e) => setHeaderText(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DCE5EF] dark:border-[#22354B] bg-[#F4F7FB] dark:bg-[#0B131E] text-xs focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#1C2736] dark:text-[#94A3B8] mb-1">Price Caption</label>
            <input
              value={priceCaption}
              onChange={(e) => setPriceCaption(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DCE5EF] dark:border-[#22354B] bg-[#F4F7FB] dark:bg-[#0B131E] text-xs focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="button"
              onClick={addToQueue}
              className="w-full py-2.5 rounded-xl bg-[#0B4228] hover:bg-[#062818] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product to Print Queue</span>
            </button>
          </div>
        </div>
      </div>

      {/* Print Queue Table */}
      <div className="rounded-2xl border border-[#DCE5EF] dark:border-[#22354B] bg-white dark:bg-[#121E2C] p-4 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-[#1C2736] dark:text-[#F1F5F9]">
            Print Queue ({queue.length} product(s), {totalStickers} stickers total)
          </h3>
          {queue.length > 0 && (
            <button
              type="button"
              onClick={() => setQueue([])}
              className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
            >
              Clear Queue
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-xs">
            <thead className="bg-[#F4F7FB] dark:bg-[#1A2A3D] text-left">
              <tr>
                <th className="px-3 py-2">PRODUCT NAME</th>
                <th className="px-3 py-2">PRINT NAME</th>
                <th className="px-3 py-2">BARCODE</th>
                <th className="px-3 py-2">RATE</th>
                <th className="px-3 py-2">LABEL COUNT</th>
                <th className="px-3 py-2 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((item) => (
                <tr key={item.id} className="border-t border-[#DCE5EF] dark:border-[#22354B]">
                  <td className="px-3 py-2 font-semibold">{item.productName}</td>
                  <td className="px-3 py-2">{item.printName}</td>
                  <td className="px-3 py-2 font-mono">{item.barcode}</td>
                  <td className="px-3 py-2 font-bold">{item.priceCaption}{item.rate.toFixed(2)}</td>
                  <td className="px-3 py-2 font-bold text-[#0B4228] dark:text-[#D4AF37]">{item.qty}</td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => setQueue((q) => q.filter((x) => x.id !== item.id))}
                      className="text-rose-600 hover:underline font-semibold inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </td>
                </tr>
              ))}
              {queue.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-[#5A6B82]">
                    No products added yet. Select a product above and click &quot;Add Product to Print Queue&quot;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Label Sticker Preview */}
      {previewStickers.length > 0 && (
        <div className="rounded-2xl border border-[#DCE5EF] dark:border-[#22354B] bg-white dark:bg-[#121E2C] p-4 space-y-3 shadow-xs">
          <h3 className="text-sm font-black text-[#1C2736] dark:text-[#F1F5F9]">
            Live Label Sticker Preview (First {previewStickers.length} Stickers)
          </h3>
          <div className="flex flex-wrap gap-4">
            {previewStickers.map((st, idx) => (
              <div
                key={idx}
                className="w-48 p-2.5 rounded-lg border border-dashed border-slate-400 bg-white text-black text-center flex flex-col items-center justify-center"
              >
                <div className="text-[8px] font-extrabold tracking-wider">{st.headerText}</div>
                <div className="text-[10px] font-bold truncate w-full">{st.printName}</div>
                <div className="text-xs font-black">{st.priceCaption}{st.rate.toFixed(0)}</div>
                <div
                  className="my-1"
                  dangerouslySetInnerHTML={{
                    __html: `<svg width="140" height="34" viewBox="0 0 ${Math.max(150, st.barcode.length * 7 + 12)} 38">${renderBarcodeSvgBars(st.barcode)}</svg>`,
                  }}
                />
                <div className="text-[9px] font-mono tracking-widest">{st.barcode}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
