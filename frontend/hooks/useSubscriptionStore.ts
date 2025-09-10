import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Subscription } from '@/types';

interface SubscriptionState {
  subscription: Subscription | null;
  isLoading: boolean;
  isPremium: boolean;
  setSubscription: (subscription: Subscription) => void;
  cancelSubscription: () => void;
  toggleAutoRenew: () => void;
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      subscription: null,
      isLoading: false,
      isPremium: false,
      
      setSubscription: (subscription) => set({ 
        subscription, 
        isPremium: subscription.status === 'active' 
      }),
      
      cancelSubscription: () => {
        const currentSubscription = get().subscription;
        if (!currentSubscription) return;
        
        set({
          subscription: {
            ...currentSubscription,
            status: 'canceled',
            autoRenew: false,
          },
          isPremium: false,
        });
      },
      
      toggleAutoRenew: () => {
        const currentSubscription = get().subscription;
        if (!currentSubscription) return;
        
        set({
          subscription: {
            ...currentSubscription,
            autoRenew: !currentSubscription.autoRenew,
          },
        });
      },
    }),
    {
      name: 'subscription-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);