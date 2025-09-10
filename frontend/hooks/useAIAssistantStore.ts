import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { AIMessage } from '@/types';
import { supabase } from '@/lib/supabase';
import { useUserStore } from './useUserStore';


interface AIAssistantState {
  messages: AIMessage[];
  isLoading: boolean;
  addMessage: (message: Omit<AIMessage, 'id'>) => Promise<void>;
  fetchMessages: () => Promise<void>;
}

export const useAIAssistantStore = create<AIAssistantState>()(
  persist(
    (set, get) => ({
      messages: [],
      isLoading: false,

      addMessage: async (message) => {
        try {
          // Save message to Supabase
          // const user = (await supabase.auth.getUser()).data.user;
          // const { user } = useUserStore.getState();
          // console.log(user);
          // if (!user) throw new Error('User not authenticated');
          // const { data: savedMessage, error } = await supabase
          //   .from('ai_messages')
          //   .insert({
          //     user_id: user.id,
          //     ...message
          //   })
          //   .select()
          //   .single();

          // if (error) {
          //   console.error('Error saving message:', error);
          //   throw error;
          // }

          set((state) => ({
            messages: [...state.messages, { ...message, id: `temp-${Date.now()}-${Math.random()}` }],
          }));
        } catch (error) {
          console.error('Error adding message:', error);
          throw error;
        }
      },

      fetchMessages: async () => {
        try {
          console.log("sdfwef");
          const { user } = useUserStore.getState();
          console.log(user);
          // const user = (await supabase.auth.getUser()).data.user;
          if (!user) throw new Error('User not authenticated');
          const { data: messages, error } = await supabase
            .from('ai_messages')
            .select('*')
            .eq('user_id', user.id)
            .order('timestamp', { ascending: true });
          console.log("messages", messages  ,error);
          if (error) {
            console.error('Error fetching messages:', error);
            throw error;
          }

          set({ messages: messages || [] });
        } catch (error) {
          console.error('Error fetching messages:', error);
          throw error;
        }
      },
    }),
    {
      name: 'ai-assistant-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);