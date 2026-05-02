import { ProfileTheme } from '@/shared/types/models';

export const avatarOptions = ['🦊', '🐻', '🐼', '🦁', '🐯', '🐰', '🐸', '🐬', '🦄', '🚀', '🌈', '⭐'];

export const profileThemes: ProfileTheme[] = [
  {
    id: 'sunrise',
    card: '#FFE3CF',
    accent: '#FF8B5C',
    background: '#FFF3EA',
    text: '#5F2D1F',
  },
  {
    id: 'lagoon',
    card: '#DDF7F3',
    accent: '#35B8A6',
    background: '#EFFCF9',
    text: '#134D46',
  },
  {
    id: 'meadow',
    card: '#E7F4DA',
    accent: '#7AA641',
    background: '#F5FBEF',
    text: '#31451A',
  },
  {
    id: 'sky',
    card: '#E3F0FF',
    accent: '#5B93F6',
    background: '#F1F7FF',
    text: '#1E3F75',
  },
];

export function getProfileTheme(profileId?: string) {
  if (!profileId) {
    return profileThemes[0];
  }

  const index = profileId
    .split('')
    .reduce((total, char) => total + char.charCodeAt(0), 0) % profileThemes.length;

  return profileThemes[index];
}
