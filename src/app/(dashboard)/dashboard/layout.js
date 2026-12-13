import LayoutWrapper from "@/components/dashboard/LayoutWrapper";
import { Auth } from "@/utils/Auth";

export const metadata = {
  title: "CMS Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }) {
  return (
    <>
      <Auth />
      <LayoutWrapper>{children}</LayoutWrapper>
    </>
  );
}
