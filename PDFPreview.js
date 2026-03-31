import React from "react";

function PDFPreview({ title = "PDF Preview" }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <p className="small-text">
        Placeholder preview area for statutory reports or uploaded financial PDFs.
      </p>
      <iframe className="pdf-preview" title="PDF Preview" src="data:application/pdf;base64," />
    </div>
  );
}

export default PDFPreview;
