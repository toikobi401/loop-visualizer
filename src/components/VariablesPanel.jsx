import { motion, AnimatePresence } from "framer-motion";

// Mỗi biến là một "hộp" có nhãn và giá trị. Khi giá trị đổi (changed=true),
// hộp lóe sáng và giá trị mới trượt vào thay cho giá trị cũ.
export default function VariablesPanel({ variables }) {
  if (!variables || variables.length === 0) return null;

  return (
    <div className="panel vars-panel">
      <div className="panel-title">Biến</div>
      <div className="vars-grid">
        {variables.map((v) => (
          <motion.div
            key={v.name}
            layout
            className={"var-box" + (v.changed ? " changed" : "")}
            animate={
              v.changed
                ? { boxShadow: "0 0 0 3px rgba(96,165,250,0.9)", scale: [1, 1.06, 1] }
                : { boxShadow: "0 0 0 0px rgba(96,165,250,0)", scale: 1 }
            }
            transition={{ duration: 0.45 }}
          >
            <div className="var-name mono">{v.name}</div>
            <div className="var-value-slot">
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={v.value}
                  className="var-value mono"
                  initial={{ opacity: 0, y: -18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 18 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                >
                  {v.value}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
