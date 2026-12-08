import { Clock, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { api } from '../services/api';

export function ContactPage() {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await api.submitContact({ name, phone, email, subject, message });
      setSent(true);
      setName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="border-b border-[#C8B99F]/50 pb-6">
        <span className="text-xs uppercase tracking-[0.22em] text-[#B49A70] font-semibold">
          {t.contact.eyebrow}
        </span>
        <h1 className="text-3xl sm:text-4xl font-semibold text-[#252422] mt-1">{t.contact.title}</h1>
        <p className="text-sm text-[#252422]/70 mt-2 max-w-2xl">{t.contact.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Direct Info & Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#C8B99F]/60 p-6 space-y-5">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#B49A70] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#252422]">MADKOUR | مدكور</h2>
                <p className="text-xs text-[#252422]/70 mt-1">{t.contact.showroomAddress}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#B49A70] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#252422]">{t.account.phone}</h2>
                <a href="tel:+201001234567" dir="ltr" className="text-xs text-[#252422]/80 hover:text-[#B49A70]">
                  +20 100 123 4567
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#B49A70] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#252422]">{t.contact.hoursTitle}</h2>
                <p className="text-xs text-[#252422]/70 mt-1 leading-relaxed">{t.contact.hoursDetail}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="https://wa.me/201001234567"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 bg-[#252422] text-[#F5F1E9] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#3a3835]"
              >
                <MessageCircle className="w-4 h-4 text-[#B49A70]" />
                <span>{t.contact.whatsappDirect}</span>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 border border-[#C8B99F] text-xs font-medium hover:border-[#252422]"
              >
                Facebook
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 border border-[#C8B99F] text-xs font-medium hover:border-[#252422]"
              >
                Instagram
              </a>
            </div>
          </div>

          {/* Google Maps Embed */}
          <div className="bg-white border border-[#C8B99F]/60 overflow-hidden h-64">
            <iframe
              title="MADKOUR Showroom Map"
              src="https://maps.google.com/maps?q=New%20Cairo%20Fifth%20Settlement&t=&z=13&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        {/* Contact Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-white border border-[#C8B99F]/60 p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-semibold text-[#252422]">{t.contact.formTitle}</h2>

          {sent && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 text-sm">
              {t.contact.sentSuccess}
            </div>
          )}
          {error && (
            <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5">{t.contact.name} *</label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252422]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">{t.contact.phone} *</label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252422]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5">{t.contact.email}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252422]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">{t.contact.subject}</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252422]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5">{t.contact.message} *</label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252422]"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="px-7 py-3 bg-[#252422] text-[#F5F1E9] hover:bg-[#3a3835] text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2"
          >
            <Send className="w-4 h-4 text-[#B49A70]" />
            <span>{t.contact.send}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
