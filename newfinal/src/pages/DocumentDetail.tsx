import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getDocuments } from "@/lib/api";
import AppLayout from "@/components/AppLayout";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";

const DocumentDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [document, setDocument] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDocument = async () => {
      try {
        const data = await getDocuments();
        const docsArray = Array.isArray(data)
          ? data
          : Object.values(data || {});
        const found = docsArray.find(
          (doc: any) => String(doc.id) === String(id),
        );

        if (!found) {
          setError("Document not found.");
        } else {
          setDocument({
            ...found,
            status: (found.status || "Pending").toLowerCase(),
          });
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load document.");
      } finally {
        setLoading(false);
      }
    };

    fetchDocument();
  }, [id]);

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Document Detail</h1>
            <p className="text-sm text-muted-foreground">ID: {id}</p>
          </div>
          <Button variant="secondary" onClick={() => navigate(-1)}>
            Back
          </Button>
        </div>

        {loading ? (
          <div className="rounded-lg border bg-card p-6">
            Loading document...
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-300 bg-red-50 p-6 text-red-700">
            {error}
          </div>
        ) : document ? (
          <div className="space-y-4 rounded-lg border bg-card p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">{document.title}</h2>
                <p className="text-sm text-muted-foreground">
                  Uploaded by{" "}
                  {document.uploaded_by || document.author || "Unknown"}
                </p>
              </div>
              <StatusBadge status={document.status} />
            </div>

            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Description</p>
              <p className="rounded-lg border bg-background p-4 text-sm">
                {document.description ||
                  document.details ||
                  "No description available."}
              </p>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg border bg-background p-4">
                <p className="text-xs text-muted-foreground">Filename</p>
                <p>{document.filename || "-"}</p>
              </div>
              <div className="rounded-lg border bg-background p-4">
                <p className="text-xs text-muted-foreground">Submitted At</p>
                <p>{document.created_at || document.submitted_at || "-"}</p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AppLayout>
  );
};

export default DocumentDetail;
