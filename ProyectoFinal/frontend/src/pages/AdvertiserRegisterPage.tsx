import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { ErrorSummary } from '../components/ErrorSummary';
import { PasswordField, TextField } from '../components/Field';
import { ROLE_HOME } from '../config';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../i18n/useI18n';
import { EMPTY_ERRORS, toFormErrors, validateAccount, type FormErrors } from '../utils/forms';

export default function AdvertiserRegisterPage() {
  const { user, register } = useAuth();
  const { notify } = useToast();
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState<FormErrors>(EMPTY_ERRORS);
  const [sending, setSending] = useState(false);

  if (user && !sending) return <Navigate to={ROLE_HOME[user.role]} replace />;

  const set = (field: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;
    const fields = validateAccount(form, t);
    if (Object.keys(fields).length > 0) {
      setErrors({ fields, general: null });
      return;
    }
    setErrors(EMPTY_ERRORS);
    setSending(true);
    try {
      const { user: created } = await register({ ...form, role: 'publicitario', planId: null, language: lang });
      notify({ tone: 'success', title: t('register.ok_title'), message: t('register.adv_ok_msg') });
      navigate(ROLE_HOME[created.role], { replace: true });
    } catch (error) {
      setErrors(toFormErrors(error));
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="page-enter mx-auto max-w-2xl space-y-6 rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-wide text-brand">{t('register.adv_kicker')}</p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-ink">{t('register.adv_title')}</h1>
        <p className="mt-1 text-ink-soft">{t('register.adv_lead')}</p>
      </header>
      <Alert tone="info" title={t('register.adv_no_plan')}>
        {t('register.adv_no_plan_text')}
      </Alert>
      <ErrorSummary title={t('common.review_data')} errors={errors} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="name" label={t('register.business')} autoComplete="organization" value={form.name} onChange={set('name')} error={errors.fields['name']} hint={t('register.business_hint')} />
        <TextField name="email" label={t('login.email')} type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.fields['email']} hint={t('register.email_hint')} />
        <PasswordField name="password" label={t('login.password')} autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.fields['password']} hint={t('register.password_hint')} />
      </div>
      <Button type="submit" loading={sending} className="w-full">
        {t('register.adv_submit')}
      </Button>
      <p className="text-sm text-ink-soft">
        {t('register.adv_reader')}{' '}
        <Link to="/planes" className="font-semibold text-brand hover:underline">{t('register.see_plans')}</Link>
      </p>
    </form>
  );
}
