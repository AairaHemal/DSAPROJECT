import { Badge } from "@/components/ui/badge";

const statusStyles: Record<string, string> = {
  Pending: "bg-warning/15 text-warning border-warning/30",
  Approved: "bg-success/15 text-success border-success/30",
  Rejected: "bg-destructive/15 text-destructive border-destructive/30",
};

const StatusBadge = ({ status }: { status: string }) => (
  <Badge variant="outline" className={statusStyles[status] || ""}>
    {status}
  </Badge>
);

export default StatusBadge;
