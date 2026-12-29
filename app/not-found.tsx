import type { Metadata } from "next";
import StudioButton from "@/components/buttons/StudioButton";
import NumberDrawing from "@/components/layout/status/NumberDrawing";
import StatusPage from "@/components/layout/status/StatusPage";

export const metadata: Metadata = {
  title: "Stránka nenalezena",
  description: "Stránka se přesunula, nebo je v adrese překlep.",
  alternates: { canonical: null },
};
const NotFoundPage = () => (
  <StatusPage title="Tady nic není" lead="Stránka se přesunula, nebo je v adrese překlep." drawing={<NumberDrawing digits/>}>
    <StudioButton href="/">Na úvodní stránku</StudioButton>
    <StudioButton href="/projekty" variant="line">
      Projekty
    </StudioButton>
  </StatusPage>
);
export default NotFoundPage;