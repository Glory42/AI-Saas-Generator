import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buttonClasses } from "@/components/ui/button-variants";
import { useAuth, useLogout } from "@/features/auth/hooks/useAuth";
import { docsUrl } from "@/lib/docs-url";

const DESKTOP_LINK =
  "px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";
const DESKTOP_ACTIVE = "bg-foreground text-background hover:bg-foreground hover:text-background";
const MOBILE_LINK =
  "flex items-center justify-between border-b border-border py-3 font-mono text-xs font-medium uppercase tracking-[0.14em] text-foreground";

export function AppNavbar() {
  const { user, isAdmin } = useAuth();
  const logout = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  const docsLink = (mobile = false) => (
    <a
      href={docsUrl("/")}
      target="_blank"
      rel="noreferrer"
      className={mobile ? MOBILE_LINK : DESKTOP_LINK}
      onClick={mobile ? closeMenu : undefined}
    >
      Docs <span aria-hidden>↗</span>
    </a>
  );

  return (
    <header className="sticky top-0 z-40 border-b-2 border-foreground bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-6">
          <Link
            to={user ? "/studio" : "/"}
            onClick={closeMenu}
            className="flex items-center gap-2.5"
            aria-label="Product Studio home"
          >
            <span className="flex h-8 w-8 items-center justify-center bg-foreground font-display text-xl leading-none font-semibold text-background">
              P
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-xl font-semibold tracking-tight">Product Studio</span>
              <span className="mt-1 hidden font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground sm:block">
                AI image desk
              </span>
            </span>
          </Link>

          {user ? (
            <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
              <Link to="/studio" className={DESKTOP_LINK} activeProps={{ className: DESKTOP_ACTIVE }}>
                Studio
              </Link>
              <Link to="/gallery" className={DESKTOP_LINK} activeProps={{ className: DESKTOP_ACTIVE }}>
                Gallery
              </Link>
              <Link to="/settings" className={DESKTOP_LINK} activeProps={{ className: DESKTOP_ACTIVE }}>
                Settings
              </Link>
              {isAdmin ? (
                <Link to="/admin" className={DESKTOP_LINK} activeProps={{ className: DESKTOP_ACTIVE }}>
                  Admin
                </Link>
              ) : null}
              {docsLink()}
            </nav>
          ) : null}
        </div>

        {user ? (
          <div className="hidden items-center gap-3 md:flex">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
              @{user.username}
            </span>
            <Button variant="outline" size="sm" onClick={() => logout.mutate()} loading={logout.isPending}>
              <LogOut className="h-3.5 w-3.5" aria-hidden /> Sign out
            </Button>
          </div>
        ) : (
          <div className="hidden items-center gap-2 md:flex">
            {docsLink()}
            <Link to="/login" className={buttonClasses("ghost", "sm")}>
              Sign in
            </Link>
            <Link to="/register" className={buttonClasses("primary", "sm")}>
              Get started
            </Link>
          </div>
        )}

        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center border border-foreground text-foreground md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {menuOpen ? (
        <div id="mobile-nav" className="border-t border-border bg-background px-4 pt-2 pb-5 md:hidden">
          <nav aria-label="Mobile">
            {user ? (
              <>
                <Link to="/studio" className={MOBILE_LINK} onClick={closeMenu}>
                  Studio <span aria-hidden>↗</span>
                </Link>
                <Link to="/gallery" className={MOBILE_LINK} onClick={closeMenu}>
                  Gallery <span aria-hidden>↗</span>
                </Link>
                <Link to="/settings" className={MOBILE_LINK} onClick={closeMenu}>
                  Settings <span aria-hidden>↗</span>
                </Link>
                {isAdmin ? (
                  <Link to="/admin" className={MOBILE_LINK} onClick={closeMenu}>
                    Admin <span aria-hidden>↗</span>
                  </Link>
                ) : null}
                {docsLink(true)}
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                    @{user.username}
                  </span>
                  <Button variant="outline" size="sm" onClick={() => logout.mutate()} loading={logout.isPending}>
                    <LogOut className="h-3.5 w-3.5" aria-hidden /> Sign out
                  </Button>
                </div>
              </>
            ) : (
              <>
                {docsLink(true)}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link to="/login" className={buttonClasses("outline", "sm")} onClick={closeMenu}>
                    Sign in
                  </Link>
                  <Link to="/register" className={buttonClasses("primary", "sm")} onClick={closeMenu}>
                    Get started
                  </Link>
                </div>
              </>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
