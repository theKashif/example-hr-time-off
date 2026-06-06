import "./globals.css";
import Providers from "@/app/providers";

export const metadata = {
  title: "ExampleHR Time-Off",
  description: "Optimistic time-off workflows with HCM reconciliation",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
