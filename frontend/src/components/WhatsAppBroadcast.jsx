import { useState } from 'react';
import { MessageCircle, Send, Users, Clock, CheckCircle2 } from 'lucide-react';

export default function WhatsAppBroadcast({ customers = [] }) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [campaigns, setCampaigns] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('uf_whatsapp_campaigns') || '[]');
    } catch {
      return [];
    }
  });
  const [sentIds, setSentIds] = useState({});

  const customersWithPhone = customers.filter((c) => c.phone && String(c.phone).replace(/\D/g, '').length >= 10);

  const fullText = `*${title.trim() || 'UMAR FURNITURE MANUFACTURING'}*\n\n${message.trim()}`;

  const saveCampaign = () => {
    if (!title.trim() || !message.trim()) {
      alert('Please enter both Broadcast Title and Message!');
      return;
    }
    const entry = {
      id: Date.now(),
      title: title.trim(),
      message: message.trim(),
      created_at: new Date().toLocaleString(),
      count: customersWithPhone.length,
    };
    const next = [entry, ...campaigns].slice(0, 20);
    setCampaigns(next);
    try {
      localStorage.setItem('uf_whatsapp_campaigns', JSON.stringify(next));
    } catch {}

    // Open WhatsApp for the first customer or general share if none
    if (customersWithPhone.length > 0) {
      const first = customersWithPhone[0];
      const phone = String(first.phone).replace(/\D/g, '');
      const waPhone = phone.length === 10 ? '91' + phone : phone;
      window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(fullText)}`, '_blank');
      setSentIds((prev) => ({ ...prev, [first.id]: true }));
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(fullText)}`, '_blank');
    }
  };

  const sendToCustomer = (c) => {
    if (!message.trim()) {
      alert('Please enter a message first!');
      return;
    }
    const phone = String(c.phone).replace(/\D/g, '');
    const waPhone = phone.length === 10 ? '91' + phone : phone;
    window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(fullText)}`, '_blank');
    setSentIds((prev) => ({ ...prev, [c.id]: true }));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Send Broadcast Form */}
        <div className="lg:col-span-2 water-glass-card p-5 rounded-3xl space-y-4">
          <div>
            <h2 className="text-lg font-black text-[#0B3D2E] dark:text-[#F5E18E] flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-[#25D366]" />
              <span>WhatsApp Broadcast / Send Notification</span>
            </h2>
            <p className="text-xs text-[#5A6B82] dark:text-[#94A3B8]">
              Send a custom offer or announcement template to all registered customers via WhatsApp.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#0B3D2E] dark:text-[#D4AF37] mb-1">
                Notification Title *
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={255}
                placeholder="Special Discount Offer!"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5EF] dark:border-[#22354B] bg-white dark:bg-[#0B131E] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#0B3D2E] dark:text-[#D4AF37] mb-1">
                Notification Message *
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={500}
                placeholder="Get 10% to 70% OFF on Sofas, Cots & Wardrobes at Umar Furniture Manufacturing, Kundrathur!"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5EF] dark:border-[#22354B] bg-white dark:bg-[#0B131E] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]"
              />
              <div className="text-right text-[10px] text-[#5A6B82] mt-0.5">{message.length}/500</div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={saveCampaign}
                className="px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-black text-xs flex items-center gap-2 shadow-md cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send WhatsApp Broadcast ({customersWithPhone.length} Customers)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Recent Campaigns */}
        <div className="water-glass-card p-5 rounded-3xl space-y-3">
          <h3 className="text-xs font-black uppercase tracking-wider text-[#5A6B82] dark:text-[#D4AF37] flex items-center gap-1.5">
            <Clock className="w-4 h-4" /> Recent Campaigns
          </h3>
          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {campaigns.map((c) => (
              <div key={c.id} className="p-3 rounded-2xl bg-white dark:bg-[#121E2C] border border-[#DCE5EF] dark:border-[#22354B] space-y-1">
                <div className="font-bold text-xs text-[#0B3D2E] dark:text-[#F5E18E]">{c.title}</div>
                <div className="text-[11px] text-[#5A6B82] line-clamp-2">{c.message}</div>
                <div className="flex items-center justify-between pt-1 text-[10px]">
                  <span className="text-[#5A6B82]">{c.created_at}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                    {c.count} contacts
                  </span>
                </div>
              </div>
            ))}
            {campaigns.length === 0 && (
              <div className="text-center py-8 text-xs text-[#5A6B82]">No campaigns sent yet.</div>
            )}
          </div>
        </div>
      </div>

      {/* Customer Contact List for 1-Click WhatsApp Send */}
      <div className="water-glass-card p-5 rounded-3xl space-y-3">
        <h3 className="text-sm font-black text-[#0B3D2E] dark:text-[#F5E18E] flex items-center gap-2">
          <Users className="w-4 h-4" />
          <span>Customer Contacts ({customersWithPhone.length} with WhatsApp)</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {customersWithPhone.map((c) => (
            <div key={c.id} className="p-3 rounded-2xl bg-white dark:bg-[#121E2C] border border-[#DCE5EF] dark:border-[#22354B] flex items-center justify-between gap-2">
              <div>
                <div className="font-bold text-xs text-[#0B3D2E] dark:text-[#F1F5F9]">{c.name}</div>
                <div className="text-[11px] font-mono text-[#5A6B82]">{c.phone}</div>
              </div>
              <button
                type="button"
                onClick={() => sendToCustomer(c)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                  sentIds[c.id]
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-[#25D366] hover:bg-[#1EBE5D] text-white'
                }`}
              >
                {sentIds[c.id] ? <CheckCircle2 className="w-3.5 h-3.5" /> : <MessageCircle className="w-3.5 h-3.5" />}
                <span>{sentIds[c.id] ? 'Sent' : 'Send'}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
