import { Navigate, useParams } from "react-router-dom";
import DataStructureDefinition from "../components/ds/DataStructureDefinition";
import { getDataStructureById } from "../data/dataStructures";

export default function DataStructurePage() {
  const { id } = useParams<{ id: string }>();
  const meta = id ? getDataStructureById(id) : undefined;

  if (!meta) {
    return <Navigate to="/" replace />;
  }

  return <DataStructureDefinition meta={meta} />;
}
