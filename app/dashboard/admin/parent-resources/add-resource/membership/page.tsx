import { redirect } from 'next/navigation';

export default function AddResourceMembershipRedirectPage() {
  redirect('/dashboard/admin/parent-resources/add-resource');
}
