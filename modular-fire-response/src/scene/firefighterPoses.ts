import type { SimulationState, Vec3 } from "../types";
import { AIRCRAFT_TIMING, cargoFlightTime, cargoMissionDuration } from "../simulation/aircraft";
import { GROUND_PERSON_POSITION } from "../spatial/layout";
import { CREW_POSTS, crewJourney, type CrewPost } from "../spatial/crew";
import type { FirefighterAction } from "./FirefighterModel";
import { actionAllowed } from "./helpers";
import { rooftopPersonPose } from "./RooftopResponse";

export type FirefighterPose = Pick<CrewPost, "id" | "title" | "role" | "unitId" | "carrierId" | "position"> & {
  heading: number; action: FirefighterAction; duty: string;
};

export function firefighterPoses(state: SimulationState, dogPositions: Vec3[] = []): FirefighterPose[] {
  const cargo = state.units.find(unit => unit.id === "C01");
  const person = rooftopPersonPose(cargo, 0);
  const flightTime = cargo ? cargoFlightTime(cargo) : 0;
  const deployed = (id: string) => state.units.some(unit => unit.id === id && actionAllowed(unit.status, unit.deployment));
  const cargoWorking = cargo && (cargo.airReturning || (deployed("C01") && flightTime < cargoMissionDuration(cargo)));
  const boardingAllowed = cargo?.status === "working" && cargo.battery > 8 && !cargo.airReturning
    && state.approvals.lift && state.flags.liftConcept && !state.flags.droneFault
    && state.life.confirmed && !state.life.rescued;

  return CREW_POSTS.flatMap<FirefighterPose>(post => {
    const carrier = state.units.find(unit => unit.id === post.carrierId);
    if (!carrier) return [];
    const journey = crewJourney(post, carrier);
    if (!journey.progress) return [];
    let action: FirefighterAction = "standby", duty = "현장 대기", target = post.target;
    switch (post.id) {
      case "commander":
        action = "radio";
        duty = "인간-로봇 협동";
        break;
      case "water-operator":
        if (deployed("M01") && state.water.connected) { action = "operate"; duty = "급수 감시"; }
        else duty = "인계 대기";
        break;
      case "dog-handler":
        if (deployed("D01") && state.phase >= 3 && dogPositions.length) {
          action = "operate"; duty = "로봇견 협동"; target = dogPositions[0];
        } else duty = "입구 경계";
        break;
      case "cargo-operator":
        if (cargoWorking) { action = "operate"; duty = cargo.airReturning ? "회수 감시" : "공중 작업 감시"; }
        else duty = "이착륙 구역 대기";
        break;
      case "rescue-observer":
        duty = "현장 관찰";
        if (person.phase === "boarding") {
          action = "radio"; duty = boardingAllowed ? "바스켓 탑승 관찰 연락" : "철수 관찰 연락"; target = person.position;
        } else if (cargoWorking || state.life.detected) {
          action = "radio";
          duty = cargo?.airReturning ? "회수 연락"
            : state.metrics.delivered >= 4 && flightTime >= AIRCRAFT_TIMING.cargo.delivery
              && flightTime < AIRCRAFT_TIMING.cargo.delivery + 4 ? "물자 도착 검토" : "옥상 통신 연락";
        }
        break;
      case "ground-receiver":
      case "ground-support":
        duty = "인원 도착 대기";
        if (person.phase === "safe") { duty = "인계 완료"; target = GROUND_PERSON_POSITION; }
        else if (person.phase === "handoff") { action = "receive"; duty = "인원 인계"; target = person.position; }
        else if (cargo?.airRescuePassenger && flightTime >= AIRCRAFT_TIMING.roofRescue.groundApproach) {
          action = "guide"; duty = "바스켓 하강 안내";
        }
        break;
    }
    if (journey.progress < 1) {
      action = "walk";
      duty = carrier.crewReturning ? "차량으로 복귀" : "하차 배치";
    } else if (carrier.crewReturning) {
      action = "standby"; duty = "탑승 대기";
    }
    if (state.complete) action = "standby";
    const { id, title, role, unitId, carrierId } = post;
    return [{ id, title, role, unitId, carrierId, position: journey.position, action, duty,
      heading: journey.progress < 1 ? journey.heading
        : Math.atan2(target[0] - post.position[0], target[2] - post.position[2]) }];
  });
}
