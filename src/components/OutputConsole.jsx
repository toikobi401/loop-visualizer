import { motion } from "framer-motion";

// Console hiển thị nội dung in ra (tích luỹ). Dòng mới nhất lóe lên khi xuất hiện.
export default function OutputConsole({ output }) {
  const lines = (output || "").split("\n");
  return (
    <div className="panel console-panel">
      <div className="panel-title">Kết quả in ra (console)</div>
      <div className="console-body mono">
        {output ? (
          lines.map((line, i) => (
            <motion.div
              key={i + "::" + line}
              className="console-line"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
            >
              <span className="console-prompt">›</span> {line}
            </motion.div>
          ))
        ) : (
          <div className="console-empty">// chưa có gì được in ra</div>
        )}
      </div>
    </div>
  );
}
