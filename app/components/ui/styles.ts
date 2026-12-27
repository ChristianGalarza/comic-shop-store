const button =
  "inline-flex cursor-pointer items-center justify-center gap-3 rounded-2xl px-8 py-4 text-[11px] font-black uppercase tracking-widest transition-all disabled:cursor-not-allowed";

export const primaryButton = `${button} bg-brand-primary text-white shadow-xl shadow-brand-primary/20 hover:bg-brand-accent disabled:bg-slate-300 disabled:shadow-none`;

export const secondaryButton = `${button} border-2 border-slate-200 bg-white text-slate-700 hover:border-brand-primary hover:text-brand-primary disabled:opacity-50`;

export const textButton =
  "cursor-pointer text-xs font-bold text-slate-500 underline underline-offset-4 transition-colors hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-50";

export const field =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20";

export const fieldLabel =
  "mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-500";

export const card = "rounded-3xl border border-slate-100 bg-white p-6 shadow-sm";
