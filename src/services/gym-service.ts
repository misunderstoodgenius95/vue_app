import { http } from './api-client';
import type {
  Booking,
  BookingStatus,
  CheckIn,
  GymClass,
  GymClassDetail,
  LoginResponse,
  Member,
  MemberDetail,
  MemberStatus,
  Overview,
  Paginated,
  Plan,
  Trainer,
  AuthUser,
} from '@/types';

export const authApi = {
  login: (email: string, password: string) =>
    http.post<LoginResponse>('/auth/login', { email, password }),
  me: () => http.get<AuthUser>('/auth/me'),
};

export interface MemberQuery {
  q?: string;
  status?: MemberStatus | '';
  planId?: string;
  page?: number;
  pageSize?: number;
}

export type MemberPayload = Partial<
  Pick<
    Member,
    | 'firstName'
    | 'lastName'
    | 'email'
    | 'phone'
    | 'status'
    | 'planId'
    | 'membershipStart'
    | 'membershipEnd'
    | 'notes'
  >
>;

export const membersApi = {
  list: (query: MemberQuery = {}) => http.get<Paginated<Member>>('/members', query),
  get: (id: string) => http.get<MemberDetail>(`/members/${id}`),
  create: (payload: MemberPayload) => http.post<Member>('/members', payload),
  update: (id: string, payload: MemberPayload) => http.patch<Member>(`/members/${id}`, payload),
  remove: (id: string) => http.delete<void>(`/members/${id}`),
};

export type PlanPayload = Partial<
  Pick<Plan, 'name' | 'description' | 'priceCents' | 'durationDays' | 'classCredits' | 'active'>
>;

export const plansApi = {
  list: (activeOnly = false) => http.get<Plan[]>('/plans', { activeOnly }),
  create: (payload: PlanPayload) => http.post<Plan>('/plans', payload),
  update: (id: string, payload: PlanPayload) => http.patch<Plan>(`/plans/${id}`, payload),
  remove: (id: string) => http.delete<void>(`/plans/${id}`),
};

export type TrainerPayload = Partial<
  Pick<Trainer, 'firstName' | 'lastName' | 'email' | 'phone' | 'specialties' | 'bio' | 'active'>
>;

export const trainersApi = {
  list: (activeOnly = false) => http.get<Trainer[]>('/trainers', { activeOnly }),
  create: (payload: TrainerPayload) => http.post<Trainer>('/trainers', payload),
  update: (id: string, payload: TrainerPayload) => http.patch<Trainer>(`/trainers/${id}`, payload),
  remove: (id: string) => http.delete<void>(`/trainers/${id}`),
};

export interface ClassQuery {
  from?: string;
  to?: string;
  trainerId?: string;
  category?: string;
  status?: string;
  upcoming?: boolean;
}

export type ClassPayload = Partial<
  Pick<
    GymClass,
    | 'title'
    | 'description'
    | 'category'
    | 'trainerId'
    | 'startsAt'
    | 'durationMinutes'
    | 'capacity'
    | 'room'
    | 'status'
  >
>;

export const classesApi = {
  list: (query: ClassQuery = {}) => http.get<GymClass[]>('/classes', query),
  get: (id: string) => http.get<GymClassDetail>(`/classes/${id}`),
  create: (payload: ClassPayload) => http.post<GymClass>('/classes', payload),
  update: (id: string, payload: ClassPayload) => http.patch<GymClass>(`/classes/${id}`, payload),
  remove: (id: string) => http.delete<void>(`/classes/${id}`),
};

export const bookingsApi = {
  list: (query: { classId?: string; memberId?: string; status?: string; upcoming?: boolean } = {}) =>
    http.get<Booking[]>('/bookings', query),
  create: (classId: string, memberId: string) =>
    http.post<Booking>('/bookings', { classId, memberId }),
  setStatus: (id: string, status: BookingStatus) => http.patch<Booking>(`/bookings/${id}`, { status }),
  cancel: (id: string) => http.delete<Booking>(`/bookings/${id}`),
};

export const checkinsApi = {
  list: (query: { memberId?: string; today?: boolean; limit?: number } = {}) =>
    http.get<CheckIn[]>('/checkins', query),
  create: (memberId: string, source = 'front-desk') =>
    http.post<CheckIn>('/checkins', { memberId, source }),
};

export const statsApi = {
  overview: () => http.get<Overview>('/stats/overview'),
};
