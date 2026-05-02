import { useProfileContext } from '@/features/profiles/context/ProfileContext';

export function useProfile() {
  return useProfileContext();
}
