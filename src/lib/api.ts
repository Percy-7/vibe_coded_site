import { authFetch } from './session';
import type {
  ActivityType,
  CheckinItem,
  ConnectionItem,
  DashboardPayload,
  DioramaObjectData,
  AccountInfo,
  GiftBoundsData,
  GiftItem,
  OccasionItem,
  PaddingLevel,
  ThemeMode,
  UserProfile,
} from '../shared/models';

async function readJson<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body?.error || 'Request failed. Please try again.');
  }
  return body as T;
}

export const api = {
  async register(input: {
    name: string;
    password: string;
    location?: string;
    gender?: string;
    age?: number | null;
    birthday?: string | null;
    bioNote?: string;
  }) {
    return readJson<{ token: string; profile: UserProfile }>(
      await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      }),
    );
  },
  async login(input: { name: string; password: string }) {
    return readJson<{ token: string; profile: UserProfile }>(
      await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      }),
    );
  },
  async googleLogin(accessToken: string) {
    return readJson<{ token: string; profile: UserProfile }>(
      await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken }),
      }),
    );
  },
  async logout() {
    await authFetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
  },
  async getProfile() {
    return readJson<{ profile: UserProfile }>(await authFetch('/api/profile'));
  },
  async updateProfile(patch: Partial<{
    displayName: string;
    bioNote: string;
    avatarHue: string;
    preferredTheme: ThemeMode;
    location: string;
    gender: string;
    age: number | null;
    birthday: string | null;
  }>) {
    return readJson<{ profile: UserProfile }>(
      await authFetch('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify(patch),
      }),
    );
  },
  async getDashboard() {
    return readJson<DashboardPayload>(await authFetch('/api/dashboard'));
  },
  async getOccasions() {
    return readJson<{ occasions: OccasionItem[] }>(await authFetch('/api/occasions'));
  },
  async getConnections() {
    return readJson<{ connections: ConnectionItem[] }>(await authFetch('/api/connections'));
  },
  async createConnection(input: {
    name: string;
    relationship: string;
    avatarColor: string;
    specialDate?: string | null;
    specialLabel?: string | null;
    checkinCadenceDays: number;
    notes: string;
    email?: string | null;
    phone?: string | null;
  }) {
    return readJson<{ connection: ConnectionItem }>(
      await authFetch('/api/connections', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    );
  },
  async updateConnection(
    id: number,
    input: Partial<{
      name: string;
      relationship: string;
      avatarColor: string;
      specialDate: string | null;
      specialLabel: string | null;
      checkinCadenceDays: number;
      notes: string;
      email: string | null;
      phone: string | null;
    }>,
  ) {
    return readJson<{ connection: ConnectionItem }>(
      await authFetch(`/api/connections/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      }),
    );
  },
  async deleteConnection(id: number) {
    return readJson<{ ok: boolean }>(
      await authFetch(`/api/connections/${id}`, { method: 'DELETE' }),
    );
  },
  async getConnectionHistory(id: number) {
    return readJson<{ checkins: CheckinItem[] }>(
      await authFetch(`/api/connections/${id}/history`),
    );
  },
  async logCheckin(input: {
    connectionId: number;
    activityType: ActivityType;
    note: string;
    attachment?: {
      fileName: string;
      fileSize: number;
      mimeType: string;
    };
  }) {
    return readJson<{ checkin: CheckinItem; profile: UserProfile; feedback: string }>(
      await authFetch('/api/checkins', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    );
  },
  async snoozeReminder(connectionId: number, days = 3) {
    return readJson<{ ok: boolean; snoozedUntil: string }>(
      await authFetch(`/api/reminders/${connectionId}/snooze`, {
        method: 'POST',
        body: JSON.stringify({ days }),
      }),
    );
  },
  async getGifts() {
    return readJson<{ gifts: GiftItem[] }>(await authFetch('/api/gifts'));
  },
  async getReceivedGifts() {
    return readJson<{ gifts: GiftItem[] }>(await authFetch('/api/gifts/received'));
  },
  async sendGift(
    id: number,
    target: { connectionId?: number; recipientEmail?: string; recipientUsername?: string },
  ) {
    return readJson<{ gift: { status: string } }>(
      await authFetch(`/api/gifts/${id}/send`, { method: 'POST', body: JSON.stringify(target) }),
    );
  },
  async openReceivedGift(id: number) {
    return readJson<unknown>(await authFetch(`/api/gifts/${id}/open`, { method: 'POST' }));
  },
  async getAccount() {
    return readJson<AccountInfo>(await authFetch('/api/account'));
  },
  async setUsername(username: string) {
    return readJson<AccountInfo>(
      await authFetch('/api/account/username', { method: 'PUT', body: JSON.stringify({ username }) }),
    );
  },
  async addIdentity(type: 'email' | 'phone', value: string) {
    return readJson<AccountInfo>(
      await authFetch('/api/account/identities', { method: 'POST', body: JSON.stringify({ type, value }) }),
    );
  },
  async removeIdentity(id: number) {
    return readJson<AccountInfo>(await authFetch(`/api/account/identities/${id}`, { method: 'DELETE' }));
  },
  async linkGoogle(accessToken: string) {
    return readJson<AccountInfo>(
      await authFetch('/api/account/link-google', { method: 'POST', body: JSON.stringify({ accessToken }) }),
    );
  },
  async getGift(id: number) {
    return readJson<{ gift: GiftItem }>(await authFetch(`/api/gifts/${id}`));
  },
  async createGift(input: {
    connectionId: number | null;
    occasionId: number | null;
    title: string;
    message: string;
    wrappingColor: string;
    ribbonColor: string;
    paddingLevel: PaddingLevel;
    sceneJson: DioramaObjectData[];
    boundsJson: GiftBoundsData | null;
    status: 'draft' | 'wrapped' | 'unwrapped_preview';
  }) {
    return readJson<{ gift: GiftItem; rewardFeedback: string | null }>(
      await authFetch('/api/gifts', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    );
  },
  async updateGift(
    id: number,
    input: Partial<{
      connectionId: number | null;
      occasionId: number | null;
      title: string;
      message: string;
      wrappingColor: string;
      ribbonColor: string;
      paddingLevel: PaddingLevel;
      sceneJson: DioramaObjectData[];
      boundsJson: GiftBoundsData | null;
      status: 'draft' | 'wrapped' | 'unwrapped_preview';
    }>,
  ) {
    return readJson<{ gift: GiftItem }>(
      await authFetch(`/api/gifts/${id}`, {
        method: 'PUT',
        body: JSON.stringify(input),
      }),
    );
  },
  async deleteGift(id: number) {
    return readJson<{ ok: boolean }>(
      await authFetch(`/api/gifts/${id}`, { method: 'DELETE' }),
    );
  },
};
