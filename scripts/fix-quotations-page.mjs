import fs from "fs";

const path = new URL("../src/app/(dashboard)/quotations/page.tsx", import.meta.url);

let s = fs.readFileSync(path, "utf8");
const anchor = "  const openExportModal = () => setIsExportOpen(true);\n\n";
const ret = "  return (";
const i0 = s.indexOf(anchor);
const i1 = s.indexOf(ret, i0);
if (i0 === -1 || i1 === -1) {
  console.error("anchors not found", i0, i1);
  process.exit(1);
}
s = s.slice(0, i0 + anchor.length) + s.slice(i1);
s = s.replaceAll("onClick={exportQuotePdf}", "onClick={openExportModal}");
if (!s.includes("<ExportQuotationsModal")) {
  s = s.replace(
    "      {/* Delete dialog */}",
    `      <ExportQuotationsModal
        open={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        quotations={quotations}
      />

      {/* Delete dialog */}`,
  );
}
fs.writeFileSync(path, s);
console.log("OK lines:", s.split("\n").length);
