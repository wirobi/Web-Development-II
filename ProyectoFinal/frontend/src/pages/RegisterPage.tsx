import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { fetchPlans } from '../api/plans';
import { Alert } from '../components/Alert';
import { Button, buttonClasses } from '../components/Button';
import { CardFields, EMPTY_CARD, validateCard } from '../components/CardFields';
import { ErrorSummary } from '../components/ErrorSummary';
import { PasswordField, TextField } from '../components/Field';
import { PaymentReceipt } from '../components/PaymentReceipt';
import { SignupSteps } from '../components/SignupSteps';
import { Skeleton } from '../components/Skeleton';
import { ROLE_HOME } from '../config';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/useFetch';
import { useI18n } from '../i18n/useI18n';
import type { Language, Plan, SubscriptionPayment } from '../types';
import { formatMoney } from '../utils/format';
import { EMPTY_ERRORS, toFormErrors, validateAccount, type FormErrors } from '../utils/forms';
import { waitAtLeast } from '../utils/wait';

const LANGUAGES: { code: Language; native: string }[] = [
  { code: 'es', native: 'Español' },
  { code: 'en', native: 'English' },
];

const ACCOUNT_FIELDS = ['name', 'email', 'password'];

type Step = 'account' | 'payment' | 'done';

export default function RegisterPage() {
  const { user, register } = useAuth();
  const { notify } = useToast();
  const { t, tOr, lang, setLang } = useI18n();
  const navigate = useNavigate();
  const plans = useFetch(fetchPlans);
  const [params] = useSearchParams();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [card, setCard] = useState(EMPTY_CARD);
  const [step, setStep] = useState<Step>('account');
  const [errors, setErrors] = useState<FormErrors>(EMPTY_ERRORS);
  const [sending, setSending] = useState(false);
  const [declined, setDeclined] = useState(0);
  const [payment, setPayment] = useState<SubscriptionPayment | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // Sin ?plan se usa el plan gratuito.
  const fromUrl = params.get('plan');
  const planId = fromUrl !== null && /^\d+$/.test(fromUrl) ? Number(fromUrl) : null;
  const chosenPlan = plans.data?.find((plan) => (planId === null ? plan.price === 0 : plan.id === planId)) ?? null;
  const paid = (chosenPlan?.price ?? 0) > 0;

  // El foco va al título para que el lector de pantalla anuncie el paso.
  useEffect(() => {
    if (step !== 'account') heading.current?.focus();
  }, [step]);

  // La sesión ya existe durante el envío: no se redirige hasta mostrar el comprobante.
  if (user && !sending && step !== 'done') return <Navigate to={ROLE_HOME[user.role]} replace />;
  if (plans.data && !chosenPlan) return <Navigate to="/planes" replace />;

  const set = (field: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const create = async (plan: Plan) => {
    setErrors(EMPTY_ERRORS);
    setSending(true);
    try {
      const request = register({ ...form, role: 'cliente', planId: plan.id, language: lang, ...(paid && { card }) });
      const result = await (paid ? waitAtLeast(request, 900) : request);
      if (paid) {
        setPayment(result.payment);
        setStep('done');
        return;
      }
      notify({ tone: 'success', title: t('register.ok_title'), message: t('register.ok_msg', { name: result.user.name.split(' ')[0] ?? '' }) });
      navigate(ROLE_HOME[result.user.role], { replace: true });
    } catch (error) {
      const parsed = toFormErrors(error);
      if (Object.keys(parsed.fields).some((field) => ACCOUNT_FIELDS.includes(field))) setStep('account');
      else if (paid) setDeclined((count) => count + 1);
      setErrors(parsed);
    } finally {
      setSending(false);
    }
  };

  const handleAccount = (event: FormEvent) => {
    event.preventDefault();
    if (!chosenPlan || sending) return;
    const fields = validateAccount(form, t);
    if (Object.keys(fields).length > 0) {
      setErrors({ fields, general: null });
      return;
    }
    if (paid) {
      setErrors(EMPTY_ERRORS);
      setStep('payment');
      return;
    }
    void create(chosenPlan);
  };

  const handlePayment = (event: FormEvent) => {
    event.preventDefault();
    if (!chosenPlan || sending) return;
    const fields = validateCard(card, t);
    if (Object.keys(fields).length > 0) {
      setErrors({ fields, general: null });
      setDeclined((count) => count + 1);
      return;
    }
    void create(chosenPlan);
  };

  if (step === 'done' && chosenPlan) {
    return (
      <div className="page-enter">
        <PaymentReceipt
          title={t('register.done_title')}
          message={t('register.done_msg', { plan: chosenPlan.name, n: chosenPlan.maxSaved ?? '∞' })}
          payment={payment}
        >
          <Link to="/" className={`${buttonClasses('primary')} flex-1`}>{t('register.go_news')}</Link>
          <Link to="/planes" className={`${buttonClasses('secondary')} flex-1`}>{t('register.see_plan')}</Link>
        </PaymentReceipt>
      </div>
    );
  }

  const planSummary = chosenPlan ? (
    <section aria-labelledby="plan-elegido" className="flex items-center justify-between gap-4 rounded-xl border border-brand/40 bg-brand-soft p-4">
      <p>
        <span id="plan-elegido" className="block text-xs font-bold uppercase tracking-wide text-brand">{t('register.your_plan')}</span>
        <span className="mt-1 block font-serif text-lg font-bold text-ink">
          {chosenPlan.name} · <span className="tabular-nums">{paid ? t('common.per_month', { price: formatMoney(chosenPlan.price) }) : t('common.free')}</span>
        </span>
        <span className="block text-sm text-ink-soft">{tOr(`plan.desc.${chosenPlan.name}`, chosenPlan.description)}</span>
      </p>
      <Link to="/planes" className={`${buttonClasses('ghost')} shrink-0`} aria-label={t('register.change_plan_aria', { plan: chosenPlan.name })}>
        {t('register.change_plan')}
      </Link>
    </section>
  ) : (
    <div>
      {plans.loading && <Skeleton className="h-20" />}
      {plans.error && (
        <Alert tone="error" title={t('register.plans_error')}>
          <Button variant="secondary" className="mt-2" onClick={plans.reload}>{t('common.retry')}</Button>
        </Alert>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mx-auto max-w-3xl">
        <SignupSteps current={step === 'payment' ? 3 : 2} completed={step === 'payment' ? 2 : 1} paid={paid} />
      </div>

      {step === 'account' && (
        <form key="account" onSubmit={handleAccount} noValidate className="page-enter mx-auto max-w-3xl space-y-6 rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <header>
            <h1 className="font-serif text-3xl font-bold text-ink">{t('register.reader_title')}</h1>
            <p className="mt-1 text-ink-soft">{t('register.reader_lead')}</p>
          </header>
          <ErrorSummary title={t('common.review_data')} errors={errors} />
          {planSummary}
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="name" label={t('register.name')} autoComplete="name" value={form.name} onChange={set('name')} error={errors.fields['name']} hint={t('register.name_hint')} />
            <TextField name="email" label={t('login.email')} type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.fields['email']} hint={t('register.email_hint')} />
            <PasswordField name="password" label={t('login.password')} autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.fields['password']} hint={t('register.password_hint')} />
          </div>

          <fieldset>
            <legend className="text-sm font-semibold text-ink">{t('register.language')}</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {LANGUAGES.map((option) => (
                <label key={option.code} lang={option.code} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 transition-colors ${lang === option.code ? 'border-brand bg-brand-soft' : 'border-line-input hover:border-brand/60'}`}>
                  <input type="radio" name="language" value={option.code} checked={lang === option.code} onChange={() => setLang(option.code)} className="accent-[var(--gn-brand)]" />
                  <span className="font-semibold text-ink">{option.native}</span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-sm text-ink-soft">{t('register.language_hint')}</p>
          </fieldset>

          <div className="space-y-2">
            <Button type="submit" loading={sending} disabled={!chosenPlan} className="w-full">
              {paid ? t('register.to_payment') : t('register.submit')}
              {paid && <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>}
            </Button>
            {paid && <p className="text-center text-xs text-ink-soft">{t('register.no_charge_yet')}</p>}
          </div>
          <p className="text-sm text-ink-soft">
            {t('register.have_account')}{' '}
            <Link to="/login" className="font-semibold text-brand hover:underline">{t('register.signin')}</Link>
          </p>
        </form>
      )}

      {step === 'payment' && chosenPlan && (
        <form key="payment" onSubmit={handlePayment} noValidate className="page-enter grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
          <section key={declined} className={`space-y-5 rounded-2xl border border-line bg-surface p-6 sm:p-8 ${declined > 0 ? 'shake' : ''}`}>
            <h1 ref={heading} tabIndex={-1} className="flex items-center gap-2 font-serif text-2xl font-bold text-ink">
              <svg viewBox="0 0 24 24" className="size-5 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
              {t('card.title')}
            </h1>
            <ErrorSummary title={t('card.declined')} errors={errors} />
            <CardFields value={card} onChange={setCard} errors={errors.fields} disabled={sending} />
          </section>

          <aside className="space-y-4 rounded-2xl border border-line bg-surface p-6 lg:sticky lg:top-24">
            <h2 className="font-serif text-xl font-bold text-ink">{t('card.summary')}</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-ink-soft">{t('receipt.plan')}</dt><dd className="font-semibold text-ink">{chosenPlan.name}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-ink-soft">{t('card.account')}</dt><dd className="truncate font-semibold text-ink">{form.email}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-ink-soft">{t('card.billing')}</dt><dd className="font-semibold text-ink">{t('card.monthly')}</dd></div>
            </dl>
            <p className="flex items-baseline justify-between border-t border-line pt-4">
              <span className="text-sm text-ink-soft">{t('card.total')}</span>
              <span className="font-serif text-2xl font-bold tabular-nums text-ink">{formatMoney(chosenPlan.price)}</span>
            </p>
            <Button type="submit" loading={sending} loadingLabel={t('card.processing')} className="w-full">
              {t('card.pay_create', { amount: formatMoney(chosenPlan.price) })}
            </Button>
            <Button type="button" variant="ghost" disabled={sending} className="w-full" onClick={() => { setErrors(EMPTY_ERRORS); setStep('account'); }}>
              {t('common.back')}
            </Button>
            <p className="text-xs text-ink-soft">{t('card.atomic')}</p>
          </aside>
        </form>
      )}
    </div>
  );
}
