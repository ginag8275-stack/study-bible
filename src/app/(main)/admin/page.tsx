import type { Metadata } from 'next';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export const metadata: Metadata = {
  title: 'Admin Dashboard — Super Saint Study Bible',
  description: 'Manage users, translations, AI configuration, and monitor system health for Super Saint Study Bible.',
};

export default function AdminPage() {
  return <AdminDashboard />;
}
