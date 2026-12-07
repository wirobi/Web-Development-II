import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { fetchPlans } from '../api/catalog';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { ErrorSummary } from '../components/ErrorSummary';
import { fieldId, TextField } from '../components/Field';
import { Skeleton } from '../components/Skeleton';
import { ROLE_HOME } from '../config';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/useFetch';
import type { Key } from '../i18n';
import { useI18n } from '../i18n/useI18n';
import type { Lang } from '../i18n';
import type { RegisterInput } from '../types';
import { formatMoney } from '../utils/format';
import { EMPTY_ERRORS, toFormErrors, type FormErrors } from '../utils/forms';

const LANGUAGES: { code: Lang; native: string }[] = [
  { code: 'es', native: 'Español' },
  { code: 'en', native: 'English' },
];

const ACCOUNT_TYPES: { value: RegisterInput['role']; label: Key; description: Key }[] = [
  { value: 'cliente', label: 'register.reader', description: 'register.reader_desc' },
  { value: 'publicitario', label: 'register.advertiser', description: 'register.advertiser_desc' },
];

export default function RegisterPage() {
  const { user, register } = useAuth();
  const { notify } = useToast();
  const { t, tOr, lang, setLang } = useI18n();
  const navigate = useNavigate();
  const plans = useFetch(fetchPlans);

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [role, setRole] = useState<RegisterInput['role']>('cliente');
  const [planId, setPlanId] = useState<number | null>(null);
  const [errors, setErrors] = useState<FormErrors>(EMPTY_ERRORS);
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />;

  const set = (field: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const validate = (): Record<string, string> => {
    const fields: Record<string, string> = {};
    if (form.name.trim().length < 2) fields['name'] = t('val.name_min');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) fields['email'] = t('val.email');
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      fields['password'] = t('val.password');
    }
    if (planId === null) fields['planId'] = t('val.plan');
    return fields;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const fields = validate();
    if (Object.keys(fields).length > 0 || planId === null) {
      setErrors({ fields, general: null });
      return;
    }
    setErrors(EMPTY_ERRORS);
    setSending(true);
    try {
      const created = await register({ ...form, role, planId, language: lang });
      notify({ tone: 'success', title: t('register.ok_title'), message: t('register.ok_msg', { name: created.name.split(' ')[0] ?? '' }) });
      navigate(ROLE_HOME[created.role], { replace: true });
    } catch (error) {
      setErrors(toFormErrors(error));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-serif text-3xl font-bold text-ink">{t('register.title')}</h1>
      <p className="mt-1 text-ink-soft">
        {t('register.have_account')}{' '}
        <Link to="/login" className="font-semibold text-brand hover:underline">
          {t('register.signin')}
        </Link>
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
        <ErrorSummary title={t('common.review_data')} errors={errors} />

        <section className="space-y-4 rounded-xl border border-line bg-surface p-6">
          <h2 className="font-serif text-xl font-bold text-ink">{t('register.data')}</h2>
          <TextField name="name" label={t('register.name')} autoComplete="name" value={form.name} onChange={set('name')} error={errors.fields['name']} />
          <TextField name="email" label={t('login.email')} type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.fields['email']} />
          <TextField name="password" label={t('login.password')} type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.fields['password']} hint={t('register.password_hint')} />
        </section>

        <fieldset className="rounded-xl border border-line bg-surface p-6">
          <legend className="px-1 font-serif text-xl font-bold text-ink">{t('register.account_type')}</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {ACCOUNT_TYPES.map((type) => (
              <label key={type.value} className={`flex min-h-11 cursor-pointer gap-3 rounded-lg border p-4 ${role === type.value ? 'border-brand bg-brand-soft' : 'border-line-input'}`}>
                <input type="radio" name="role" value={type.value} checked={role === type.value} onChange={() => setRole(type.value)} className="mt-1 accent-[var(--gn-brand)]" />
                <span>
                  <span className="block font-semibold text-ink">{t(type.label)}</span>
                  <span className="block text-sm text-ink-soft">{t(type.description)}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="rounded-xl border border-line bg-surface p-6">
          <legend className="px-1 font-serif text-xl font-bold text-ink">{t('register.language')}</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {LANGUAGES.map((option) => (
              <label key={option.code} lang={option.code} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border p-4 ${lang === option.code ? 'border-brand bg-brand-soft' : 'border-line-input'}`}>
                <input type="radio" name="language" value={option.code} checked={lang === option.code} onChange={() => setLang(option.code)} className="accent-[var(--gn-brand)]" />
                <span className="font-semibold text-ink">{option.native}</span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-sm text-ink-soft">{t('register.language_hint')}</p>
        </fieldset>

        <fieldset id="planes" className="scroll-mt-24 rounded-xl border border-line bg-surface p-6">
          <legend className="px-1 font-serif text-xl font-bold text-ink">{t('register.choose_plan')}</legend>
          {plans.loading && <Skeleton className="mt-2 h-24" />}
          {plans.error && <Alert tone="error" title={t('register.plans_error')}>{plans.error}</Alert>}
          <div className="mt-2 grid gap-3 md:grid-cols-3">
            {plans.data?.map((plan, index) => (
              <label key={plan.id} className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${planId === plan.id ? 'border-brand bg-brand-soft' : 'border-line-input'}`}>
                <input id={index === 0 ? fieldId('planId') : undefined} type="radio" name="plan" value={plan.id} checked={planId === plan.id} onChange={() => setPlanId(plan.id)} className="mt-1 accent-[var(--gn-brand)]" />
                <span>
                  <span className="block font-semibold text-ink">{plan.name}</span>
                  <span className="block font-serif text-lg font-bold text-brand">{plan.price === 0 ? t('common.free') : t('common.per_month', { price: formatMoney(plan.price) })}</span>
                  <span className="block text-sm text-ink-soft">{tOr(`plan.desc.${plan.name}`, plan.description)}</span>
                </span>
              </label>
            ))}
          </div>
          {errors.fields['planId'] && <p className="mt-2 text-sm text-danger">{errors.fields['planId']}</p>}
          <p className="mt-3 text-xs text-ink-soft">{t('register.plan_note')}</p>
        </fieldset>

        <Button type="submit" loading={sending} className="w-full sm:w-auto">
          {t('register.submit')}
        </Button>
      </form>
    </div>
  );
}
