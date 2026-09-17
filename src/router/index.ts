import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '@/store/auth';

declare module 'vue-router' {
  interface RouteMeta {
    /** Heading shown in the header bar and appended to document.title. */
    title?: string;
    /** Routes reachable without a session. */
    public?: boolean;
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginPage.vue'),
    meta: { public: true, title: 'Sign in' },
  },
  {
    path: '/',
    name: 'dashboard',
    component: () => import('@/views/DashboardPage.vue'),
    meta: { title: 'Dashboard' },
  },
  {
    path: '/members',
    name: 'members',
    component: () => import('@/views/MembersPage.vue'),
    meta: { title: 'Members' },
  },
  {
    path: '/members/:id',
    name: 'member-detail',
    component: () => import('@/views/MemberDetailPage.vue'),
    props: true,
    meta: { title: 'Member' },
  },
  {
    path: '/classes',
    name: 'classes',
    component: () => import('@/views/ClassesPage.vue'),
    meta: { title: 'Classes' },
  },
  {
    path: '/classes/:id',
    name: 'class-detail',
    component: () => import('@/views/ClassDetailPage.vue'),
    props: true,
    meta: { title: 'Class' },
  },
  {
    path: '/check-in',
    name: 'check-in',
    component: () => import('@/views/CheckInPage.vue'),
    meta: { title: 'Check-in desk' },
  },
  {
    path: '/plans',
    name: 'plans',
    component: () => import('@/views/PlansPage.vue'),
    meta: { title: 'Membership plans' },
  },
  {
    path: '/trainers',
    name: 'trainers',
    component: () => import('@/views/TrainersPage.vue'),
    meta: { title: 'Trainers' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundPage.vue'),
    meta: { public: true, title: 'Not found' },
  },
];

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  const signedIn = await auth.restore();

  if (!to.meta.public && !signedIn) {
    return { name: 'login', query: to.fullPath === '/' ? {} : { redirect: to.fullPath } };
  }
  if (to.name === 'login' && signedIn) {
    return { name: 'dashboard' };
  }
  return true;
});

router.afterEach((to) => {
  const appTitle = import.meta.env.VITE_APP_TITLE || 'Ironwood Gym';
  document.title = to.meta.title ? `${to.meta.title} · ${appTitle}` : appTitle;
});

export default router;
