import type { Key } from '../i18n';
import { useI18n } from '../i18n/useI18n';
import type { CardInput } from '../types';
import { Alert } from './Alert';
import { TextField } from './Field';

export const EMPTY_CARD: CardInput = { holder: '', number: '', expiry: '', cvv: '' };

const formatNumber = (value: string) => value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
const formatExpiry = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

// Date cuenta los meses desde 0: sin restar 1, la fecha marca el fin de la vigencia.
const isExpired = (expiry: string) => {
  const [month, year] = expiry.split('/').map(Number);
  return new Date(2000 + year!, month!, 1) <= new Date();
};

// Mismas reglas y llaves que los detalles de error de la API.
export function validateCard(card: CardInput, t: (key: Key) => string): Record<string, string> {
  const fields: Record<string, string> = {};
  if (card.holder.trim().length < 2) fields['card.holder'] = t('val.holder');
  if (!/^\d{16}$/.test(card.number.replace(/\s/g, ''))) fields['card.number'] = t('val.card');
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry)) fields['card.expiry'] = t('val.expiry');
  else if (isExpired(card.expiry)) fields['card.expiry'] = t('val.expired');
  if (!/^\d{3}$/.test(card.cvv)) fields['card.cvv'] = t('val.cvv');
  return fields;
}

interface Props {
  value: CardInput;
  onChange: (card: CardInput) => void;
  errors: Record<string, string>;
  disabled?: boolean;
}

export function CardFields({ value, onChange, errors, disabled = false }: Props) {
  const { t } = useI18n();
  const set = (field: keyof CardInput, format: (raw: string) => string = (raw) => raw) =>
    (event: { target: { value: string } }) => onChange({ ...value, [field]: format(event.target.value) });

  return (
    <fieldset disabled={disabled} className="space-y-4 transition-opacity disabled:opacity-60">
      <Alert tone="info" title={t('card.test_title')}>
        {t('card.test_text')}
      </Alert>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="card.holder" label={t('adv.holder')} autoComplete="cc-name" value={value.holder} onChange={set('holder', (raw) => raw.toUpperCase())} error={errors['card.holder']} hint={t('card.holder_hint')} />
        <TextField name="card.number" label={t('adv.number')} inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" maxLength={19} value={value.number} onChange={set('number', formatNumber)} error={errors['card.number']} hint={t('card.number_hint')} />
        <TextField name="card.expiry" label={t('card.expiry')} inputMode="numeric" autoComplete="cc-exp" placeholder="12/28" maxLength={5} value={value.expiry} onChange={set('expiry', formatExpiry)} error={errors['card.expiry']} hint={t('card.expiry_hint')} />
        <TextField name="card.cvv" label={t('adv.cvv')} inputMode="numeric" autoComplete="cc-csc" placeholder="123" maxLength={3} value={value.cvv} onChange={set('cvv', (raw) => raw.replace(/\D/g, ''))} error={errors['card.cvv']} hint={t('card.cvv_hint')} />
      </div>
    </fieldset>
  );
}
