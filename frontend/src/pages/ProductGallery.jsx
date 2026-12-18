import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Upload, Share2, Trash2, Download, Plus, MessageCircle } from 'lucide-react';
import api from '../api/client';

const GALLERY_KEY = 'uf_product_gallery';

export default function ProductGallery() {
  const [products, setProducts] = useState([]);
  const [gallery, setGallery] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(GALLERY_KEY) || '{}');
    } catch {
      return {};
    }
  });
  const [selectedProduct, setSelectedProduct] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    api.get('/products').then(({ data }) => {
      const list = Array.isArray(data) ? data : data?.data || [];
      setProducts(list);
      if (list.length > 0 && !selectedProduct) {
        setSelectedProduct(list[0].name);
      }
    }).catch(() => {});
  }, []);

  const saveGallery = (next) => {
    setGallery(next);
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(next));
    } catch {
      alert('Storage limit reached! Please remove some old images or use smaller images.');
    }
  };

  const handleUploadFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !selectedProduct.trim()) return;
    const key = selectedProduct.trim();
    const readers = files.map(
      (file) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve({ id: Date.now() + Math.random(), name: file.name, url: reader.result });
          reader.readAsDataURL(file);
        })
    );
    const newImgs = await Promise.all(readers);
    const next = { ...gallery, [key]: [...(gallery[key] || []), ...newImgs] };
    saveGallery(next);
    e.target.value = '';
  };

  const handleAddUrl = (e) => {
    e.preventDefault();
    if (!imageUrlInput.trim() || !selectedProduct.trim()) return;
    const key = selectedProduct.trim();
    const next = {
      ...gallery,
      [key]: [...(gallery[key] || []), { id: Date.now(), name: key, url: imageUrlInput.trim() }],
    };
    saveGallery(next);
    setImageUrlInput('');
  };

  const handleDeleteImage = (prodName, imgId) => {
    const nextList = (gallery[prodName] || []).filter((i) => i.id !== imgId);
    const next = { ...gallery };
    if (nextList.length === 0) delete next[prodName];
    else next[prodName] = nextList;
    saveGallery(next);
  };

  const dataUrlToFile = async (url, filename) => {
    const res = await fetch(url);
    const blob = await res.blob();
    return new File([blob], filename || 'product-image.png', { type: blob.type || 'image/png' });
  };

  const handleShareImages = async (prodName, imgs) => {
    try {
      const files = await Promise.all(imgs.map((img, idx) => dataUrlToFile(img.url, `${prodName}-${idx + 1}.png`)));
      if (navigator.canShare && navigator.canShare({ files })) {
        await navigator.share({
          files,
          title: `${prodName} — UMAR FURNITURE`,
          text: `*UMAR FURNITURE MANUFACTURING*\nProduct: *${prodName}*`,
        });
        return;
      }
      // Fallback: open WhatsApp text + download first image
      const a = document.createElement('a');
      a.href = imgs[0].url;
      a.download = `${prodName}.png`;
      a.click();
      window.open(`https://wa.me/?text=${encodeURIComponent(`*UMAR FURNITURE MANUFACTURING*\nProduct: *${prodName}*`)}`, '_blank');
    } catch (err) {
      console.error(err);
    }
  };

  const productNames = Object.keys(gallery);

  return (
    <div className="space-y-5">
      <div className="water-glass-card p-4 rounded-3xl flex flex-wrap items-end gap-3 justify-between">
        <div>
          <h1 className="text-lg font-black text-[#0B3D2E] dark:text-[#F5E18E] flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[#D4AF37]" />
            <span>Product Image Gallery & Share</span>
          </h1>
          <p className="text-xs text-[#5A6B82]">Store multiple images per product and share them directly with customers.</p>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label className="block text-[10px] font-bold text-[#5A6B82] mb-1">Product Name</label>
            <input
              list="uf-gallery-products"
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              placeholder="Select or type product"
              className="px-3 py-2 rounded-xl border bg-white dark:bg-[#0B131E] text-xs font-bold min-w-[200px]"
            />
            <datalist id="uf-gallery-products">
              {products.map((p) => (
                <option key={p.id} value={p.name} />
              ))}
            </datalist>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleUploadFiles}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#F1D27A] to-[#D4AF37] text-[#0B3D2E] text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Multiple Images</span>
            </button>
          </div>

          <form onSubmit={handleAddUrl} className="flex items-center gap-1.5">
            <input
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="Or paste image URL..."
              className="px-3 py-2 rounded-xl border bg-white dark:bg-[#0B131E] text-xs font-semibold"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-[#0B3D2E] text-[#F5E18E] text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>
        </div>
      </div>

      {productNames.length === 0 ? (
        <div className="water-glass-card p-10 rounded-3xl text-center text-sm text-[#5A6B82]">
          No product images stored yet. Select a product above and upload multiple images!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {productNames.map((prodName) => {
            const imgs = gallery[prodName] || [];
            return (
              <div key={prodName} className="water-glass-card p-4 rounded-3xl space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-black text-[#0B3D2E] dark:text-[#F5E18E]">{prodName}</h2>
                    <span className="text-[11px] text-[#5A6B82]">{imgs.length} image(s)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleShareImages(prodName, imgs)}
                    className="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Share All ({imgs.length})</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {imgs.map((img) => (
                    <div key={img.id} className="relative group rounded-xl overflow-hidden border border-[#DCE5EF] dark:border-[#22354B] bg-white">
                      <img src={img.url} alt={prodName} className="w-full h-24 object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleShareImages(prodName, [img])}
                          className="p-1.5 rounded-lg bg-[#25D366] text-white cursor-pointer"
                          title="Share"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={img.url}
                          download={`${prodName}.png`}
                          className="p-1.5 rounded-lg bg-white text-[#0B3D2E]"
                          title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDeleteImage(prodName, img.id)}
                          className="p-1.5 rounded-lg bg-red-600 text-white cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
