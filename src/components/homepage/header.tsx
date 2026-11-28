
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Drawer } from "antd";
import {
  MenuOutlined,
  CloseOutlined,
} from "@ant-design/icons";

// `noActive`: the not-found page is prerendered once (dist/404.html) and served
// for many URLs such as /contests/old-slug, so no item may be marked active or
// the hydrated markup would differ from the prerendered markup.
const HeaderComponent: React.FC<{ noActive?: boolean }> = ({ noActive = false }) => {
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = [
    { label: "Home", to: "/" },
    { label: "Contests", to: "/contests" },
    { label: "Hackathons", to: "/hackathons" },
  ];
  // SEO-012 (2026-11-28): /bug-bounties has no listings, so it is no longer in
  // the primary navigation. It stays reachable from the footer and homepage.

  // Platform and event pages live under /contests and /hackathons.
  const isActivePath = (to: string) =>
    !noActive && (to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`));

  const handleNavigation = () => {
    setDrawerOpen(false);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <header className="fixed left-0 top-0 z-50 w-full border-b border-white/[0.06] bg-[#020202]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">

          {/* Logo */}
          <Link
            to="/"
            onClick={handleNavigation}
            className="-ml-1 flex min-h-11 items-center gap-2.5 rounded-lg px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
          >
            <img
              src="/white contest-hunt.png"
              alt="ContestHunt Logo"
              className="h-7 w-7 object-contain"
            />

            <span className="font-rubik text-xl font-semibold tracking-tight text-white">
              Contest
              <span className="text-purple-500">
                Hunt
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const isActive = isActivePath(item.to);

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={handleNavigation}
                  aria-current={pathname === item.to ? "page" : undefined}
                  className={`relative inline-flex min-h-11 items-center rounded-md px-3.5 font-rubik text-sm transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 ${
                    isActive
                      ? "font-medium text-white"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  {item.label}

                  {isActive && (
                    <span className="absolute inset-x-3.5 -bottom-[10px] h-px bg-purple-500" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Mobile Hamburger: 44px touch target, optically aligned to the gutter */}
          <button
            type="button"
            className="-mr-2.5 flex h-11 w-11 items-center justify-center rounded-lg text-white/80 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 md:hidden"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation"
            aria-expanded={drawerOpen}
          >
            <MenuOutlined style={{ fontSize: 20 }} />
          </button>
        </div>
      </header>

      {/* Dark Mobile Drawer */}
      <Drawer
        title={
          <span className="font-rubik text-xl font-semibold tracking-tight text-white">
            Contest
            <span className="text-purple-500">
              Hunt
            </span>
          </span>
        }
        placement="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width="min(320px, 85vw)"
        closable={false}
        extra={
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-white/70 transition-colors hover:text-white"
            aria-label="Close navigation"
          >
            <CloseOutlined style={{ fontSize: 18 }} />
          </button>
        }
        style={{
          backgroundColor: "#020202",
          color: "#ffffff",
        }}
        styles={{
          header: {
            backgroundColor: "#020202",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            padding: "10px 20px",
            minHeight: 64,
          },
          body: {
            backgroundColor: "#020202",
            padding: "12px 12px",
          },
          mask: {
            backgroundColor: "rgba(0, 0, 0, 0.7)",
          },
        }}
      >
        <nav aria-label="Main" className="flex flex-col">
          {navItems.map((item) => {
            const isActive = isActivePath(item.to);

            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={handleNavigation}
                aria-current={pathname === item.to ? "page" : undefined}
                className={`flex min-h-12 items-center rounded-lg px-3 font-rubik text-base transition-colors duration-200 ${
                  isActive
                    ? "font-medium text-white"
                    : "text-white/60 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mr-3 h-1.5 w-1.5 rounded-full ${
                    isActive ? "bg-purple-500" : "bg-transparent"
                  }`}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </Drawer>
    </>
  );
};

export default HeaderComponent;
