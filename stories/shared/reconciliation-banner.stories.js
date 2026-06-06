import { ReconciliationBanner } from "../../components/shared/reconciliation-banner";

const meta = {
  title: "Shared/ReconciliationBanner",
  component: ReconciliationBanner,
};

export default meta;

export const Info = {
  args: {
    tone: "info",
    title: "Pending verification",
    message: "The UI updated immediately and is now checking HCM.",
    badge: "Optimistic",
  },
};

export const Warning = {
  args: {
    tone: "warning",
    title: "Mismatch after recheck",
    message: "The authoritative balance differs from the optimistic projection.",
    badge: "Review",
  },
};
