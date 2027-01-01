import { useState } from "react";
import "./dropDown.css";

export default function DropdownCategory({ categories, select, setSelect }) {
  const [open, setOpen] = useState(false);
  const options = [{ slug: "all", name: "All Categories" }, ...categories];

  return (
    <div className="dropdown-container">
      <div className="dropdown-header" onClick={() => setOpen((prev) => !prev)}>
        {options.find((o) => o.slug === select)?.name ?? "All Categories"}
      </div>

      {open && (
        <div className="dropdown-options">
          {options.map((e) => (
            <div
              key={e.slug}
              className="dropdown-option"
              onClick={() => {
                setSelect(e.slug);
                setOpen(false);
              }}>
              {e.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
