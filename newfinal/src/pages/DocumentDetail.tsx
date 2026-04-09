import { useEffect, useState } from "react";
import { getDocuments, changeStatus } from "@/lib/api";
import AppLayout from "@/components/AppLayout";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";

const AdminDashboard = () => {
  const [documents, setDocuments] = useState<any[]>([]);

  useEffect(() => {
    fetchDocs();
  }, []);

  const fetchDocs = async () => {
    const data = await getDocuments();

    const formatted = data.map((doc: any) => ({
      ...doc,
      status: doc.status.toLowerCase(),
    }));

    setDocuments(formatted);
  };

  const handleReview = async (id: number, status: string) => {
    await changeStatus(id, status);
    fetchDocs();
  };

  const pending = documents.filter(d => d.status === "pending");

  return (
    <AppLayout>
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>

      {pending.map(doc => (
        <div key={doc.id} className="flex justify-between border p-3 mb-2">
          <p>{doc.title}</p>

          <div className="flex gap-2">
            <StatusBadge status={doc.status} />

            <Button onClick={() => handleReview(doc.id, "Approved")}>
              Approve
            </Button>

            <Button variant="destructive" onClick={() => handleReview(doc.id, "Rejected")}>
              Reject
            </Button>
          </div>
        </div>
      ))}
    </AppLayout>
  );
};

export default AdminDashboard;