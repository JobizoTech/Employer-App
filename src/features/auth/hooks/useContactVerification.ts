import { useState } from 'react';
import { useToast } from '@/shared/components';
import {
  useSendEmailOtpMutation,
  useSendPhoneOtpMutation,
  useVerifyOtpMutation,
} from '@/redux/apiSlices/authApi';
import { AuthError, errorMessage } from '../api/errors';
import {
  OTP_EXPIRY_SECONDS,
  OTP_LENGTH,
  OTP_MAX_ATTEMPTS,
  OTP_MAX_RESENDS,
  OTP_RESEND_SECONDS,
} from '../constants';
import { secondsLeft, useNow } from './useCountdown';

type Channel = 'email' | 'mobile';

type Pending = {
  to: string;
  token: string;
  sentAt: number;
  attempts: number;
  resends: number;
  code: string;
  error: string;
};

const NAMES: Record<Channel, string> = { email: 'email', mobile: 'phone number' };

export function useContactVerification(channel: Channel, value: string) {
  const toast = useToast();
  const target = value.trim().toLowerCase();
  const [verified, setVerified] = useState('');
  const [state, setState] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);
  const [sendEmailOtp] = useSendEmailOtpMutation();
  const [sendPhoneOtp] = useSendPhoneOtpMutation();
  const [verifyOtp] = useVerifyOtpMutation();

  const pending = state && state.to === target ? state : null;
  const now = useNow(!!pending);

  const expiresIn = pending ? secondsLeft(pending.sentAt, OTP_EXPIRY_SECONDS, now) : 0;
  const outOfAttempts = !!pending && pending.attempts >= OTP_MAX_ATTEMPTS;
  const blocked = !!pending && (outOfAttempts || expiresIn === 0);
  const resendIn =
    pending && !blocked ? secondsLeft(pending.sentAt, OTP_RESEND_SECONDS, now) : 0;

  const update = (changes: Partial<Pending>) =>
    setState(current => current && { ...current, ...changes });

  const send = async (resends = 0) => {
    setBusy(true);
    try {
      const sendOtp = channel === 'email' ? sendEmailOtp : sendPhoneOtp;
      const token = await sendOtp(target).unwrap();
      setState({
        to: target,
        token,
        sentAt: Date.now(),
        attempts: 0,
        resends,
        code: '',
        error: '',
      });
      toast(`Code sent to your ${NAMES[channel]}`);
    } catch (error) {
      toast(errorMessage(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    if (!pending || blocked) {
      return;
    }
    if (pending.code.length < OTP_LENGTH) {
      update({
        error: pending.code
          ? `Enter all ${OTP_LENGTH} digits.`
          : 'Enter the code to continue.',
      });
      return;
    }
    setBusy(true);
    try {
      if (!(await verifyOtp({ token: pending.token, otp: pending.code }).unwrap())) {
        throw new AuthError('That code is not right. Try again.');
      }
      setVerified(target);
      setState(null);
      toast(channel === 'email' ? 'Email verified' : 'Phone number verified');
    } catch (error) {
      const attempts = pending.attempts + 1;
      const left = OTP_MAX_ATTEMPTS - attempts;
      update({
        attempts,
        code: '',
        error: `${errorMessage(error)} ${left} ${
          left === 1 ? 'attempt' : 'attempts'
        } left.`,
      });
    } finally {
      setBusy(false);
    }
  };

  let message = pending?.error ?? '';
  if (outOfAttempts) {
    message = 'Too many wrong attempts. Tap Resend code to get a new one.';
  } else if (pending && expiresIn === 0) {
    message = 'This code has expired. Tap Resend code to get a new one.';
  }

  return {
    isVerified: !!target && verified === target,
    isPending: !!pending,
    busy,
    sentTo: pending?.to ?? '',
    code: pending?.code ?? '',
    message,
    blocked,
    expiresIn,
    resendIn,
    canResend: !!pending && pending.resends < OTP_MAX_RESENDS,
    setCode: (code: string) => update({ code, error: '' }),
    send: () => send(),
    resend: () => pending && send(pending.resends + 1),
    verify,
  };
}

export type ContactVerification = ReturnType<typeof useContactVerification>;
