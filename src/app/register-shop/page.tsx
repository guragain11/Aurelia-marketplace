'use client';
import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui';
import { z } from 'zod';
import { vendorApplicationSchema } from '@/lib/vendor-schema';

const fields: { k: string; label: string; type?: string; opt?: boolean; wide?: boolean }[] = [
  { k: 'ownerName', label: 'Owner name' }, { k: 'shopName', label: 'Shop name' },
  { k: 'email', label: 'Email (your login)', type: 'email' }, { k: 'password', label: 'Create password (8+ characters)', type: 'password' }, { k: 'phone', label: 'Phone', type: 'tel' },
  { k: 'address', label: 'Shop address', wide: true }, { k: 'city', label: 'City' }, { k: 'district', label: 'District' },
  { k: 'registration', label: 'Business registration no.' }, { k: 'panVat', label: 'PAN / VAT no. (if applicable)', opt: true },
];

export default function RegisterShopPage() {
  const [v, setV] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<{ logo?: string; cover?: string; documents?: string[] }>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'fail'>('idle');
  const [msg, setMsg] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = vendorApplicationSchema.extend({ password: z.string().min(8, 'Use at least 8 characters') }).safeParse({ ...v, files });
    if (!parsed.success) {
      const out: Record<string, string> = {};
      for (const i of parsed.error.issues) out[String(i.path[0])] = i.message;
      setErrors(out); return;
    }
    setErrors({}); setState('sending');
    const r = await fetch('/api/vendor/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(parsed.data) });
    if (r.ok) { window.location.href = '/vendor'; return; }
    else { setState('fail'); setMsg((await r.json().catch(() => ({}))).error ?? 'Something went wrong.'); }
  };

  if (state === 'done') {
    return (
      <div className="wrap max-w-xl py-24 text-center">
        <CheckCircle2 size={44} className="mx-auto text-gold" />
        <h1 className="mt-4 text-4xl">Application received</h1>
        <p className="mt-3 text-muted">Our team reviews every shop before it goes live. We will contact you by email to request your verification documents and confirm approval.</p>
      </div>
    );
  }

  return (
    <>
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Register your shop' }]} />
      <div className="wrap max-w-3xl pb-20">
        <h1 className="text-4xl sm:text-5xl">Register Your Jewellery Shop</h1>
        <p className="mt-3 text-sm text-muted">Create your shop account, then manage products, branches and orders from your own dashboard. Your shop goes public after an administrator approves it.</p>
        <form onSubmit={submit} noValidate className="mt-8 grid gap-5 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.k} className={f.wide ? 'sm:col-span-2' : ''}>
              <label className="label" htmlFor={f.k}>{f.label}</label>
              <input id={f.k} type={f.type ?? 'text'} className="field" value={v[f.k] ?? ''} onChange={(e) => setV({ ...v, [f.k]: e.target.value })} aria-invalid={!!errors[f.k]} />
              {errors[f.k] && <p className="mt-1 text-[12px] text-red-700">{errors[f.k]}</p>}
            </div>
          ))}
          <div className="sm:col-span-2 border border-dashed border-ink/25 bg-ivory p-5">
            <p className="label">Logo, cover image and verification documents</p>
            <div className="grid gap-3 sm:grid-cols-3 text-[12px]">
              <input type="file" accept="image/*" aria-label="Shop logo" onChange={(e) => setFiles({ ...files, logo: e.target.files?.[0]?.name })} />
              <input type="file" accept="image/*" aria-label="Cover image" onChange={(e) => setFiles({ ...files, cover: e.target.files?.[0]?.name })} />
              <input type="file" multiple aria-label="Verification documents" onChange={(e) => setFiles({ ...files, documents: [...(e.target.files ?? [])].map((f) => f.name) })} />
            </div>
            <p className="mt-3 text-[12px] text-muted">File storage is not connected yet, so files are not uploaded. Only the file names are saved with your application and we will contact you to collect the documents.</p>
          </div>
          <div className="sm:col-span-2">
            <button className="btn-dark" disabled={state === 'sending'}>{state === 'sending' ? 'Creating account…' : 'Create shop account'}</button>
            {state === 'fail' && <p className="mt-3 text-sm text-red-700" role="alert">{msg}</p>}
          </div>
        </form>
      </div>
    </>
  );
}
