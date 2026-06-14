// Thanh điều khiển: cho phép người dùng nhảy tới/lui từng bước, chạy tự động,
// tua về đầu và chỉnh tốc độ.
export default function Controls({
  step,
  total,
  playing,
  speed,
  onFirst,
  onPrev,
  onPlayPause,
  onNext,
  onLast,
  onSpeed,
}) {
  return (
    <div className="controls">
      <div className="controls-buttons">
        <button onClick={onFirst} disabled={step === 0} title="Về bước đầu">
          ⏮
        </button>
        <button onClick={onPrev} disabled={step === 0} title="Bước trước">
          ◀ Lùi
        </button>
        <button className="play-btn" onClick={onPlayPause} title="Chạy/Dừng">
          {playing ? "⏸ Dừng" : "▶ Chạy"}
        </button>
        <button onClick={onNext} disabled={step >= total - 1} title="Bước sau">
          Tiến ▶
        </button>
        <button onClick={onLast} disabled={step >= total - 1} title="Tới bước cuối">
          ⏭
        </button>
      </div>

      <div className="controls-meta">
        <span className="step-counter">
          Bước <strong>{total === 0 ? 0 : step + 1}</strong> / {total}
        </span>
        <label className="speed-control">
          Tốc độ
          <input
            type="range"
            min="0.3"
            max="2.5"
            step="0.1"
            value={speed}
            onChange={(e) => onSpeed(parseFloat(e.target.value))}
          />
          <span className="mono">{speed.toFixed(1)}x</span>
        </label>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: total <= 1 ? "0%" : `${(step / (total - 1)) * 100}%` }}
        />
      </div>
    </div>
  );
}
