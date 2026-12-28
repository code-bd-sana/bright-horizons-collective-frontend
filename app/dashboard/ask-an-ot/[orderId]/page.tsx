import { UserAskAnOtDetailPage } from '@/components/dashboard/ask-an-ot/user-ask-an-ot-detail-page';

export default async function UserDashboardAskAnOtDetailRoute({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <UserAskAnOtDetailPage orderId={orderId} />;
}
