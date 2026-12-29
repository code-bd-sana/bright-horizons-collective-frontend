import { redirect } from 'next/navigation';

export default function AddResourceAttachmentsRedirectPage() {
  redirect('/dashboard/admin/parent-resources/add-resource');
}
