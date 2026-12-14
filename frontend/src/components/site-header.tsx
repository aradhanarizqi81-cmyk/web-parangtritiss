import SiteHeaderNav from "@/components/site-header-nav";
import type { Role } from "@/lib/api/types";
import { getCurrentUser } from "@/lib/auth/guard";
import { roleLabel } from "@/lib/auth/roles";

/* Empat tautan navigasi beranda mengikuti referensi: Home, About, Discover, Places. */
const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#discover", label: "Discover" },
  { href: "/#places", label: "Places" },
];

/**
 * Menu akun mengikuti peran. Petugas loket dan petugas gerbang tidak memakai
 * profil di navbar operasional; pintu keluarnya tetap tersedia.
 */
function accountLinksFor(role: Role): Array<{ href: string; label: string }> {
  switch (role) {
    case "admin":
      return [
        { href: "/admin", label: "Dasbor" },
        { href: "/profile", label: "Profil" },
      ];
    case "cashier":
      return [{ href: "/counter", label: "Loket" }];
    case "gate_staff":
      return [{ href: "/gate", label: "Gerbang" }];
    default:
      return [
        { href: "/booking", label: "Booking" },
        { href: "/profile", label: "Profil" },
      ];
  }
}

/**
 * Header publik. Pemilihan chrome (disembunyikan di halaman auth/portal) dan
 * tone navbar dihitung di SiteHeaderNav dari usePathname(), sehingga server
 * tidak bergantung pada header `x-pathname` dan navigasi tidak sempat
 * menampilkan tone yang salah.
 */
export default async function SiteHeader() {
  const user = await getCurrentUser();
  const accountLinks = user ? accountLinksFor(user.role) : [];
  const links = [...publicLinks, ...accountLinks];
  const navUser = user ? { name: user.name, role: roleLabel(user.role) } : null;

  return (
    <SiteHeaderNav
      links={links}
      accountLinks={accountLinks}
      user={navUser}
      actions={
        user
          ? []
          : [
              { href: "/login", label: "Masuk" },
              { href: "/register", label: "Daftar kunjungan" },
            ]
      }
    />
  );
}
