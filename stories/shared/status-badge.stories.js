import { StatusBadge } from "../../components/shared/status-badge";

const meta = {
  title: "Shared/StatusBadge",
  component: StatusBadge,
};

export default meta;

export const Fresh = {
  args: {
    tone: "fresh",
    children: "Fresh",
  },
};

export const Pending = {
  args: {
    tone: "pending",
    children: "Pending sync",
  },
};

export const Conflicted = {
  args: {
    tone: "conflicted",
    children: "Conflict detected",
  },
};
