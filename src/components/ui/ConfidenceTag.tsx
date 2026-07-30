import { Badge } from "./Badge";

export function ConfidenceTag({ status }: { status: "verified" | "illustrative_estimate" }) {
  if (status === "verified") {
    return <Badge variant="jade">Verified Data</Badge>;
  }
  return (
    <Badge variant="burnt" dashed>
      Illustrative Estimate — Not Yet Verified
    </Badge>
  );
}
