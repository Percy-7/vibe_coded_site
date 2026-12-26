import { getApp, getApps } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import '../lib/firebase-admin.ts';

export interface PushPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export interface PushDispatchResult {
  status: 'sent' | 'failed' | 'no_tokens' | 'unconfigured';
  successCount: number;
  failureCount: number;
  invalidTokens: string[];
  errorMessage?: string;
}

const INVALID_TOKEN_CODES = new Set([
  'messaging/registration-token-not-registered',
  'messaging/invalid-registration-token',
  'messaging/invalid-argument',
]);

/**
 * Checks whether Firebase Admin Messaging has usable credentials configured.
 * Note: verifyIdToken works with projectId alone, whereas FCM sending requires IAM/service credentials.
 */
export function isFcmConfigured(): boolean {
  return Boolean(
    getApps().length > 0 &&
      (process.env['GOOGLE_APPLICATION_CREDENTIALS'] ||
        process.env['FIREBASE_SERVICE_ACCOUNT_JSON'] ||
        process.env['FCM_ENABLED'] === 'true'),
  );
}

/**
 * Dispatches a push notification to one or more FCM device tokens.
 * Never fakes delivery — honestly reports unconfigured/no_tokens/failed statuses.
 */
export async function sendFcmMulticast(
  tokens: string[],
  payload: PushPayload,
): Promise<PushDispatchResult> {
  const uniqueTokens = Array.from(new Set(tokens.map((t) => t.trim()).filter(Boolean)));
  if (uniqueTokens.length === 0) {
    return {
      status: 'no_tokens',
      successCount: 0,
      failureCount: 0,
      invalidTokens: [],
    };
  }

  if (!isFcmConfigured()) {
    return {
      status: 'unconfigured',
      successCount: 0,
      failureCount: 0,
      invalidTokens: [],
      errorMessage:
        'FCM server credentials are not configured. Set GOOGLE_APPLICATION_CREDENTIALS (or FCM_ENABLED=true on IAM-authenticated GCP hosts).',
    };
  }

  try {
    const messaging = getMessaging(getApp());
    const response = await messaging.sendEachForMulticast({
      tokens: uniqueTokens,
      notification: {
        title: payload.title,
        body: payload.body,
      },
      data: payload.data,
      webpush: {
        notification: {
          title: payload.title,
          body: payload.body,
        },
      },
    });

    const invalidTokens: string[] = [];
    const errors: string[] = [];

    response.responses.forEach((resp, idx) => {
      if (!resp.success && resp.error) {
        if (INVALID_TOKEN_CODES.has(resp.error.code)) {
          invalidTokens.push(uniqueTokens[idx]);
        }
        errors.push(`${resp.error.code}: ${resp.error.message}`);
      }
    });

    if (response.successCount > 0) {
      return {
        status: 'sent',
        successCount: response.successCount,
        failureCount: response.failureCount,
        invalidTokens,
        errorMessage: errors.length > 0 ? errors[0] : undefined,
      };
    }

    return {
      status: 'failed',
      successCount: 0,
      failureCount: response.failureCount,
      invalidTokens,
      errorMessage: errors[0] ?? 'All FCM deliveries failed',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'FCM send error';
    return {
      status: 'failed',
      successCount: 0,
      failureCount: uniqueTokens.length,
      invalidTokens: [],
      errorMessage: message,
    };
  }
}
