import { Mail, Phone } from "lucide-react";

export default function NotFoundStandalone() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="max-w-xl mx-auto text-center px-6 py-12">
        {/* Logo po želji – ili izbaci ovu liniju */}
        {/* <img src="/logo.png" alt="Logo" className="mx-auto mb-6 w-20 opacity-70" /> */}

        <h1 className="text-2xl font-bold tracking-tight mb-2">
          Angeforderte Seite nicht gefunden
        </h1>
        <p className="text-muted-foreground mb-6">
          Wir können die Seite, die Sie suchen, nicht finden. <br />
          Kontaktieren Sie uns für Ihre Anfrage!
        </p>

        <hr className="my-6" />

        <div className="space-y-1">
          <div className="font-semibold">Snowoffice GmbH</div>
          <div>Brucker Bundesstrasse 98,</div>
          <div>5700 Zell am See, Austria</div>
          <div className="mt-4">
            <div className="flex items-center justify-center gap-2">
              <Phone className="h-4 w-4" />
              <a href="tel:+436645112348" className="underline underline-offset-4">
                +43 (0) 664 5112348
              </a>
            </div>
            <div className="flex items-center justify-center gap-2 mt-2">
              <Mail className="h-4 w-4" />
              <a href="mailto:office@snowoffice.at" className="underline underline-offset-4">
                office@snowoffice.at
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
