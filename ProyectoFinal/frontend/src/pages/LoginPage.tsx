import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { ErrorSummary } from '../components/ErrorSummary';
import { PasswordField, TextField } from '../components/Field';
import { canVisit, ROLE_HOME } from '../config';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../i18n/useI18n';
import { EMPTY_ERRORS, toFormErrors, type FormErrors } from '../utils/forms';

export default function LoginPage() {
  const { user, login } = useAuth();
  const { notify } = useToast();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const state: unknown = location.state;
  const from = state && typeof state === 'object' && 'from' in state && typeof state.from === 'string' ? state.from : null;
  const destination = (role: keyof typeof ROLE_HOME) => (from && canVisit(role, from) ? from : ROLE_HOME[role]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FormErrors>(EMPTY_ERRORS);
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to={destination(user.role)} replace />;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;
    const fields: Record<string, string> = {};
    if (!email.trim()) fields['email'] = t('login.email_required');
    if (!password) fields['password'] = t('login.password_required');
    if (Object.keys(fields).length > 0) {
      setErrors({ fields, general: null });
      return;
    }
    setErrors(EMPTY_ERRORS);
    setSending(true);
    try {
      const logged = await login(email, password);
      notify({ tone: 'success', title: t('login.success'), message: t('login.welcome_back', { name: logged.name.split(' ')[0] ?? '' }) });
      navigate(destination(logged.role), { replace: true });
    } catch (error) {
      setErrors(toFormErrors(error));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <h1 className="font-serif text-3xl font-bold text-ink">{t('login.title')}</h1>
      <p className="mt-1 text-ink-soft">{t('login.subtitle')}</p>
      {from && (
        <div className="mt-4">
          <Alert tone="info" title={t('login.need_title')}>
            {t('login.need_text')}
          </Alert>
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4 rounded-xl border border-line bg-surface p-6">
        <ErrorSummary title={t('login.summary')} errors={errors} />
        <TextField name="email" label={t('login.email')} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.fields['email']} />
        <PasswordField name="password" label={t('login.password')} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.fields['password']} />
        <Button type="submit" loading={sending} className="w-full">
          {t('login.submit')}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-ink-soft">
        {t('login.no_account')}{' '}
        <Link to="/registro" className="font-semibold text-brand hover:underline">
          {t('login.signup')}
        </Link>
      </p>
    </div>
  );
}
