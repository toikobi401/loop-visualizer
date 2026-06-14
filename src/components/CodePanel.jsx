import { motion } from "framer-motion";

const PHASE_LABEL = {
  init: "Khởi tạo",
  condition: "Kiểm tra điều kiện",
  body: "Thân vòng lặp",
  update: "Cập nhật biến đếm",
  exit: "Thoát vòng lặp",
};

// Hiển thị mã nguồn; dòng đang chạy được làm nổi bằng một thanh sáng trượt
// (layoutId) và nhãn pha ở bên phải.
export default function CodePanel({ code, activeLine, phase }) {
  return (
    <div className="panel code-panel">
      <div className="panel-title">
        Mã nguồn
        {phase && <span className={"phase-badge phase-" + phase}>{PHASE_LABEL[phase]}</span>}
      </div>
      <pre className="code-block">
        {code.map((line, i) => {
          const isActive = i === activeLine;
          return (
            <div className={"code-line" + (isActive ? " active" : "")} key={i}>
              {isActive && (
                <motion.span
                  className="code-line-bar"
                  layoutId="code-line-bar"
                  transition={{ type: "spring", stiffness: 350, damping: 26 }}
                />
              )}
              <span className="code-line-no mono">{i + 1}</span>
              <span className="code-line-text mono">{line || " "}</span>
            </div>
          );
        })}
      </pre>
    </div>
  );
}
