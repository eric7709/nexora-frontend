import type { Metadata } from 'next';
import InsightsScreen from '@/screens/admin/insights/InsightsScreen';

export const metadata: Metadata = { title: 'Insights | Nexora' };

export default function InsightsPage() {
  return <InsightsScreen />;
}
