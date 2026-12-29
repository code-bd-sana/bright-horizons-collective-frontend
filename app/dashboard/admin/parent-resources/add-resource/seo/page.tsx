import { redirect } from 'next/navigation';

export default function AddResourceSeoRedirectPage() {
  redirect('/dashboard/admin/parent-resources/add-resource');
}
