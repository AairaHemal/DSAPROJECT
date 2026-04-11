import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { getDocuments, uploadDocument, changeStatus } from "@/lib/api";
import AppLayout from "@/components/AppLayout";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Clock, CheckCircle2, XCircle } from "lucide-react";
import { format } from "date-fns";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

const Dashboard = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<any[]>([]);
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // ✅ FETCH DOCUMENTS
  const fetchDocs = async () => {
    try {
      const data = await getDocuments();

      const docsArray = Array.isArray(data) ? data : Object.values(data || {});

      const formatted = docsArray.map((doc: any) => ({
        ...doc,
        submittedByName: doc.uploaded_by || "Unknown",
        submittedAt: doc.created_at || new Date().toISOString(),
        status: (doc.status || "pending").toLowerCase(),
      }));

      setDocuments(formatted);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  // ✅ AUTO REFRESH
  useEffect(() => {
    fetchDocs();
    const interval = setInterval(fetchDocs, 3000);
    return () => clearInterval(interval);
  }, []);

  // ✅ UPLOAD
  const handleUpload = async () => {
    try {
      if (!title || !description) {
        alert("Fill all fields");
        return;
      }

      if (!user?.name) {
        alert("User not found");
        return;
      }

      await uploadDocument({
        title,
        description,
        filename: title + ".txt",
        author: user.name,
      });

      alert("Uploaded ✅");

      setTitle("");
      setDescription("");
      setOpen(false);

      fetchDocs();
    } catch (err) {
      console.error(err);
      alert("Upload failed ❌");
    }
  };

  // ✅ ROLE BASED FILTER
  const myDocs =
    user?.role === "admin"
      ? documents
      : documents.filter((d) => d.submittedByName === user?.name);

  // ✅ COUNTS
  const pending = myDocs.filter((d) => d.status === "pending").length;
  const approved = myDocs.filter((d) => d.status === "approved").length;
  const rejected = myDocs.filter((d) => d.status === "rejected").length;

  // ✅ PIE CHART DATA - Acceptance Rate
  const totalProcessed = approved + rejected;
  const acceptanceRate =
    totalProcessed > 0 ? Math.round((approved / totalProcessed) * 100) : 0;

  const clientPieData = [
    { name: "Approved", value: approved, color: "#10b981" },
    { name: "Rejected", value: rejected, color: "#ef4444" },
    { name: "Pending", value: pending, color: "#f59e0b" },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* HEADER */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">My Documents</h1>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" /> Submit
              </Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>Submit Document</DialogTitle>
              </DialogHeader>

              <div className="space-y-3">
                <Input
                  placeholder="Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <Textarea
                  placeholder="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <Button onClick={handleUpload}>Submit</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-3 gap-4">
          <Stat label="Pending" value={pending} icon={Clock} />
          <Stat label="Approved" value={approved} icon={CheckCircle2} />
          <Stat label="Rejected" value={rejected} icon={XCircle} />
        </div>

        {/* PIE CHART AND DOCUMENTS LIST - FLEX LAYOUT */}
        <div className="flex gap-6">
          {/* ACCEPTANCE RATE PIE CHART */}
          <Card className="flex-1">
            <CardHeader>
              <CardTitle>My Acceptance Rate: {acceptanceRate}%</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={clientPieData}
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
                    {clientPieData.map((entry, index) => (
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
              <CardTitle>Documents</CardTitle>
            </CardHeader>

            <CardContent className="max-h-96 overflow-y-auto">
              {myDocs.length === 0 ? (
                <p>No documents</p>
              ) : (
                myDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex justify-between items-center p-3 border rounded mb-2"
                  >
                    <div>
                      <p>{doc.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {doc.submittedAt
                          ? format(new Date(doc.submittedAt), "MMM d")
                          : "No date"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusBadge status={doc.status} />

                      {/* ✅ ADMIN BUTTONS */}
                      {user?.role === "admin" && doc.status === "pending" && (
                        <>
                          <Button
                            onClick={async () => {
                              await changeStatus({
                                id: doc.id,
                                status: "approved",
                              });
                              fetchDocs();
                            }}
                          >
                            Approve
                          </Button>

                          <Button
                            variant="destructive"
                            onClick={async () => {
                              await changeStatus({
                                id: doc.id,
                                status: "rejected",
                              });
                              fetchDocs();
                            }}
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

const Stat = ({ label, value, icon: Icon }: any) => (
  <Card>
    <CardContent className="flex gap-3 p-4">
      <Icon />
      <div>
        <p>{value}</p>
        <p className="text-xs">{label}</p>
      </div>
    </CardContent>
  </Card>
);

export default Dashboard;
