"use client";

import * as React from "react";
import { UploadCloud, Loader2 } from "lucide-react";

const FileUploadComponent: React.FC = () => {
  const [uploading, setUploading] = React.useState(false);

  const handleFileUploadButtonClick = () => {
    const el = document.createElement("input");

    el.setAttribute("type", "file");
    el.setAttribute("accept", "application/pdf");

    el.addEventListener("change", async () => {
      if (el.files && el.files.length > 0) {
        const file = el.files.item(0);

        if (file) {
          try {
            setUploading(true);

            const formData = new FormData();

            formData.append("pdf", file);

            await fetch("http://localhost:8000/upload/pdf", {
              method: "POST",
              body: formData,
            });

            alert("PDF uploaded successfully!");
          } catch (err) {
            console.error(err);
            alert("Upload failed");
          } finally {
            setUploading(false);
          }
        }
      }
    });

    el.click();
  };

  return (
    <button
      onClick={handleFileUploadButtonClick}
      className="w-full cursor-pointer rounded-2xl border border-slate-700 bg-slate-900 hover:bg-slate-800 transition-all p-8 flex flex-col items-center justify-center gap-4"
    >
      {uploading ? (
        <>
          <Loader2 className="animate-spin" size={40} />
          <p className="text-sm text-slate-300">Uploading PDF...</p>
        </>
      ) : (
        <>
          <UploadCloud size={42} />
          <div className="text-center">
            <h3 className="font-semibold text-lg">Upload PDF</h3>

            <p className="text-sm text-slate-400 mt-1">
              Click to upload your document
            </p>
          </div>
        </>
      )}
    </button>
  );
};

export default FileUploadComponent;
