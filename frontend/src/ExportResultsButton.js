import React from "react";
import { exportStoredResultsToExcel } from "./exportResults";

export default function ExportResultsButton({
  disabled,
  onExported,
  onEmpty,
  style,
}) {
  function handleClick() {
    const exported = exportStoredResultsToExcel();

    if (exported) {
      onExported?.();
      return;
    }

    onEmpty?.();
  }

  return (
    <button type="button" onClick={handleClick} disabled={disabled} style={style}>
      Exportar planilha
    </button>
  );
}
