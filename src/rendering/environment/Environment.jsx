import RunningTrack from "./RunningTrack";
import ParkScenery from "./ParkScenery";
import EnvironmentLighting from "./EnvironmentLighting";

export default function Environment({ engine }) {
  return (
    <>
      <EnvironmentLighting />
      <RunningTrack engine={engine} />
      <ParkScenery engine={engine} />
    </>
  );
}
