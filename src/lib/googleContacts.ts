import {
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithPopup,
  signInWithPopup,
} from 'firebase/auth';
import { auth } from './firebase';

const CONTACTS_READONLY_SCOPE = 'https://www.googleapis.com/auth/contacts.readonly';
const PEOPLE_CONNECTIONS_URL = 'https://people.googleapis.com/v1/people/me/connections';
const MAX_PAGES = 10;

export interface GoogleContactEntry {
  resourceName: string;
  name: string;
  email: string | null;
  phone: string | null;
  photoUrl: string | null;
  birthday: string | null;
  birthdayDisplay: string | null;
  organization: string | null;
}

export interface GoogleContactsResult {
  email: string | null;
  contacts: GoogleContactEntry[];
}

interface PeopleApiConnection {
  resourceName?: string;
  names?: Array<{ displayName?: string; givenName?: string; familyName?: string; metadata?: { primary?: boolean } }>;
  emailAddresses?: Array<{ value?: string; metadata?: { primary?: boolean } }>;
  phoneNumbers?: Array<{ value?: string; metadata?: { primary?: boolean } }>;
  photos?: Array<{ url?: string; default?: boolean; metadata?: { primary?: boolean } }>;
  birthdays?: Array<{
    date?: { year?: number; month?: number; day?: number };
    text?: string;
    metadata?: { primary?: boolean };
  }>;
  organizations?: Array<{ name?: string; title?: string; metadata?: { primary?: boolean } }>;
}

interface PeopleApiResponse {
  connections?: PeopleApiConnection[];
  nextPageToken?: string;
  error?: { code?: number; message?: string; status?: string };
}

// In-memory only: Google access tokens are never written to localStorage or sessionStorage.
let cachedAccessToken: string | null = null;
let cachedAccountEmail: string | null = null;

onAuthStateChanged(auth, (user) => {
  if (!user) {
    cachedAccessToken = null;
    cachedAccountEmail = null;
  }
});

export function getCachedContactsEmail(): string | null {
  return cachedAccessToken ? cachedAccountEmail : null;
}

export function hasActiveContactsSession(): boolean {
  return Boolean(cachedAccessToken);
}

export async function clearGoogleContactsSession(): Promise<void> {
  cachedAccessToken = null;
  cachedAccountEmail = null;
}

function pickPrimary<T extends { metadata?: { primary?: boolean } }>(
  items?: T[],
): T | undefined {
  if (!items || items.length === 0) return undefined;
  return items.find((item) => item.metadata?.primary) ?? items[0];
}

function formatMonthDay(month?: number, day?: number): string | null {
  if (!month || !day) return null;
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${mm}-${dd}`;
}

function formatBirthdayDisplay(date?: { year?: number; month?: number; day?: number }, text?: string): string | null {
  if (date?.month && date?.day) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthLabel = months[date.month - 1];
    if (monthLabel) {
      return date.year ? `${monthLabel} ${date.day}, ${date.year}` : `${monthLabel} ${date.day}`;
    }
  }
  return text?.trim() || null;
}

function mapPerson(person: PeopleApiConnection): GoogleContactEntry | null {
  const primaryName = pickPrimary(person.names);
  const primaryEmail = pickPrimary(person.emailAddresses);
  const primaryPhone = pickPrimary(person.phoneNumbers);
  const primaryPhoto = pickPrimary(person.photos);
  const primaryBirthday = pickPrimary(person.birthdays);
  const primaryOrg = pickPrimary(person.organizations);

  const builtName = [primaryName?.givenName, primaryName?.familyName].filter(Boolean).join(' ').trim();
  const displayName = primaryName?.displayName?.trim() || builtName;
  const email = primaryEmail?.value?.trim() || null;
  const phone = primaryPhone?.value?.trim() || null;
  const name = displayName || email || phone;

  if (!name) return null;

  const photoUrl =
    primaryPhoto?.url && !primaryPhoto.default ? primaryPhoto.url : null;

  return {
    resourceName: person.resourceName || `${name}-${email || phone || Math.random().toString(36).slice(2)}`,
    name,
    email,
    phone,
    photoUrl,
    birthday: formatMonthDay(primaryBirthday?.date?.month, primaryBirthday?.date?.day),
    birthdayDisplay: formatBirthdayDisplay(primaryBirthday?.date, primaryBirthday?.text),
    organization: primaryOrg?.name?.trim() || null,
  };
}

function friendlyAuthError(err: unknown): string {
  const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code?: unknown }).code) : '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'The Google permission window was closed before finishing. Click Continue with Google to try again.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google permission popup. Allow popups for this page and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet allowed for Google sign-in. Open the app from its authorized URL and try again.';
    case 'auth/user-mismatch':
      return 'Please select the same Google account you are signed in with, or enter a different email to switch accounts.';
    case 'auth/network-request-failed':
      return 'A network error interrupted Google sign-in. Check your connection and try again.';
    default:
      if (err instanceof Error && err.message) {
        return err.message;
      }
      return 'Could not connect to Google Contacts right now. Please try again.';
  }
}

async function fetchAllContacts(accessToken: string): Promise<GoogleContactEntry[]> {
  const results: GoogleContactEntry[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const params = new URLSearchParams({
      personFields: 'names,emailAddresses,phoneNumbers,photos,birthdays,organizations',
      pageSize: '1000',
      sortOrder: 'FIRST_NAME_ASCENDING',
    });
    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    const res = await fetch(`${PEOPLE_CONNECTIONS_URL}?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (res.status === 401) {
      cachedAccessToken = null;
      cachedAccountEmail = null;
      throw new Error('Your Google Contacts permission expired. Please reconnect to reload your contacts.');
    }

    if (res.status === 403) {
      cachedAccessToken = null;
      cachedAccountEmail = null;
      const body = (await res.json().catch(() => null)) as PeopleApiResponse | null;
      const detail = body?.error?.message;
      throw new Error(
        detail
          ? `Google Contacts access was denied: ${detail}`
          : 'Google Contacts permission was not granted. Please reconnect and check the Contacts permission box.',
      );
    }

    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as PeopleApiResponse | null;
      throw new Error(body?.error?.message || 'Unable to load your saved Google Contacts.');
    }

    const data = (await res.json()) as PeopleApiResponse;
    for (const person of data.connections ?? []) {
      const mapped = mapPerson(person);
      if (mapped) {
        results.push(mapped);
      }
    }

    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }

  return results;
}

export async function connectAndFetchGoogleContacts(
  emailHint?: string,
): Promise<GoogleContactsResult> {
  const provider = new GoogleAuthProvider();
  provider.addScope(CONTACTS_READONLY_SCOPE);

  const trimmedHint = emailHint?.trim();
  const currentUser = auth.currentUser;
  const isGoogleUser =
    currentUser?.providerData.some((p) => p.providerId === 'google.com') ?? false;
  const sameAccount =
    !trimmedHint ||
    (currentUser?.email?.toLowerCase() === trimmedHint.toLowerCase());

  const customParams: Record<string, string> = {
    prompt: 'consent',
  };
  if (trimmedHint) {
    customParams.login_hint = trimmedHint;
  } else if (isGoogleUser && currentUser?.email) {
    customParams.login_hint = currentUser.email;
  }
  provider.setCustomParameters(customParams);

  try {
    // Incremental authorization: keep the active Google user session intact when adding Contacts scope.
    const result =
      isGoogleUser && currentUser && sameAccount
        ? await reauthenticateWithPopup(currentUser, provider)
        : await signInWithPopup(auth, provider);

    const credential = GoogleAuthProvider.credentialFromResult(result);
    const accessToken = credential?.accessToken;

    if (!accessToken) {
      throw new Error('Google did not return permission to read your contacts. Please try again and allow Contacts access.');
    }

    const accountEmail = result.user.email || trimmedHint || null;
    cachedAccessToken = accessToken;
    cachedAccountEmail = accountEmail;

    const contacts = await fetchAllContacts(accessToken);
    return { email: accountEmail, contacts };
  } catch (err) {
    throw new Error(friendlyAuthError(err));
  }
}

export async function refreshGoogleContacts(): Promise<GoogleContactsResult> {
  if (!cachedAccessToken) {
    throw new Error('Please connect your Google account to refresh contacts.');
  }
  const contacts = await fetchAllContacts(cachedAccessToken);
  return { email: cachedAccountEmail, contacts };
}
