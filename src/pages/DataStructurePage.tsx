import { Stack } from "@mui/material";
import { Navigate, useParams } from "react-router-dom";
import DataStructureDefinition from "../components/ds/DataStructureDefinition";
import InteractiveVisualizerTabs from "../components/ds/InteractiveVisualizerTabs";
import { getDataStructureById } from "../data/dataStructures";

export default function DataStructurePage() {
  const { id } = useParams<{ id: string }>();
  const meta = id ? getDataStructureById(id) : undefined;

  if (!meta) {
    return <Navigate to="/" replace />;
  }

  return (
    <Stack spacing={3}>
      <DataStructureDefinition meta={meta} />
      <InteractiveVisualizerTabs id={meta.id} />
    </Stack>
  );
}
