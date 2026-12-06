import { useEffect } from 'react';
import { PlaneTakeoff, PlaneLanding, Play, Pause, RotateCcw, Undo2, Wind } from 'lucide-react';
import { FLIGHT_DURATION, sampleFlight } from '../scene/flight';

export function FlightControls({ flight, setFlight }) {
  useEffect(() => {
    if (!flight || flight.paused || flight.progress >= 1) return;
    let frame,
      previous = performance.now();
    function tick(now) {
      const delta = Math.max(0, Math.min((now - previous) / 1000, 0.1));
      previous = now;
      setFlight((value) =>
        value && !value.paused
          ? {
              ...value,
              progress: Math.min(1, value.progress + delta / FLIGHT_DURATION),
            }
          : value,
      );
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [Boolean(flight), flight?.paused, flight?.progress >= 1, setFlight]);
  const sample = flight && sampleFlight(flight.kind, flight.progress);
  const stages =
    flight?.kind === 'landing'
      ? [
          ['접근', 0],
          ['바퀴 내리기', 0.15],
          ['플레어', 0.5],
          ['착지', 0.62],
          ['감속', 0.75],
        ]
      : [
          ['활주', 0],
          ['로테이션', 0.25],
          ['이륙', 0.38],
          ['바퀴 접기', 0.52],
          ['상승', 0.72],
        ];
  const stageIndex = stages.findLastIndex(([, start]) => (flight?.progress ?? 0) >= start);
  return (
    <div className={`flight-controls ${flight ? 'running' : ''}`}>
      <div className="flight-actions">
        <button
          className={flight?.kind === 'takeoff' ? 'active' : ''}
          onClick={() =>
            setFlight({
              kind: 'takeoff',
              progress: 0,
              paused: false,
              airflow: flight?.airflow ?? true,
            })
          }
        >
          <PlaneTakeoff size={16} />
          이륙
        </button>
        <button
          className={flight?.kind === 'landing' ? 'active' : ''}
          onClick={() =>
            setFlight({
              kind: 'landing',
              progress: 0,
              paused: false,
              airflow: flight?.airflow ?? true,
            })
          }
        >
          <PlaneLanding size={16} />
          착륙
        </button>
        {flight && (
          <button
            className={`airflow-toggle ${flight.airflow !== false ? 'active' : ''}`}
            title="기류 효과"
            aria-label="기류 효과"
            aria-pressed={flight.airflow !== false}
            onClick={() => setFlight({ ...flight, airflow: flight.airflow === false })}
          >
            <Wind size={16} />
          </button>
        )}
        {flight && (
          <button title="구조 뷰로 돌아가기" aria-label="구조 뷰로 돌아가기" onClick={() => setFlight(null)}>
            <Undo2 size={16} />
          </button>
        )}
        <span>
          {flight
            ? flight.progress >= 1
              ? '시퀀스 완료'
              : flight.paused
                ? '일시 정지됨'
                : '시연 중'
            : 'FLIGHT SEQUENCE'}
        </span>
      </div>
      {flight && (
        <>
          <div className="flight-telemetry">
            <div>
              <small>속도 / KT</small>
              <strong>{Math.round(sample.speed).toString().padStart(3, '0')}</strong>
            </div>
            <div>
              <small>지상 고도 / M</small>
              <strong>
                {Math.round(sample.altitude * 2)
                  .toString()
                  .padStart(3, '0')}
              </strong>
            </div>
            <div>
              <small>피치 / DEG</small>
              <strong>
                {((sample.pitch * 180) / Math.PI).toFixed(1)}
                <em>°</em>
              </strong>
            </div>
            <div className="flight-gear">
              <small>착륙장치</small>
              <strong>
                {sample.gear > 0.99 ? '내려짐' : sample.gear < 0.01 ? '접힘' : '작동 중'}
              </strong>
            </div>
          </div>
          <div className="flight-stages" aria-label="비행 단계">
            {stages.map(([label, start], index) => (
              <button
                key={label}
                className={index === stageIndex ? 'current' : index < stageIndex ? 'complete' : ''}
                aria-current={index === stageIndex ? 'step' : undefined}
                onClick={() => setFlight({ ...flight, progress: start, paused: true })}
              >
                <i />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <div className="flight-transport">
            <button
              aria-label={flight.paused || flight.progress >= 1 ? '비행 애니메이션 재생' : '비행 애니메이션 일시 정지'}
              title={flight.paused ? '재생' : '일시 정지'}
              onClick={() =>
                setFlight({
                  ...flight,
                  progress: flight.progress >= 1 ? 0 : flight.progress,
                  paused: flight.progress >= 1 ? false : !flight.paused,
                })
              }
            >
              {flight.paused || flight.progress >= 1 ? <Play size={16} /> : <Pause size={16} />}
            </button>
            <input
              aria-label="비행 진행"
              type="range"
              min="0"
              max="1000"
              value={Math.round(flight.progress * 1000)}
              onChange={(event) =>
                setFlight({ ...flight, progress: Number(event.target.value) / 1000, paused: true })
              }
            />
            <time>
              {Math.round(flight.progress * FLIGHT_DURATION)
                .toString()
                .padStart(2, '0')}{' '}
              / {FLIGHT_DURATION}s
            </time>
            <button
              aria-label="비행 애니메이션 다시 재생"
              title="다시 재생"
              onClick={() => setFlight({ ...flight, progress: 0, paused: false })}
            >
              <RotateCcw size={16} />
            </button>
          </div>
          <div className="flight-footnote">
            <span>{sample.phase}</span>
            <span>기류와 수치는 개념 시연용 · CFD 아님</span>
          </div>
        </>
      )}
    </div>
  );
}
