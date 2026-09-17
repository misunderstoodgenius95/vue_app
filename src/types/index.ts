export type MemberStatus = 'active' | 'paused' | 'expired' | 'cancelled';
export type ClassStatus = 'scheduled' | 'cancelled' | 'completed';
export type BookingStatus = 'booked' | 'attended' | 'no-show' | 'cancelled';
export type UserRole = 'admin' | 'staff';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface LoginResponse {
  token: string;
  expiresIn: number;
  user: AuthUser;
}

export interface Plan {
  id: string;
  name: string;
  description?: string;
  priceCents: number;
  durationDays: number;
  classCredits: number;
  active: boolean;
  memberCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Trainer {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  specialties: string[];
  bio?: string;
  active: boolean;
  classCount?: number;
}

export interface Member {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  status: MemberStatus;
  planId?: string;
  plan: Plan | null;
  joinedAt: string;
  membershipStart?: string;
  membershipEnd?: string;
  notes?: string;
}

export interface MemberDetail extends Member {
  bookings: Booking[];
  checkins: CheckIn[];
  stats: {
    totalVisits: number;
    upcomingBookings: number;
  };
}

export interface GymClass {
  id: string;
  title: string;
  description?: string;
  category: string;
  trainerId: string;
  trainer: { id: string; fullName: string } | null;
  startsAt: string;
  endsAt: string;
  durationMinutes: number;
  capacity: number;
  room: string;
  status: ClassStatus;
  bookedCount: number;
  spotsLeft: number;
  isFull: boolean;
}

export interface RosterEntry extends Booking {
  member: {
    id: string;
    fullName: string;
    email: string;
    status: MemberStatus;
  } | null;
}

export interface GymClassDetail extends GymClass {
  roster: RosterEntry[];
}

export interface Booking {
  id: string;
  classId: string;
  memberId: string;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt?: string;
  attendedAt?: string;
  class?: { id: string; title: string; startsAt: string; room: string; status: ClassStatus } | null;
  member?: { id: string; fullName: string; email: string } | null;
}

export interface CheckIn {
  id: string;
  memberId: string;
  checkedInAt: string;
  source: string;
  member?: {
    id: string;
    fullName: string;
    email: string;
    status: MemberStatus;
  } | null;
}

export interface Overview {
  members: {
    total: number;
    active: number;
    paused: number;
    expired: number;
    joinedThisMonth: number;
  };
  checkins: {
    today: number;
    last7Days: number;
    trend: Array<{ date: string; count: number }>;
  };
  classes: {
    upcoming: number;
    occupancyRate: number;
    nextUp: Array<{
      id: string;
      title: string;
      startsAt: string;
      room: string;
      capacity: number;
      bookedCount: number;
    }>;
  };
  revenue: {
    monthlyRecurringCents: number;
    byPlan: Array<{ planId: string; name: string; memberCount: number }>;
  };
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: Record<string, string>;
  };
}
