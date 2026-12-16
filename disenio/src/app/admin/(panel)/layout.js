import AdminShell from "@/components/admin/AdminShell";

export const metadata = { title: "Administración", robots: { index: false } };

export default function PanelLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
