import { Redirect } from 'expo-router';
import { socialEnabled } from '@/src/features/social/scope';
import { ClubsScreen } from '../clubs';

export default function ClubsTab(){
  return socialEnabled ? <ClubsScreen embedded /> : <Redirect href="/" />;
}
