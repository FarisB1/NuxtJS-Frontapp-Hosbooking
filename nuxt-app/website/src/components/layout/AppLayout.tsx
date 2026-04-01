import { Outlet } from "react-router-dom";
import { AppHeader } from "./AppHeader";
import { AppFooter } from "./AppFooter";
import { useTheme } from "@/hooks";
import { DomainInitializer } from "@/components/common";
import { LoaderOverlay } from '@/components/ui';
import logo from '@/assets/hosbooking.png';

export function AppLayout() {
  const { theme } = useTheme();
  return (
      <DomainInitializer>
          {({ loading, validDomain }) => {
              if (loading) {
                  return <LoaderOverlay />;
              }
              if (!validDomain) {
                  return <div className="min-h-screen w-full flex flex-col md:max-w-[550px] mx-auto space-y-4 p-5 justify-center items-center">
                      <img src={logo} alt="HosBooking" className="select-none pointer-events-none max-w-[240px]" />
                      <h4 className="w-full text-center text-2xl font-extrabold">Angeforderte Seite nicht gefunden</h4>
                          <p className="w-full text-center">Wir können die Seite, die Sie suchen, nicht finden.
                          Kontaktieren Sie uns für Ihre Anfrage!</p>
                        <p className="w-full text-center">
                            Snowoffice GmbH <br />
                            Almer Strasse 34, <br />
                            5760 Saalfelden, Österreich</p>
                      <a href="tel:+43658221500" className="text-indigo-800">+43 65822 1500</a>
                      <a href="mailto:support@snowoffice.at" className="text-indigo-800">support@snowoffice.at</a>
                  </div>;
              }
              return (
                  <div
                      className={`min-h-dvh flex flex-col w-full transition-colors duration-300 ${theme}`}>
                      <AppHeader />
                      <div className="w-full md:max-w-7xl mx-auto px-0 md:px-8 flex-1 flex flex-col pt-5 pb-6 z-10 bg-surface-1">
                          <main className="flex-1">
                              <Outlet />
                          </main>
                      </div>
                      <AppFooter />
                  </div>
              );
          }}
      </DomainInitializer>
    // <div
    //   className={`min-h-dvh flex flex-col w-full transition-colors duration-300 ${theme}`}>
    //   {/*<DomainInitializer />*/}
    //   {/*<AppHeader />*/}
    //   {/*<div className="w-full max-w-7xl mx-auto px-4 md:px-8 flex-1 flex flex-col pt-5 pb-6 z-10 bg-surface-1">*/}
    //   {/*  <main className="flex-1">*/}
    //   {/*    <Outlet />*/}
    //   {/*  </main>*/}
    //   {/*</div>*/}
    //   {/*<AppFooter />*/}
    // </div>
  );
}
