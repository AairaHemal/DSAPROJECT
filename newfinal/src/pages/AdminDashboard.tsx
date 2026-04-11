import { useEffect, useState } from "react";
import { getDocuments, changeStatus } from "@/lib/api";
import AppLayout from "@/components/AppLayout";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

const AdminDashboard = () => {
  const [documents, setDocuments] = useState<any[]>([]);

  // ✅ FETCH ALL DOCS
  const fetchDocs = async () => {
    try {
      const data = await getDocuments();
      const docsArray = Array.isArray(data) ? data : Object.values(data || {});

      const formatted = docsArray.map((doc: any) => ({
        ...doc,
        status: (doc.status || "Pending").toLowerCase(),
      }));

      setDocuments(formatted);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDocs();

    const interval = setInterval(fetchDocs, 3000); // 🔥 live refresh
    return () => clearInterval(interval);
  }, []);

  // ✅ APPROVE / REJECT
  const handleStatus = async (id: number, status: string) => {
    try {
      await changeStatus({ id, status });
      fetchDocs(); // refresh
    } catch (err) {
      console.error(err);
      alert("Failed to update status");
    }
  };

  // ✅ COUNTS
  const pending = documents.filter((d) => d.status === "pending").length;
  const approved = documents.filter((d) => d.status === "approved").length;
  const rejected = documents.filter((d) => d.status === "rejected").length;

  // ✅ PIE CHART DATA
  const pieData = [
    { name: "Approved", value: approved, color: "#10b981" },
    { name: "Rejected", value: rejected, color: "#ef4444" },
    { name: "Pending", value: pending, color: "#f59e0b" },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>

        {/* STATS */}
        <div className="grid grid-cols-3 gap-4">
          <Stat label="Pending" value={pending} />
          <Stat label="Approved" value={approved} />
          <Stat label="Rejected" value={rejected} />
        </div>

        {/* PIE CHART AND REQUESTS LIST - FLEX LAYOUT */}
        <div className="flex gap-6">
          {/* PIE CHART */}
          <Card className="flex-1">
            <CardHeader>
              <CardTitle>Request Status Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* LIST */}
          <Card className="flex-1">
            <CardHeader>
              <CardTitle>All Requests</CardTitle>
            </CardHeader>

            <CardContent className="max-h-96 overflow-y-auto">
              {documents.length === 0 ? (
                <p>No documents</p>
              ) : (
                documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex justify-between items-center p-3 border rounded mb-2"
                  >
                    <div>
                      <p className="font-medium">{doc.title}</p>
                      <p className="text-sm text-gray-500">
                        by {doc.uploaded_by}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <StatusBadge status={doc.status} />

                      {/* 🔥 BUTTONS - Only show for pending requests */}
                      {doc.status === "pending" && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleStatus(doc.id, "Approved")}
                          >
                            Approve
                          </Button>

                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleStatus(doc.id, "Rejected")}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};

const Stat = ({ label, value }: any) => (
  <Card>
    <CardContent className="p-4">
      <p className="text-xl font-bold">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </CardContent>
  </Card>
);

export default AdminDashboard;
