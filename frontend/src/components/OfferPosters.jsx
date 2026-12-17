import React, { useEffect, useRef, useState } from 'react';
import { Download, Share2, Image as ImageIcon, MessageCircle, Sparkles, Upload, Copy, Check } from 'lucide-react';

const POSTER_TEMPLATES = [
  {
    id: 1,
    name: 'Luxury Sofa Festival',
    image: '/posters/poster-1.png',
    title: 'GRAND SOFA FESTIVAL',
    badge: 'UP TO 25% OFF',
    details: 'Premium Velvet & Teak Wood Sofas • 3 Years Warranty',
    footer: 'UMAR FURNITURE MANUFACTURING • 76959 84435 / 83445 55561',
  },
  {
    id: 2,
    name: 'Teak Dining Offer',
    image: '/posters/poster-2.png',
    title: 'SOLID TEAK DINING',
    badge: 'FLAT ₹5,000 OFF',
    details: '4 & 6 Seater Dining Sets • Factory Direct Price',
    footer: 'UMAR FURNITURE MANUFACTURING • 76959 84435 / 83445 55561',
  },
  {
    id: 3,
    name: 'Royal Bedroom Set',
    image: '/posters/poster-3.png',
    title: 'ROYAL KING SIZE BED',
    badge: 'SPECIAL COMBO',
    details: 'King Bed + Orthopaedic Mattress • Starting ₹24,999',
    footer: 'UMAR FURNITURE MANUFACTURING • 76959 84435 / 83445 55561',
  },
  {
    id: 4,
    name: 'L-Corner Sofa Deal',
    image: '/posters/poster-4.png',
    title: 'MODERN L-CORNER SOFA',
    badge: 'LIMITED OFFER',
    details: 'Custom Colors & Sizes Available • Free Local Delivery',
    footer: 'UMAR FURNITURE MANUFACTURING • 76959 84435 / 83445 55561',
  },
  {
    id: 5,
    name: 'Wardrobe & Dressing',
    image: '/posters/poster-5.png',
    title: 'WARDROBE & DRESSING',
    badge: 'DAILY OFFER',
    details: 'Steel & Wooden Bero, Dressing Tables • Best Quality',
    footer: 'UMAR FURNITURE MANUFACTURING • 76959 84435 / 83445 55561',
  },
];

export default function OfferPosters({ customers = [] }) {
  const [selectedTemplate, setSelectedTemplate] = useState(POSTER_TEMPLATES[0]);
  const [title, setTitle] = useState(POSTER_TEMPLATES[0].title);
  const [badge, setBadge] = useState(POSTER_TEMPLATES[0].badge);
  const [details, setDetails] = useState(POSTER_TEMPLATES[0].details);
  const [footer, setFooter] = useState(POSTER_TEMPLATES[0].footer);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleSelectTemplate = (tpl) => {
    setSelectedTemplate(tpl);
    setCustomImageUrl('');
    setTitle(tpl.title);
    setBadge(tpl.badge);
    setDetails(tpl.details);
    setFooter(tpl.footer);
  };

  const handleUploadImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomImageUrl(url);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = 800;
    const H = 800;
    canvas.width = W;
    canvas.height = H;

    const drawPoster = (img) => {
      // Background
      ctx.fillStyle = '#0B3D2E';
      ctx.fillRect(0, 0, W, H);
      if (img) {
        const scale = Math.max(W / img.width, H / img.height);
        const x = (W - img.width * scale) / 2;
        const y = (H - img.height * scale) / 2;
        ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
      }

      // Top dark gradient
      const topGrad = ctx.createLinearGradient(0, 0, 0, 250);
      topGrad.addColorStop(0, 'rgba(11, 61, 46, 0.92)');
      topGrad.addColorStop(1, 'rgba(11, 61, 46, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, W, 250);

      // Bottom dark gradient
      const botGrad = ctx.createLinearGradient(0, H - 280, 0, H);
      botGrad.addColorStop(0, 'rgba(11, 61, 46, 0)');
      botGrad.addColorStop(0.5, 'rgba(11, 61, 46, 0.88)');
      botGrad.addColorStop(1, 'rgba(11, 61, 46, 0.98)');
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, H - 280, W, 280);

      // Gold border frame
      ctx.strokeStyle = '#D4AF37';
      ctx.lineWidth = 8;
      ctx.strokeRect(18, 18, W - 36, H - 36);

      // Brand Header
      ctx.fillStyle = '#F5E18E';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('UMAR FURNITURE MANUFACTURING', W / 2, 70);

      // Offer Badge Pill
      if (badge.trim()) {
        ctx.fillStyle = '#D4AF37';
        const bw = Math.min(440, Math.max(240, badge.length * 18 + 60));
        const bx = (W - bw) / 2;
        ctx.beginPath();
        ctx.roundRect(bx, 95, bw, 48, 24);
        ctx.fill();
        ctx.fillStyle = '#0B3D2E';
        ctx.font = '900 24px sans-serif';
        ctx.fillText(badge.toUpperCase(), W / 2, 128);
      }

      // Main Title at bottom
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 48px sans-serif';
      ctx.fillText(title.toUpperCase(), W / 2, H - 150, W - 80);

      // Details
      ctx.fillStyle = '#F5E18E';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(details, W / 2, H - 100, W - 80);

      // Footer
      ctx.fillStyle = '#E2E8F0';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(footer, W / 2, H - 48, W - 80);
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => drawPoster(img);
    img.onerror = () => drawPoster(null);
    img.src = customImageUrl || selectedTemplate.image;
  }, [selectedTemplate, customImageUrl, title, badge, details, footer]);

  const getPosterBlob = () =>
    new Promise((resolve) => {
      canvasRef.current?.toBlob((blob) => resolve(blob), 'image/png');
    });

  const handleDownload = async () => {
    const blob = await getPosterBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `umar-furniture-offer-${selectedTemplate.id}.png`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyImage = async () => {
    const blob = await getPosterBlob();
    if (!blob) return;
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } else {
        await handleDownload();
      }
    } catch {
      await handleDownload();
    }
  };

  const handleShare = async () => {
    setSharing(true);
    try {
      const blob = await getPosterBlob();
      const shareText = `*${title}*\n${badge ? `🔥 ${badge}\n` : ''}${details}\n\n${footer}`;
      const customer = customers.find((c) => String(c.id) === String(selectedCustomerId));
      const phone = customer?.phone ? customer.phone.replace(/\D/g, '') : '';
      const waPhone = phone.length === 10 ? `91${phone}` : phone;

      if (blob && navigator.canShare) {
        const file = new File([blob], `umar-furniture-offer-${selectedTemplate.id}.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title,
            text: shareText,
          });
          setSharing(false);
          return;
        }
      }

      // Fallback: download PNG + open WhatsApp chat
      await handleDownload();
      const waUrl = waPhone
        ? `https://wa.me/${waPhone}?text=${encodeURIComponent(shareText)}`
        : `https://wa.me/?text=${encodeURIComponent(shareText)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.error('Share failed:', err);
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Template Picker & Text Editor */}
      <div className="lg:col-span-6 water-glass-card p-4 rounded-3xl space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-black text-[#0B3D2E] dark:text-[#F5E18E] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            <span>Daily & Offer Poster Templates (5)</span>
          </h2>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadImage}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-xl bg-[#0B3D2E] text-[#F5E18E] text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Image</span>
            </button>
          </div>
        </div>

        {/* 5 Template Thumbnails */}
        <div className="grid grid-cols-5 gap-2">
          {POSTER_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => handleSelectTemplate(tpl)}
              className={`rounded-xl overflow-hidden border-2 transition-all cursor-pointer text-left ${
                selectedTemplate.id === tpl.id
                  ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/40 scale-[1.03]'
                  : 'border-[#DCE5EF] dark:border-[#22354B] opacity-80 hover:opacity-100'
              }`}
            >
              <img
                src={tpl.image}
                alt={tpl.name}
                className="w-full h-14 object-cover bg-[#0B3D2E]"
              />
              <div className="p-1 text-[10px] font-bold truncate text-center bg-white dark:bg-[#0B131E]">
                #{tpl.id} {tpl.name.split(' ')[0]}
              </div>
            </button>
          ))}
        </div>

        {/* Editable Poster Fields */}
        <div className="space-y-3 pt-2 border-t border-[#DCE5EF] dark:border-[#22354B]">
          <div>
            <label className="block text-[11px] font-bold text-[#5A6B82] mb-1">Offer Headline</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border bg-white dark:bg-[#0B131E] text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#5A6B82] mb-1">Discount / Offer Badge</label>
            <input
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border bg-white dark:bg-[#0B131E] text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#5A6B82] mb-1">Offer Details / Price</label>
            <input
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border bg-white dark:bg-[#0B131E] text-xs font-semibold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#5A6B82] mb-1">Shop Footer & Phone</label>
            <input
              value={footer}
              onChange={(e) => setFooter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border bg-white dark:bg-[#0B131E] text-xs font-semibold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#5A6B82] mb-1">Target Customer (Optional for WhatsApp)</label>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border bg-white dark:bg-[#0B131E] text-xs font-semibold"
            >
              <option value="">-- Open Share / Any WhatsApp Chat --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.phone ? `(${c.phone})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={handleDownload}
            className="py-2.5 px-3 rounded-full border-2 border-[#0B3D2E] text-[#0B3D2E] dark:text-[#F5E18E] dark:border-[#D4AF37] font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download</span>
          </button>
          <button
            type="button"
            onClick={handleCopyImage}
            className="py-2.5 px-3 rounded-full border-2 border-[#D4AF37] bg-[#FFFBF2] text-[#0B3D2E] font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied! (Paste in WhatsApp)' : 'Copy Image'}</span>
          </button>
          <button
            type="button"
            disabled={sharing}
            onClick={handleShare}
            className="flex-1 py-2.5 px-4 rounded-full bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white font-black text-xs shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <MessageCircle className="w-4 h-4" />
            <span>{sharing ? 'Sharing...' : 'Share Poster (WhatsApp)'}</span>
          </button>
        </div>
      </div>

      {/* Right: Live Canvas Preview */}
      <div className="lg:col-span-6 water-glass-card p-4 rounded-3xl flex flex-col items-center justify-center space-y-2">
        <div className="text-xs font-black text-[#0B3D2E] dark:text-[#F5E18E] flex items-center gap-1.5 self-start">
          <ImageIcon className="w-4 h-4" />
          <span>Live Poster Preview</span>
        </div>
        <canvas
          ref={canvasRef}
          className="w-full max-w-[440px] aspect-square rounded-2xl shadow-lg border border-[#D4AF37]/40"
        />
      </div>
    </div>
  );
}
