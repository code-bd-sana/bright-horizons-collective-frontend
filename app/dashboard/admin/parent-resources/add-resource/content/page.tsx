import { redirect } from 'next/navigation';

export default function AddResourceContentRedirectPage() {
  redirect('/dashboard/admin/parent-resources/add-resource');
}
