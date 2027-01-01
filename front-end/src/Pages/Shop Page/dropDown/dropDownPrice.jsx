import { useState } from "react";
import { price } from "./dropData";
import "./dropDown.css";

export default function DropdownPrice({ sort, setSort }) {
  const [open, setOpen] = useState(false);
  const choose = price.find((p) => p.type === sort)?.name;

  return (
    <div className="dropdown-container">
      <div className="dropdown-header" onClick={() => setOpen((prev) => !prev)}>
        {choose}
      </div>

      {open && (
        <div className="dropdown-options">
          {price.map((e) => (
            <div
              key={e.id}
              className="dropdown-option"
              onClick={() => {
                setSort(e.type);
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
