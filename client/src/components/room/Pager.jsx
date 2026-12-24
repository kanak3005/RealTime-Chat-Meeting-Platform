//Purpose: Previous/Next buttons aur "Page X of Y". Sirf ek page ho to kuch nahi dikhata.
import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "../ui/Button.jsx";

export default function Pager({ page, pageCount, onPage }) {
  if (pageCount <= 1) return null;

  return (
    <nav aria-label="Participant pages" className="flex items-center justify-center gap-3">
      <Button
        variant="outline"
        size="sm"
        disabled={page === 0}
        onClick={() => onPage(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </Button>
      <span className="text-sm text-charcoal/70">
        Page {page + 1} of {pageCount}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= pageCount - 1}
        onClick={() => onPage(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </Button>
    </nav>
  );
}