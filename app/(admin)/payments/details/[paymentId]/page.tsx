import PaymentDetailsScreen from '@/screens/admin/payments/PaymentDetailsScreen';

export const metadata = { title: 'Payment details | Nexora' };

export default async function Page({ params }: { params: Promise<{ paymentId: string }> }) {
  return <PaymentDetailsScreen id={(await params).paymentId} />;
}
