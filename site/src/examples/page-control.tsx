import { PageControl } from "liquent";
import { useState } from "react";

export default function Example() {
  const [page, setPage] = useState(1);
  return <PageControl aria-label="Photos" count={5} value={page} onValueChange={setPage} />;
}
