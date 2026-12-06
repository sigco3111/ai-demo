import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { Info, X } from "lucide-react";
import type { Command, SimulationState } from "../types";
import "./SystemIntroduction.css";

const advantages = [
  {
    title: "분산형 인접 배치",
    description: "장비를 여러 관할에 분산 배치하고, 가장 가까운 곳에서 첫 대응을 시작하며 현장 수요에 따라 증원합니다. 목표는 집결 경로를 줄이고 권역 커버리지를 높이는 것이며, 시연 시간을 실제 도착 약속으로 보지 않습니다.",
  },
  {
    title: "소형 전용 모듈",
    description: "급수, 증압, 양고 분사, 사다리, 정찰, 수송, 로봇, 에너지가 각자의 역할을 맡습니다. 모듈은 독립적으로 정비·교체할 수 있고 임무별로 조합해, 대형 장비 한 대가 모든 기능을 떠맡는 결합을 줄입니다.",
  },
  {
    title: "먼저 정찰, 다시 검토",
    description: "정찰 드론이 먼저 보이는 화세, 인원, 통행 조건을 관찰해 지상 부대에 단서를 제공합니다. 열화상은 의심 단서만 제공하며 사람의 검토가 필요합니다. 벽을 투시할 수 없고 현장 수색 판단을 대신할 수도 없습니다.",
  },
  {
    title: "수요 기반 협동 조달",
    description: "규칙과 예비계획에 따라 분단별 출동, 작업 연계, 증원을 조직해 장비가 같은 임무를 중심으로 협력하게 합니다. 현재는 설명 가능한 규칙 기반 시뮬레이션이며, 실전 검증을 거친 AI 최적 조달이 아닙니다.",
  },
  {
    title: "이동 증압과 순환 급수",
    description: "이동 증압차가 현장 급수 허브와 완충 수조를 제공하고, 여러 대의 급수 수송차가 교대로 보급하며 수원과 분사 단을 잇습니다. 완충 저장량은 보급 공백을 완화하지만, 지속 급수는 여전히 수원, 유량, 도로 조건에 달려 있습니다.",
  },
  {
    title: "호스 하나의 공중 협동",
    description: "연구안은 지지 드론 2대와 말단 분사 드론 1대가 급수 호스 하나를 공유하며 호스 지지와 말단 조준 임무를 나눕니다. 실제 적용에는 하중, 반작용력, 풍장, 배관 안정성, fail-safe 검증이 더 필요합니다.",
  },
  {
    title: "옥상 물자와 컨셉트 운반",
    description: "중량 드론이 옥상에 물자 4세트를 전달해 고립자에게 우선 지원을 제공합니다. 인원 운반은 독립적인 고위험 연구 컨셉트로 반드시 별도의 명시적 승인이 필요하며, 시연상의 바스켓 탑승과 지상 인계는 사다리 안전 이동 인원에 포함하지 않습니다.",
  },
  {
    title: "로봇의 고위험 구역 진입",
    description: "지상 수색 로봇과 파괴구조 도구 모듈이 선행 탐색, 환경 관찰, 보조 작업을 맡아 고온, 짙은 연기, 제한 공간에서 인원 노출을 줄이는 것이 목표입니다. 적용 범위는 여전히 센서, 통신, 통행 능력, 내구 조건의 제한을 받습니다.",
  },
  {
    title: "에너지와 후방 보장",
    description: "에너지 모듈이 장비에 충전과 배터리 교체를 제공하고, 물자·도구·급수 모듈이 연속 작업을 보장합니다. 독립 보급은 소모에 따른 교체를 조직하기 쉽지만, 항속 능력은 실제 부하와 임무 환경을 반영해 산정해야 합니다.",
  },
  {
    title: "수동 승인과 안전 잠금",
    description: "출동, 배관 연결, 생명 신호 검토, 구조는 사람의 결정을 유지하고, 장비 상태·보급·이벤트를 한곳에 모아 보여 줍니다. 고장과 배터리 부족은 시뮬레이션 잠금 또는 회수를 유발하며, 안내 시연의 승인 이벤트가 무인 구조를 의미하지는 않습니다.",
  },
];

interface PauseTicket {
  source: SimulationState;
  paused: SimulationState | null;
  mayResume: boolean;
}

export function SystemIntroduction({
  state,
  command,
}: {
  state: SimulationState;
  command: (command: Command) => void;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const dialogId = `system-introduction-${id}`;
  const titleId = `${dialogId}-title`;
  const summaryId = `${dialogId}-summary`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const pauseTicket = useRef<PauseTicket | null>(null);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current!;
    const trigger = triggerRef.current;
    dialog.showModal();
    titleRef.current?.focus();
    return () => {
      if (dialog.open) dialog.close();
      if (trigger?.isConnected) trigger.focus();
    };
  }, [open]);

  useEffect(() => {
    const ticket = pauseTicket.current;
    if (!open || !ticket?.mayResume) return;
    if (!ticket.paused && state === ticket.source) return;
    // The first pause may include queued ticks; later snapshots invalidate its ownership.
    if (!ticket.paused && !state.playing && !state.complete
      && state.time >= ticket.source.time && state.mode === ticket.source.mode) {
      ticket.paused = state;
    } else if (state !== ticket.paused) {
      ticket.mayResume = false;
    }
  }, [open, state]);

  const show = () => {
    if (pauseTicket.current) return;
    const mayResume = state.playing && !state.complete;
    pauseTicket.current = { source: state, paused: null, mayResume };
    setOpen(true);
    if (mayResume) command({ type: "toggle-play" });
  };

  const dismiss = () => {
    const ticket = pauseTicket.current;
    if (!ticket) return;
    pauseTicket.current = null;
    setOpen(false);
    if (ticket.mayResume && state === ticket.paused && !state.playing && !state.complete) {
      command({ type: "toggle-play" });
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
      return;
    }
    if (event.key !== "Tab") return;
    const stops = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [tabindex="0"]',
    ));
    const first = stops[0];
    const last = stops.at(-1);
    const active = document.activeElement as HTMLElement | null;
    const outsideStops = !active || !stops.includes(active);
    if (event.shiftKey && (active === first || outsideStops)) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && (active === last || outsideStops)) {
      event.preventDefault();
      first?.focus();
    }
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom) dismiss();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="system-introduction-trigger"
        title="시스템 소개"
        aria-haspopup="dialog"
        aria-controls={dialogId}
        aria-expanded={open}
        onClick={show}
      >
        <Info size={16} aria-hidden="true" />
        <span>시스템 소개</span>
      </button>
      {open && createPortal(
        <dialog
          ref={dialogRef}
          id={dialogId}
          className="system-introduction"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={summaryId}
          onKeyDown={handleKeyDown}
          onClick={handleBackdropClick}
          onCancel={event => { event.preventDefault(); dismiss(); }}
          onClose={dismiss}
        >
          <header className="system-introduction-heading">
            <div>
              <p>FIRELINK / 연합 대응 지휘</p>
              <h2 id={titleId} ref={titleRef} tabIndex={-1}>시스템 소개</h2>
            </div>
            <button
              type="button"
              className="system-introduction-close"
              aria-label="시스템 소개 닫기"
              title="시스템 소개 닫기"
              onClick={dismiss}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </header>
          <div className="system-introduction-body" role="region" aria-label="시스템 소개 본문" tabIndex={0}>
            <p id={summaryId} className="system-introduction-summary">
              <strong>모듈식 분산 스마트 소방 시스템</strong>분산 배치된 전용 차조, 드론, 지상 로봇을 하나의 협동 대응 네트워크로 연결하고,
              정찰, 급수, 소화, 구조, 보장을 수요에 따라 조합합니다. 설계 목표는 초기 대응을 더 유연하게 하고, 전문 역량의 연계를 더 명확하게 하며, 인원의 위험 노출을 낮추는 것입니다.
            </p>
            <ul className="system-introduction-advantages">
              {advantages.map(advantage => (
                <li key={advantage.title} className="system-introduction-advantage">
                  <h3>{advantage.title}</h3>
                  <p>{advantage.description}</p>
                </li>
              ))}
            </ul>
          </div>
          <section className="system-introduction-boundary" aria-labelledby={`${dialogId}-boundary`}>
            <h3 id={`${dialogId}-boundary`}>시연 범위</h3>
            <p>
              이 페이지는 프런트엔드 컨셉트 시뮬레이션으로, 실전 지휘 시스템이 아닙니다. 시간, 유량, 하중, 조달은 모두 예시이며,
              언급된 장점은 설계 목표일 뿐 공학적 검증이나 실제 구조 검증을 마쳤다는 뜻이 아닙니다. 공중 호스 협동과 인원 운반은 별도의 안전 평가, 시험, 승인이 필요합니다.
            </p>
          </section>
        </dialog>,
        document.body,
      )}
    </>
  );
}
