import { useState } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    setSent(true);
    event.currentTarget.reset();
  };

  return (
    <div className="page-shell py-16">
      <div className="grid gap-10 lg:grid-cols-[.85fr_1.15fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-cocoa">Get in touch</p>
          <h1 className="mt-3 font-display text-5xl">We’d love to hear from you.</h1>
          <p className="mt-5 max-w-md leading-7 text-ink/60">Questions about a cake, a large order, or today’s bake? Send us a note and our bakery team will help.</p>
          <div className="mt-8 grid gap-4 text-sm text-ink/70">
            <a href="tel:+15550128888" className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-rose/20 text-cocoa"><Phone size={17} /></span>(555) 012-8888</a>
            <a href="mailto:hello@threewhiskbakery.com" className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-rose/20 text-cocoa"><Mail size={17} /></span>hello@threewhiskbakery.com</a>
            <p className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-rose/20 text-cocoa"><MapPin size={17} /></span>18 Whisk Street, Bakery District</p>
          </div>
        </div>
        <form onSubmit={submit} className="rounded-[32px] bg-white p-7 shadow-soft sm:p-10">
          {sent && <p role="status" className="mb-5 rounded-xl bg-sage/15 p-4 text-sm text-ink">Thank you! Your message has been prepared for the bakery team.</p>}
          <div className="grid gap-5 sm:grid-cols-2"><Input label="Your name" name="name" required /><Input label="Email address" name="email" type="email" required /></div>
          <div className="mt-5"><label className="mb-2 block text-xs font-bold uppercase tracking-wider text-ink/55" htmlFor="message">Message</label><textarea id="message" name="message" required rows="6" className="w-full resize-y rounded-2xl border border-ink/10 bg-cream/50 px-4 py-3 text-sm outline-none transition focus:border-cocoa/50 focus:ring-4 focus:ring-rose/15" /></div>
          <Button type="submit" className="mt-6">Send message</Button>
        </form>
      </div>
    </div>
  );
}
