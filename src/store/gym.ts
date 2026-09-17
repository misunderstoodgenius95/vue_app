import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { plansApi, trainersApi } from '@/services/gym-service';
import type { Plan, Trainer } from '@/types';

/**
 * Plans and trainers change rarely but are needed by most forms, so they are
 * cached here and refreshed on demand.
 */
export const useGymStore = defineStore('gym', () => {
  const plans = ref<Plan[]>([]);
  const trainers = ref<Trainer[]>([]);
  const loaded = ref(false);
  const loading = ref(false);

  const activePlans = computed(() => plans.value.filter((plan) => plan.active));
  const activeTrainers = computed(() => trainers.value.filter((trainer) => trainer.active));

  const planById = computed(
    () => (id?: string | null) => plans.value.find((plan) => plan.id === id) ?? null,
  );

  const load = async (force = false): Promise<void> => {
    if (loaded.value && !force) return;
    loading.value = true;
    try {
      const [loadedPlans, loadedTrainers] = await Promise.all([
        plansApi.list(),
        trainersApi.list(),
      ]);
      plans.value = loadedPlans;
      trainers.value = loadedTrainers;
      loaded.value = true;
    } finally {
      loading.value = false;
    }
  };

  const refreshPlans = async () => {
    plans.value = await plansApi.list();
  };

  const refreshTrainers = async () => {
    trainers.value = await trainersApi.list();
  };

  return {
    plans,
    trainers,
    loaded,
    loading,
    activePlans,
    activeTrainers,
    planById,
    load,
    refreshPlans,
    refreshTrainers,
  };
});

export default useGymStore;
