import { AskAnOtDetailPage } from '@/components/dashboard/admin/ask-an-ot/ask-an-ot-detail-page';

export default async function AdminAskAnOtOrderDetailRoute({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <AskAnOtDetailPage orderId={orderId} />;
}
