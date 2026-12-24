/** "Daughter of Smt. Anita & Shri Rajesh Sharma" lines for one side: the Couple step and the card editor. */
export default function FamilyRows({ label, rows, onChange }) {
  const set = (i, key, value) => onChange(rows.map((r, j) => (j === i ? { ...r, [key]: value } : r)));
  return (
    <fieldset className="st-family">
      <legend>{label}</legend>
      {rows.map((r, i) => (
        <div key={i} className="st-row">
          <input placeholder="Daughter of / Grandson of" value={r.relation} onChange={(e) => set(i, "relation", e.target.value)} />
          <input placeholder="Smt. Anita & Shri Rajesh Sharma" value={r.name} onChange={(e) => set(i, "name", e.target.value)} />
          <button type="button" className="st-icon" onClick={() => onChange(rows.filter((_, j) => j !== i))} aria-label="Remove">×</button>
        </div>
      ))}
      <button type="button" className="st-link" onClick={() => onChange([...rows, { relation: "", name: "" }])}>+ Add a family line</button>
    </fieldset>
  );
}
