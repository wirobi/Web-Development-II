import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { fetchPayments } from '../api/auth';
import { ApiError, errorMessage } from '../api/client';
import { fetchPlans } from '../api/plans';
import { Alert } from '../components/Alert';
import { Button, buttonClasses } from '../components/Button';
import { CardFields, EMPTY_CARD, validateCard } from '../components/CardFields';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ErrorSummary } from '../components/ErrorSummary';
import { PaymentReceipt } from '../components/PaymentReceipt';
import { SignupSteps, STEP_FILL_MS } from '../components/SignupSteps';
import { Skeleton } from '../components/Skeleton';
import { ROLE_HOME } from '../config';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/useFetch';
import { useI18n } from '../i18n/useI18n';
import type { Plan, SubscriptionPayment } from '../types';
import { formatDate, formatMoney } from '../utils/format';
import { EMPTY_ERRORS, toFormErrors, type FormErrors } from '../utils/forms';
import { waitAtLeast } from '../utils/wait';

const RECOMMENDED = 'Pro';

function Mark({ included, featured = false }: { included: boolean; featured?: boolean }) {
  return included ? (
    <svg viewBox="0 0 24 24" className={`size-5 shrink-0 ${featured ? 'text-hero-on' : 'text-success'}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className={`size-5 shrink-0 ${featured ? 'text-hero-on/60' : 'text-ink-soft'}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M7 7l10 10M17 7L7 17" />
    </svg>
  );
}

function useFeatures() {
  const { t } = useI18n();
  return (plan: Plan) => [
    { text: t('plans.f_read'), included: true },
    { text: t('plans.f_tools'), included: true },
    {
      text: plan.maxSaved === null ? t('plans.f_save_unlimited') : plan.maxSaved > 0 ? t('plans.f_save', { n: plan.maxSaved }) : t('plans.f_save_none'),
      included: plan.maxSaved === null || plan.maxSaved > 0,
    },
    { text: plan.adFree ? t('plans.f_ad_free') : t('plans.f_ads'), included: plan.adFree },
  ];
}

export default function PlansPage() {
  const { user, changePlan } = useAuth();
  const { notify } = useToast();
  const { t, tOr } = useI18n();
  const plans = useFetch(fetchPlans);
  const features = useFeatures();
  const canSignUp = !user;
  const managing = user?.role === 'cliente';
  const navigate = useNavigate();
  const [chosen, setChosen] = useState<number | null>(null);
  const [pending, setPending] = useState<Plan | null>(null);
  const [saving, setSaving] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const payments = useFetch(() => (managing ? fetchPayments() : Promise.resolve<SubscriptionPayment[]>([])), [managing]);
  const [paying, setPaying] = useState<Plan | null>(null);
  const [card, setCard] = useState(EMPTY_CARD);
  const [payErrors, setPayErrors] = useState<FormErrors>(EMPTY_ERRORS);
  const [declined, setDeclined] = useState(0);
  const [receipt, setReceipt] = useState<{ plan: Plan; payment: SubscriptionPayment | null } | null>(null);
  const [conflict, setConflict] = useState<string | null>(null);

  if (user && !managing) return <Navigate to={ROLE_HOME[user.role]} replace />;

  const currentPlan = plans.data?.find((plan) => plan.id === user?.planId) ?? null;
  const isUpgrade = (plan: Plan) => plan.price > (currentPlan?.price ?? 0);

  const toTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

  const confirmChange = async () => {
    if (!pending) return;
    setSaving(true);
    setConflict(null);
    try {
      await changePlan(pending.id);
      notify({ tone: 'success', title: t('plans.changed_title'), message: t('plans.changed_msg', { plan: pending.name }) });
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setConflict(error.message);
        toTop();
      } else if (!(error instanceof ApiError && error.status === 401)) {
        notify({ tone: 'error', title: t('plans.change_error'), message: errorMessage(error) });
      }
    } finally {
      setSaving(false);
      setPending(null);
    }
  };

  const startPayment = (plan: Plan) => {
    setConflict(null);
    setPayErrors(EMPTY_ERRORS);
    setCard(EMPTY_CARD);
    setPaying(plan);
    toTop();
  };

  const pay = async (event: FormEvent) => {
    event.preventDefault();
    if (!paying || saving) return;
    const fields = validateCard(card, t);
    if (Object.keys(fields).length > 0) {
      setPayErrors({ fields, general: null });
      setDeclined((count) => count + 1);
      return;
    }
    setPayErrors(EMPTY_ERRORS);
    setSaving(true);
    try {
      const result = await waitAtLeast(changePlan(paying.id, card), 900);
      setReceipt({ plan: paying, payment: result.payment });
      setPaying(null);
      setCard(EMPTY_CARD);
      payments.reload();
      toTop();
    } catch (error) {
      setPayErrors(toFormErrors(error));
      setDeclined((count) => count + 1);
    } finally {
      setSaving(false);
    }
  };

  const choose = (event: MouseEvent<HTMLAnchorElement>, planId: number) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (timer.current !== undefined) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigate(`/registro?plan=${planId}`);
      return;
    }
    setChosen(planId);
    timer.current = window.setTimeout(() => navigate(`/registro?plan=${planId}`), STEP_FILL_MS + 150);
  };

  if (managing && receipt) {
    return (
      <div className="page-enter">
        <PaymentReceipt
          title={t('plans.upgraded_title', { plan: receipt.plan.name })}
          message={t('plans.upgraded_msg', { plan: receipt.plan.name })}
          payment={receipt.payment}
        >
          <Link to="/" className={`${buttonClasses('primary')} flex-1`}>{t('register.go_news')}</Link>
          <Button variant="secondary" className="flex-1" onClick={() => setReceipt(null)}>{t('plans.back_to_plan')}</Button>
        </PaymentReceipt>
      </div>
    );
  }

  if (managing && paying) {
    return (
      <form onSubmit={pay} noValidate className="page-enter mx-auto grid max-w-5xl items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <section key={declined} className={`space-y-5 rounded-2xl border border-line bg-surface p-6 sm:p-8 ${declined > 0 ? 'shake' : ''}`}>
          <header>
            <p className="text-xs font-bold uppercase tracking-wide text-brand">{t('plans.upgrade_kicker')}</p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-ink">{t('plans.upgrade', { plan: paying.name })}</h1>
            <p className="mt-1 text-ink-soft">{t('plans.upgrade_lead', { from: currentPlan?.name ?? '', to: paying.name })}</p>
          </header>
          <ErrorSummary title={t('card.declined')} errors={payErrors} />
          <CardFields value={card} onChange={setCard} errors={payErrors.fields} disabled={saving} />
        </section>
        <aside className="space-y-4 rounded-2xl border border-line bg-surface p-6 lg:sticky lg:top-24">
          <h2 className="font-serif text-xl font-bold text-ink">{t('card.summary')}</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-ink-soft">{t('plans.from')}</dt><dd className="font-semibold text-ink">{currentPlan?.name}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-ink-soft">{t('plans.to')}</dt><dd className="font-semibold text-ink">{paying.name}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-ink-soft">{t('card.billing')}</dt><dd className="font-semibold text-ink">{t('card.monthly')}</dd></div>
          </dl>
          <p className="flex items-baseline justify-between border-t border-line pt-4">
            <span className="text-sm text-ink-soft">{t('card.total')}</span>
            <span className="font-serif text-2xl font-bold tabular-nums text-ink">{formatMoney(paying.price)}</span>
          </p>
          <Button type="submit" loading={saving} loadingLabel={t('card.processing')} className="w-full">
            {t('card.pay', { amount: formatMoney(paying.price) })}
          </Button>
          <Button type="button" variant="ghost" disabled={saving} className="w-full" onClick={() => setPaying(null)}>
            {t('common.cancel')}
          </Button>
          <p className="text-xs text-ink-soft">{t('plans.upgrade_note')}</p>
        </aside>
      </form>
    );
  }

  const lastPayment = payments.data?.[0] ?? null;

  return (
    <div className="page-enter mx-auto max-w-5xl">
      {conflict && (
        <div className="mb-8 space-y-3">
          <Alert tone="error" title={t('plans.change_error')}>
            {conflict} {t('plans.no_charge')}
          </Alert>
          <Link to="/guardadas" className={buttonClasses('secondary')}>{t('plans.see_saved')}</Link>
        </div>
      )}
      {canSignUp && (
        <div className="mx-auto max-w-3xl">
          <SignupSteps current={1} completed={chosen === null ? 0 : 1} />
        </div>
      )}
      <header className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-bold uppercase tracking-wide text-brand">{t('nav.plans')}</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-balance text-ink sm:text-4xl">{managing ? t('plans.manage_title') : t('plans.title')}</h1>
        <p className="mt-3 text-ink-soft">
          {managing && user.planName ? t('plans.manage_lead', { plan: user.planName }) : t('plans.lead')}
        </p>
      </header>

      {plans.loading && (
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[0, 1, 2].map((key) => <Skeleton key={key} className="h-96" />)}
        </div>
      )}

      {plans.error && (
        <div className="mt-10">
          <Alert tone="error" title={t('register.plans_error')}>
            <p>{plans.error}</p>
            <Button variant="secondary" className="mt-3" onClick={plans.reload}>
              {t('common.retry')}
            </Button>
          </Alert>
        </div>
      )}

      {plans.data && (
        <>
          <ul className="mt-10 grid items-stretch gap-5 md:grid-cols-3">
            {plans.data.map((plan, index) => {
              const recommended = !managing && plan.name === RECOMMENDED;
              const current = user?.planId === plan.id;
              const featured = managing ? current : recommended;
              return (
                <li
                  key={plan.id}
                  aria-labelledby={`plan-${plan.id}`}
                  style={{ animationDelay: `${index * 60}ms` }}
                  className={`rise-in relative flex flex-col rounded-2xl border p-6 transition duration-300 motion-safe:hover:-translate-y-1 hover:shadow-xl motion-safe:focus-within:-translate-y-1 focus-within:shadow-xl ${
                    featured
                      ? 'border-transparent bg-linear-to-b from-hero-tile to-hero-to text-hero-on shadow-xl md:-my-3 md:py-9'
                      : 'border-line bg-surface hover:border-brand/60 focus-within:border-brand/60'
                  }`}
                >
                  {(recommended || current) && (
                    <span className={`absolute -top-3 left-6 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${featured ? 'bg-white text-brand-strong shadow' : current ? 'border border-success bg-success-bg text-ink' : 'bg-brand text-on-brand'}`}>
                      {current ? t('plans.current') : t('plans.recommended')}
                    </span>
                  )}
                  <p className="flex items-baseline gap-1">
                    <span className={`font-serif text-4xl font-bold tabular-nums ${featured ? '' : 'text-ink'}`}>{plan.price === 0 ? formatMoney(0) : formatMoney(plan.price)}</span>
                    <span className={`text-sm ${featured ? 'text-hero-on/80' : 'text-ink-soft'}`}>{plan.price > 0 ? t('plans.per_month') : t('plans.forever')}</span>
                  </p>
                  <h2 id={`plan-${plan.id}`} className={`mt-4 font-serif text-2xl font-bold ${featured ? '' : 'text-ink'}`}>
                    {plan.name}
                  </h2>
                  <p className={`mt-1 min-h-10 text-sm ${featured ? 'text-hero-on/85' : 'text-ink-soft'}`}>{tOr(`plan.desc.${plan.name}`, plan.description)}</p>

                  <ul className={`mt-6 flex-1 space-y-3 border-t pt-6 text-sm ${featured ? 'border-white/20' : 'border-line'}`}>
                    {features(plan).map((feature) => (
                      <li key={feature.text} className={`flex gap-3 ${featured ? (feature.included ? '' : 'text-hero-on/65') : feature.included ? 'text-ink' : 'text-ink-soft'}`}>
                        <Mark included={feature.included} featured={featured} />
                        <span>
                          <span className="sr-only">{feature.included ? t('plans.included') : t('plans.not_included')}: </span>
                          {feature.text}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {canSignUp && (
                    <Link
                      to={`/registro?plan=${plan.id}`}
                      onClick={(event) => choose(event, plan.id)}
                      aria-disabled={chosen !== null && chosen !== plan.id ? true : undefined}
                      className={`${buttonClasses(featured ? 'secondary' : chosen === plan.id ? 'primary' : 'secondary')} mt-6 w-full ${featured ? 'border-transparent' : ''}`}
                    >
                      {chosen === plan.id ? (
                        <>
                          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M5 12.5l4.5 4.5L19 7.5" />
                          </svg>
                          {t('plans.chosen')}
                        </>
                      ) : (
                        t('plans.choose', { plan: plan.name })
                      )}
                    </Link>
                  )}

                  {managing &&
                    (current ? (
                      <>
                        <p className="mt-6 flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white/15 text-sm font-semibold">
                          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M5 12.5l4.5 4.5L19 7.5" />
                          </svg>
                          {t('plans.active')}
                        </p>
                        <p className="mt-2 text-center text-xs text-hero-on/80">
                          {plan.price === 0
                            ? t('plans.no_payments_needed')
                            : lastPayment && lastPayment.planName === plan.name
                              ? t('plans.last_payment', { date: formatDate(lastPayment.paidAt) })
                              : t('plans.monthly_note', { amount: formatMoney(plan.price) })}
                        </p>
                      </>
                    ) : (
                      <>
                        <Button variant={isUpgrade(plan) ? 'primary' : 'secondary'} className="mt-6 w-full" onClick={() => (isUpgrade(plan) ? startPayment(plan) : setPending(plan))}>
                          {t(isUpgrade(plan) ? 'plans.upgrade' : 'plans.switch', { plan: plan.name })}
                        </Button>
                        <p className="mt-2 text-center text-xs text-ink-soft">
                          {isUpgrade(plan) ? t('plans.pay_note', { amount: formatMoney(plan.price) }) : t('plans.down_note')}
                        </p>
                      </>
                    ))}
                </li>
              );
            })}
          </ul>

          {managing && (
            <section aria-labelledby="historial" className="mt-12 rounded-2xl border border-line bg-surface p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="historial" className="font-serif text-xl font-bold text-ink">{t('plans.history')}</h2>
                <p className="text-xs text-ink-soft">{t('plans.history_note')}</p>
              </div>
              {payments.loading && <Skeleton className="mt-4 h-16" />}
              {payments.error && <p className="mt-4 text-sm text-danger">{payments.error}</p>}
              {payments.data && payments.data.length === 0 && <p className="mt-4 text-sm text-ink-soft">{t('plans.history_empty')}</p>}
              {payments.data && payments.data.length > 0 && (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <caption className="sr-only">{t('plans.history')}</caption>
                    <thead>
                      <tr className="border-b border-line text-xs uppercase tracking-wide text-ink-soft">
                        <th scope="col" className="py-2 pr-4 font-semibold">{t('receipt.date')}</th>
                        <th scope="col" className="py-2 pr-4 font-semibold">{t('plans.concept')}</th>
                        <th scope="col" className="py-2 pr-4 font-semibold">{t('receipt.card')}</th>
                        <th scope="col" className="py-2 pr-4 text-right font-semibold">{t('receipt.amount')}</th>
                        <th scope="col" className="py-2 font-semibold">{t('receipt.status')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {payments.data.map((item) => (
                        <tr key={item.id} className="rise-in">
                          <td className="py-3 pr-4 text-ink">{formatDate(item.paidAt)}</td>
                          <td className="py-3 pr-4 text-ink">{t('receipt.plan_value', { plan: item.planName })}</td>
                          <td className="py-3 pr-4 tabular-nums text-ink">•••• {item.cardLast4}</td>
                          <td className="py-3 pr-4 text-right tabular-nums text-ink">{formatMoney(item.amount)}</td>
                          <td className="py-3"><span className="rounded-full bg-success-bg px-2.5 py-0.5 text-xs font-bold uppercase text-success">{t('payment.aprobado')}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          <section aria-labelledby="comparativa" className="mt-14">
            <h2 id="comparativa" className="font-serif text-2xl font-bold text-ink">{t('plans.compare')}</h2>
            <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-surface">
              <table className="w-full text-left text-xs sm:text-sm">
                <caption className="sr-only">{t('plans.compare')}</caption>
                <thead>
                  <tr className="border-b border-line">
                    <th scope="col" className="px-1.5 py-3 sm:p-4 font-semibold text-ink-soft"><span className="sr-only sm:not-sr-only">{t('plans.feature')}</span></th>
                    {plans.data.map((plan) => (
                      <th key={plan.id} scope="col" className={`px-1.5 py-3 sm:p-4 text-center font-serif text-sm font-bold sm:text-base ${plan.name === RECOMMENDED ? 'text-brand' : 'text-ink'}`}>
                        {plan.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  <tr>
                    <th scope="row" className="px-1.5 py-3 sm:p-4 font-medium text-ink">{t('plans.row_price')}</th>
                    {plans.data.map((plan) => (
                      <td key={plan.id} className="px-1.5 py-3 sm:p-4 text-center tabular-nums text-ink">
                        {plan.price === 0 ? t('common.free') : (
                          <>
                            <span className="whitespace-nowrap">{formatMoney(plan.price)}</span>
                            <span className="block text-ink-soft sm:inline">{t('plans.per_month')}</span>
                          </>
                        )}
                      </td>
                    ))}
                  </tr>
                  {[t('plans.row_read'), t('plans.row_tools')].map((label) => (
                    <tr key={label}>
                      <th scope="row" className="px-1.5 py-3 sm:p-4 font-medium text-ink">{label}</th>
                      {plans.data!.map((plan) => (
                        <td key={plan.id} className="px-1.5 py-3 sm:p-4">
                          <span className="flex justify-center"><Mark included /></span>
                          <span className="sr-only">{t('plans.included')}</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th scope="row" className="px-1.5 py-3 sm:p-4 font-medium text-ink">{t('plans.row_saved')}</th>
                    {plans.data.map((plan) => (
                      <td key={plan.id} className="px-1.5 py-3 sm:p-4 text-center text-ink">
                        {plan.maxSaved === null ? t('plans.unlimited') : plan.maxSaved > 0 ? plan.maxSaved : (
                          <span className="flex justify-center">
                            <Mark included={false} />
                            <span className="sr-only">{t('plans.not_included')}</span>
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" className="px-1.5 py-3 sm:p-4 font-medium text-ink">{t('plans.row_ad_free')}</th>
                    {plans.data.map((plan) => (
                      <td key={plan.id} className="px-1.5 py-3 sm:p-4">
                        <span className="flex justify-center"><Mark included={plan.adFree} /></span>
                        <span className="sr-only">{plan.adFree ? t('plans.included') : t('plans.not_included')}</span>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-ink-soft">{t('register.plan_note')}</p>
          </section>
        </>
      )}

      {canSignUp && (
        <section className="mt-14 rounded-xl bg-brand-soft p-6 text-center sm:p-10">
          <h2 className="font-serif text-2xl font-bold text-ink">{t('plans.cta_title')}</h2>
          <p className="mt-2 text-ink-soft">{t('plans.cta_text')}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/login" className={buttonClasses('secondary')}>{t('register.signin')}</Link>
            <Link to="/registro/anunciante" className={buttonClasses('ghost')}>{t('plans.advertiser_cta')}</Link>
          </div>
        </section>
      )}

      <ConfirmDialog
        open={pending !== null}
        title={pending ? t('plans.confirm_title', { plan: pending.name }) : ''}
        message={pending ? t('plans.confirm_down', { from: currentPlan?.name ?? '', to: pending.name }) : ''}
        confirmLabel={pending ? t('plans.confirm_btn', { plan: pending.name }) : ''}
        loading={saving}
        tone="primary"
        onConfirm={confirmChange}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}
