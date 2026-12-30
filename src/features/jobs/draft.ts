import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { postJobSchema, type PostJobValues } from './validation/schemas';

// A half-filled job, kept on the phone so closing the app does not lose it.
const KEY = 'postJobDraft';
// The account the draft belongs to.
const OWNER_KEY = 'postJobDraftOwner';

export type Draft = {
  values: PostJobValues;
  step: number;
  /** Jobs from this draft that are already posted. */
  codes: string[];
  /** A job was sent and the server's answer never arrived. */
  unconfirmed: boolean;
};

// A draft is a convenience: if storage fails, posting still works.
const ignore = () => {};

export const saveDraft = (draft: Draft) =>
  AsyncStorage.setItem(KEY, JSON.stringify(draft)).catch(ignore);

export const clearDraft = () => AsyncStorage.removeItem(KEY).catch(ignore);

async function loadDraft(): Promise<Draft | null> {
  try {
    const saved = await AsyncStorage.getItem(KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

/** Called at login. Another account's draft is removed. */
export async function claimDraft(account: string) {
  const owner = account.trim().toLowerCase();
  try {
    if ((await AsyncStorage.getItem(OWNER_KEY)) !== owner) {
      await clearDraft();
      await AsyncStorage.setItem(OWNER_KEY, owner);
    }
  } catch {
    // Login must not fail because of the draft.
  }
}

type Options = Omit<Draft, 'values'> & {
  /** Stops saving, while posting and after it. */
  paused: boolean;
  onRestore: (draft: Draft) => void;
};

/** Restores the draft when the form opens, then saves every change. */
export function useJobDraft(
  form: UseFormReturn<PostJobValues>,
  { step, codes, unconfirmed, paused, onRestore }: Options,
) {
  const [ready, setReady] = useState(false);
  const [restore] = useState(() => onRestore);
  const discarded = useRef(false);

  useEffect(() => {
    loadDraft().then(draft => {
      if (draft) {
        form.reset({ ...postJobSchema.getDefault(), ...draft.values });
        restore(draft);
      }
      setReady(true);
    });
  }, [form, restore]);

  useEffect(() => {
    if (!ready || paused) {
      return;
    }
    const save = () => {
      const values = form.getValues();
      // Nothing is worth keeping before a branch is chosen.
      if (!discarded.current && values.branch) {
        saveDraft({ values, step, codes, unconfirmed });
      }
    };
    save();
    return form.subscribe({ formState: { values: true }, callback: save });
  }, [form, ready, paused, step, codes, unconfirmed]);

  const discard = () => {
    discarded.current = true;
    clearDraft();
  };

  return { ready, discard };
}
